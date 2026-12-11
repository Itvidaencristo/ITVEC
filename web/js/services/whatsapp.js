import { APP_CONFIG } from '../config.js';
import { formatCOP } from './calculator.js';

/**
 * Construye el mensaje prellenado y la URL oficial de WhatsApp (wa.me).
 */
export function generarMensajeWhatsApp({ codigoInscripcion, payload, esPreinscripcion = false }) {
  const { calculo } = payload;
  const tipoTexto = calculo.esFamiliar
    ? `Grupo Familiar (${calculo.personas} personas)`
    : 'Personal (1 persona)';

  const valorPagoHoy = formatCOP(calculo.totalAPagarAhora);
  const valorTotalSemestre = formatCOP(calculo.totalSemestre);

  if (esPreinscripcion) {
    const lineasPre = [
      `Hola, acabo de realizar mi *preinscripción* al *${APP_CONFIG.instituto.nombre}* (${APP_CONFIG.instituto.cohorteActiva.nombreSemestre}).`,
      '',
      `*Código de preinscripción:* ${codigoInscripcion}`,
      `*Nombre:* ${payload.nombreCompleto}`,
      `*Documento:* ${payload.documentoIdentidad}`,
      `*Iglesia:* ${payload.iglesiaCongregacion}`,
      `*Tipo estimado:* ${tipoTexto}`,
      `*Modalidad estimada:* ${calculo.etiquetaModalidad}`,
      '',
      'Quedo atento(a) para recibir orientación y completar mi matrícula.',
    ];
    return lineasPre.join('\n');
  }

  const lineas = [
    `Hola, acabo de realizar mi inscripción al *${APP_CONFIG.instituto.nombre}* (${APP_CONFIG.instituto.cohorteActiva.nombreSemestre}).`,
    '',
    `*Código de inscripción:* ${codigoInscripcion}`,
    `*Nombre:* ${payload.nombreCompleto}`,
    `*Documento:* ${payload.documentoIdentidad}`,
    `*Iglesia:* ${payload.iglesiaCongregacion}`,
    `*Tipo:* ${tipoTexto}`,
    `*Modalidad:* ${calculo.etiquetaModalidad}`,
    `*Valor a pagar ahora:* ${valorPagoHoy}`,
    `*Valor total semestre:* ${valorTotalSemestre}`,
    '',
    `Realizaré el pago a Nequi/Daviplata *${APP_CONFIG.pagos.nequiDaviplata}* (${APP_CONFIG.pagos.titularCuenta}) y envío por aquí mi comprobante.`,
  ];

  return lineas.join('\n');
}

export function generarEnlaceWhatsApp(datos) {
  const mensaje = generarMensajeWhatsApp(datos);
  const numero = APP_CONFIG.pagos.whatsappNumero;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}
