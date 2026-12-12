/**
 * Configuración central del Instituto Teológico Vida en Cristo (v1).
 *
 * NOTA DE SEGURIDAD PARA FUTUROS AGENTES:
 * - Aquí SOLO va la `anonKey` pública de Supabase (protegida por RLS).
 * - NUNCA colocar la llave `service_role` en el frontend.
 * - Si `supabase.url` o `supabase.anonKey` están vacíos, la web funciona
 *   automáticamente en modo simulación local (localStorage) para pruebas.
 */
export const APP_CONFIG = {
  instituto: {
    nombre: 'Instituto Teológico Vida en Cristo',
    sigla: 'ITVEC',
    lema: 'Capacitando vidas que impacten al mundo — Efesios 4:12',
    correo: 'itvidaencristo@gmail.com',
    cohorteActiva: {
      semestre: 6,
      nombreSemestre: 'Sexto Semestre 2027',
      inicioClases: '4 de febrero de 2027',
      finClases: '27 de mayo de 2027',
      inicioMatriculas: '1 de febrero de 2027',
      cierreMatriculas: '2027-02-10',
      horario: 'Todos los jueves de 7:00 p. m. a 9:00 p. m.',
      modalidad: 'Virtual (Microsoft Teams)',
    },
  },
  pagos: {
    whatsappNumero: '573222302236', // +57 322 230 22 36
    whatsappVisible: '+57 322 230 22 36',
    nequiDaviplata: '3222302236',
    titularCuenta: 'Camilo Chinchilla',
    matriculaBase: 240000,
    moraDiaria: 5000,
    recuperacionClase: 20000,
    habilitacion: 24000,
  },
  supabase: {
    // Reemplazar con los valores de tu proyecto en Supabase (Settings > API)
    url: 'https://yymbnwaphjbzalodkwku.supabase.co',
    anonKey: 'sb_publishable_jgo9OMvmBrQhLOJpi0sFCQ_B5GE_XZZ',
    bucketDocumentos: 'documentos-admision',
  },
  analytics: {
    // Opcional ($0/mes, sin cookies): pegar aquí el token de Cloudflare Web Analytics
    // cuando desees medir visitas y dispositivos desde dash.cloudflare.com.
    cloudflareBeaconToken: '',
  },
};
