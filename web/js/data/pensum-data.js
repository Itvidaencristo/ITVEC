/**
 * Datos estructurados extraídos de:
 * Conocimiento/Archivos_base/instituto_teol_gico_vida_en_cristo_2027.md
 */

export const DOCENTES = [
  {
    iniciales: 'CE',
    foto: './assets/docentes/claudio-espinosa.jpg',
    posicionFoto: 'center 14%',
    nombre: 'Pastor Claudio Espinosa',
    cargo: 'Docente · Comité Académico',
    resumen:
      'Más de 40 años al servicio del Señor y 32 años en el pastorado. Pastor principal de la Iglesia Cristiana Vida en Cristo. Estudios bíblicos en Seminario Filadelfia, Haggai Internacional. Arquitecto (Universidad América).',
  },
  {
    iniciales: 'MC',
    foto: './assets/docentes/maria-cristina-fernandez.jpg',
    posicionFoto: 'center 18%',
    nombre: 'Pastora María Cristina Fernández',
    cargo: 'Docente',
    resumen:
      'Más de 40 años al servicio del Señor y 32 años en el pastorado. Capacitada en Evangelismo Internacional, Haggai Internacional, consejería en Aflet y psicología para consejería en Universidad San Pablo. Arquitecta.',
  },
  {
    iniciales: 'NE',
    foto: './assets/docentes/nicolas-espinosa.jpg',
    posicionFoto: 'center 22%',
    nombre: 'Pastor Nicolás Espinosa',
    cargo: 'Docente · Comité Académico',
    resumen:
      'Más de 25 años al servicio del Señor y más de 15 como pastor asociado. Estudios en CCC-Berea, Juan Knox, SEPAL y Haggai Internacional. Economista (Universidad Santo Tomás).',
  },
  {
    iniciales: 'CD',
    foto: './assets/docentes/catalina-diaz.jpg',
    posicionFoto: 'center 18%',
    nombre: 'Pastora Catalina Díaz',
    cargo: 'Docente',
    resumen:
      'Más de 15 años en pastoreo y consejería bíblica. Graduada en teología en CEBCO y diseño gráfico en Unitec. Líder del ministerio Vida Worship.',
  },
  {
    iniciales: 'CC',
    foto: './assets/docentes/camilo-chinchilla.jpg',
    posicionFoto: 'center 20%',
    nombre: 'Pastor Camilo Chinchilla',
    cargo: 'Director · Docente · Comité Académico',
    resumen:
      'Pastor sede Palmira y estudiante del Seminario Reformado Latinoamericano. Instructor en teología Rhema CEBCO, Haggai Internacional y formación en ingeniería industrial y desarrollo empresarial.',
  },
  {
    iniciales: 'CY',
    foto: './assets/docentes/camila-yepes.jpg',
    posicionFoto: 'center 20%',
    nombre: 'Pastora Camila Yepes',
    cargo: 'Secretaria Académica · Docente',
    resumen:
      'Pastora sede Palmira. Graduada en teología en CEBCO y liderazgo avanzado en Haggai Internacional. Tecnóloga en contabilidad.',
  },
  {
    iniciales: 'JM',
    foto: './assets/docentes/juan-carlos-melo.jpg',
    posicionFoto: 'center 22%',
    nombre: 'Juan Carlos Melo',
    cargo: 'Docente · Comité Académico',
    resumen:
      'Más de 30 años al servicio del Señor. Liderazgo en ministerio de jóvenes y evangelismo explosivo. Ingeniero mecánico con especialización en gerencia de proyectos.',
  },
  {
    iniciales: 'PE',
    foto: './assets/docentes/paola-espinosa.jpg',
    posicionFoto: 'center 18%',
    nombre: 'Paola Espinosa',
    cargo: 'Docente',
    resumen:
      'Más de 30 años al servicio del Señor. Coordinadora de grupos impacto. Estudios en Academia de la Biblia e Instituto Canzión (Argentina). Odontóloga y especialista en docencia universitaria.',
  },
];

export const PENSUM_SEMESTRES = [
  {
    semestre: 1,
    titulo: 'Primer Semestre',
    activo2027: false,
    materias: [
      {
        division: 'BIBLIA',
        nombre: 'Panorama del Antiguo Testamento',
        horas: 8,
        descripcion:
          'Perspectiva general de los 39 libros del Antiguo Testamento: estructura, canon, contexto y promesas mesiánicas.',
      },
      {
        division: 'BIBLIA',
        nombre: 'Evangelios Sinópticos',
        horas: 8,
        descripcion:
          'Estudio cronológico de la vida y enseñanzas de Cristo en Mateo, Marcos y Lucas.',
      },
      {
        division: 'BIBLIA',
        nombre: 'Juan',
        horas: 8,
        descripcion:
          'Viaje exegético y homilético por el cuarto evangelio, fusionando rigor académico y aplicación pastoral.',
      },
      {
        division: 'BIBLIA',
        nombre: 'Pentateuco',
        horas: 8,
        descripcion:
          'Estudio de Génesis a Deuteronomio, sus historias clave y fundamentos cristológicos.',
      },
    ],
  },
  {
    semestre: 2,
    titulo: 'Segundo Semestre',
    activo2027: false,
    materias: [
      {
        division: 'BIBLIA',
        nombre: 'Hechos del Espíritu Santo',
        horas: 8,
        descripcion:
          'Crecimiento de la Iglesia desde Jerusalén hasta Roma y el rol del Espíritu Santo.',
      },
      {
        division: 'BIBLIA',
        nombre: 'Romanos y Gálatas',
        horas: 8,
        descripcion:
          'Exposición párrafo a párrafo enfocada en la justificación, la gracia y principios transculturales.',
      },
      {
        division: 'BIBLIA',
        nombre: 'Panorama del Nuevo Testamento',
        horas: 8,
        descripcion:
          'Introducción a los 27 libros del Nuevo Testamento integrados alrededor de Cristo y Su Iglesia.',
      },
      {
        division: 'BIBLIA',
        nombre: '1 y 2 de Corintios',
        horas: 8,
        descripcion:
          'Análisis de la vida eclesial, orden, dones y aplicación práctica para creyentes hoy.',
      },
    ],
  },
  {
    semestre: 3,
    titulo: 'Tercer Semestre',
    activo2027: false,
    materias: [
      {
        division: 'BIBLIA',
        nombre: 'Epístolas de la Prisión',
        horas: 8,
        descripcion:
          'Efesios, Colosenses, Filipenses y Filemón con exégesis contextual y aplicación actual.',
      },
      {
        division: 'MINISTERIO',
        nombre: 'Homilética',
        horas: 8,
        descripcion:
          'Método de cinco pasos (Problema/Solución) para preparar y predicar sermones expositivos.',
      },
      {
        division: 'BIBLIA',
        nombre: 'Hebreos I',
        horas: 8,
        descripcion:
          'La supremacía de Cristo y del nuevo pacto en la primera parte de la epístola.',
      },
      {
        division: 'TEOLOGÍA',
        nombre: 'Hermenéutica I',
        horas: 8,
        descripcion:
          'Principios generales de interpretación bíblica: contexto histórico, literario y lenguaje figurado.',
      },
    ],
  },
  {
    semestre: 4,
    titulo: 'Cuarto Semestre',
    activo2027: false,
    materias: [
      {
        division: 'BIBLIA',
        nombre: 'Epístolas Generales I (Santiago, 1 y 2 Pedro)',
        horas: 8,
        descripcion:
          'Análisis hermenéutico y práctico de las primeras epístolas generales.',
      },
      {
        division: 'TEOLOGÍA',
        nombre: 'Hermenéutica II',
        horas: 8,
        descripcion:
          'Interpretación de los nueve géneros bíblicos con talleres prácticos de aplicación.',
      },
      {
        division: 'BIBLIA',
        nombre: 'Hebreos II',
        horas: 8,
        descripcion:
          'Continuación expositiva de Hebreos enfocada en fe, perseverancia y compromiso.',
      },
      {
        division: 'MINISTERIO',
        nombre: 'Liderazgo I',
        horas: 8,
        descripcion:
          'Carácter, corazón del líder (1 Co 13) y habilidades relacionales en el hogar y la iglesia.',
      },
    ],
  },
  {
    semestre: 5,
    titulo: 'Quinto Semestre',
    activo2027: false,
    materias: [
      {
        division: 'BIBLIA',
        nombre: 'Epístolas Generales II (1, 2, 3 Juan y Judas)',
        horas: 8,
        descripcion:
          'Exégesis de las cartas juaninas y Judas frente a los desafíos doctrinales.',
      },
      {
        division: 'BIBLIA',
        nombre: 'Epístolas Escatológicas',
        horas: 8,
        descripcion:
          'Estudio de las cartas paulinas sobre la esperanza cristiana y los últimos tiempos.',
      },
      {
        division: 'TEOLOGÍA',
        nombre: 'Epístolas Pastorales',
        horas: 8,
        descripcion:
          '1 y 2 Timoteo y Tito: cuidado doctrinal, liderazgo pastoral y orden en la iglesia.',
      },
      {
        division: 'MINISTERIO',
        nombre: 'Liderazgo II',
        horas: 8,
        descripcion:
          'Desarrollo avanzado de actitudes, habilidades y práctica del liderazgo espiritual.',
      },
    ],
  },
  {
    semestre: 6,
    titulo: 'Sexto Semestre',
    activo2027: true,
    materias: [
      {
        division: 'BIBLIA',
        nombre: 'Apocalipsis y Daniel',
        horas: 8,
        descripcion:
          'Fondo histórico, simbolismo profético e integración bíblica con enfoque pastoral.',
      },
      {
        division: 'MINISTERIO',
        nombre: 'Matrimonio y Familia',
        horas: 8,
        descripcion:
          'Visión práctica del matrimonio y la familia, desde el noviazgo hasta la etapa de abuelos: elección de pareja, compromiso, comunicación, intimidad, crianza, toma de decisiones, retos familiares y los últimos años de vida.',
      },
      {
        division: 'TEOLOGÍA',
        nombre: 'Teología II (Cristología y Neumatología)',
        horas: 8,
        descripcion:
          'Persona y obra redentora de Cristo; deidad y ministerio del Espíritu Santo.',
      },
      {
        division: 'MINISTERIO',
        nombre: 'Teología III (Antropología y Hamartiología)',
        horas: 8,
        descripcion:
          'Creación del ser humano a imagen de Dios, caída, naturaleza del pecado y necesidad de redención.',
      },
    ],
  },
];
