import { APP_CONFIG } from '../config.js';

/**
 * Servicio de persistencia en Supabase (con modo simulación local automático
 * cuando aún no se han configurado `url` y `anonKey` en config.js).
 */

let supabaseClientPromise = null;

export function isSupabaseConfigured() {
  return Boolean(
    APP_CONFIG.supabase.url &&
    APP_CONFIG.supabase.anonKey &&
    APP_CONFIG.supabase.url.startsWith('https://')
  );
}

export async function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseClientPromise) {
    supabaseClientPromise = import('https://esm.sh/@supabase/supabase-js@2.49.1').then(
      ({ createClient }) => createClient(APP_CONFIG.supabase.url, APP_CONFIG.supabase.anonKey)
    );
  }
  return supabaseClientPromise;
}

export function generarCodigoInscripcion() {
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let sufijo = '';
  for (let i = 0; i < bytes.length; i += 1) {
    sufijo += alfabeto[bytes[i] % alfabeto.length];
  }
  return `ITVEC-2027-${sufijo}`;
}

function inferirContentType(file) {
  if (file.type) return file.type;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const mapa = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
  };
  return mapa[ext] || 'application/octet-stream';
}

function sanitizarNombreArchivo(nombre) {
  return nombre.replace(/[^a-zA-Z0-9._-]/g, '_');
}

/**
 * Guarda la inscripción, integrantes (si es grupo familiar) y sube los documentos.
 * Importante: se genera el UUID en el cliente para poder insertar sin `.select()`
 * y mantener bloqueado el `SELECT` público mediante RLS.
 */
export async function registrarInscripcion(payload, archivos, opciones = {}) {
  const esPreinscripcion = Boolean(opciones.esPreinscripcion);
  const codigoExistente = (opciones.codigoExistente || '').trim().toUpperCase();
  const client = await getSupabaseClient();

  let inscripcionId = crypto.randomUUID();
  let codigoInscripcion = codigoExistente || generarCodigoInscripcion();

  const registroPrincipal = {
    id: inscripcionId,
    codigo_inscripcion: codigoInscripcion,
    semestre_objetivo: APP_CONFIG.instituto.cohorteActiva.semestre,
    es_estudiante_antiguo: payload.esEstudianteAntiguo,
    tipo_inscripcion: payload.tipoInscripcion,
    modalidad_pago: payload.modalidadPago,
    cantidad_personas: payload.calculo.personas,
    valor_unitario: payload.calculo.valorSemestrePorPersona,
    valor_total: payload.calculo.totalSemestre,
    nombre_completo: payload.nombreCompleto,
    documento_identidad: payload.documentoIdentidad,
    edad: Number(payload.edad),
    acudiente_info: payload.acudienteInfo || null,
    correo: payload.correo,
    telefono_whatsapp: payload.telefonoWhatsapp,
    iglesia_congregacion: payload.iglesiaCongregacion,
    tiene_acceso_internet: payload.tieneAccesoInternet,
    acepta_requisitos: payload.aceptaRequisitos,
    estado_pago: esPreinscripcion ? 'preinscrito' : 'pendiente_whatsapp',
  };

  if (!client) {
    // Modo simulación local (sin llaves configuradas)
    const simulacion = {
      modo: 'local',
      esPreinscripcion,
      registroPrincipal,
      integrantes: payload.integrantes || [],
      archivos: archivos.map((a) => ({
        tipoDocumento: a.tipo,
        nombreArchivo: a.file.name,
        tamanoBytes: a.file.size,
      })),
      createdAt: new Date().toISOString(),
    };
    const existentes = JSON.parse(localStorage.getItem('itvec_inscripciones_demo') || '[]');
    const idx = codigoExistente
      ? existentes.findIndex((x) => (x.registroPrincipal?.codigo_inscripcion || '').toUpperCase() === codigoExistente)
      : -1;
    if (idx >= 0) {
      existentes[idx] = simulacion;
    } else {
      existentes.push(simulacion);
    }
    localStorage.setItem('itvec_inscripciones_demo', JSON.stringify(existentes));
    return { ok: true, modo: 'local', codigoInscripcion, inscripcionId, esPreinscripcion };
  }

  if (codigoExistente && !esPreinscripcion) {
    // Completar una preinscripción previa usando el código
    const { data: rpcId, error: errRpc } = await client.rpc('completar_preinscripcion', {
      p_codigo: codigoExistente,
      p_tipo_inscripcion: payload.tipoInscripcion,
      p_modalidad_pago: payload.modalidadPago,
      p_cantidad_personas: payload.calculo.personas,
      p_valor_unitario: payload.calculo.valorSemestrePorPersona,
      p_valor_total: payload.calculo.totalSemestre,
    });
    if (errRpc) {
      throw new Error(`No se pudo completar la preinscripción ${codigoExistente}: ${errRpc.message}`);
    }
    inscripcionId = rpcId;
  } else {
    // 1. Insertar inscripción o preinscripción principal
    const { error: errInscripcion } = await client
      .from('inscripciones')
      .insert([registroPrincipal]);

    if (errInscripcion) {
      throw new Error(`Error guardando inscripción: ${errInscripcion.message}`);
    }
  }

  // 2. Insertar integrantes adicionales si es grupo familiar
  if (payload.integrantes && payload.integrantes.length > 0) {
    const filasIntegrantes = payload.integrantes.map((m) => ({
      inscripcion_id: inscripcionId,
      nombre_completo: m.nombreCompleto,
      documento_identidad: m.documentoIdentidad,
      correo: m.correo,
      telefono: m.telefono || null,
    }));

    const { error: errIntegrantes } = await client
      .from('integrantes_grupo')
      .insert(filasIntegrantes);

    if (errIntegrantes) {
      throw new Error(`Error guardando integrantes: ${errIntegrantes.message}`);
    }
  }

  // 3. Subir archivos a Storage y registrar metadatos
  const bucket = APP_CONFIG.supabase.bucketDocumentos;
  const registrosDocs = [];

  for (const item of archivos) {
    const nombreSeguro = sanitizarNombreArchivo(item.file.name);
    const storagePath = `${codigoInscripcion}/${item.tipo}_${Date.now()}_${nombreSeguro}`;
    const mimeType = inferirContentType(item.file);

    const { error: errUpload } = await client.storage
      .from(bucket)
      .upload(storagePath, item.file, {
        cacheControl: '3600',
        upsert: false,
        contentType: mimeType,
      });

    if (errUpload) {
      throw new Error(`Error subiendo ${item.tipo}: ${errUpload.message}`);
    }

    registrosDocs.push({
      inscripcion_id: inscripcionId,
      tipo_documento: item.tipo,
      storage_path: storagePath,
      nombre_archivo: item.file.name,
      mime_type: mimeType,
      tamano_bytes: item.file.size,
    });
  }

  if (registrosDocs.length > 0) {
    const { error: errDocs } = await client
      .from('documentos_inscripcion')
      .insert(registrosDocs);

    if (errDocs) {
      throw new Error(`Error registrando documentos: ${errDocs.message}`);
    }
  }

  return { ok: true, modo: 'supabase', codigoInscripcion, inscripcionId, esPreinscripcion };
}
