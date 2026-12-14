// Rutas preestablecidas de orientación docente; recursos vinculados por su ID.
window.TEACHING_ROUTES = [
  {
    id: 'diseno',
    title: 'Diseñar mi curso',
    icon: 'book',
    question: '¿Qué necesitas diseñar?',
    choices: [
      {
        title: 'Una unidad de formación del Plan 2026',
        tip: 'Comienza por la guía del Plan 2026 y define los aprendizajes esperados. Después selecciona actividades que permitan ponerlos en práctica.',
        resources: ['plan2026', 'didacticas', 'instrumentos']
      },
      {
        title: 'Un curso de profesional del Plan 2019',
        tip: 'Sigue la guía de profesional y organiza las actividades en una secuencia. Comprueba que cada actividad contribuya a los aprendizajes del curso.',
        resources: ['plan2019', 'planes', 'didacticas']
      },
      {
        title: 'Un curso de posgrado',
        tip: 'Usa la guía de posgrado para conectar los resultados de aprendizaje con actividades y evidencias de evaluación.',
        resources: ['posgrado', 'didacticas', 'evaluacion']
      },
      {
        title: 'Una sesión de clase',
        tip: 'Define qué lograrán tus estudiantes al terminar la sesión. Adapta una secuencia con apertura, desarrollo y cierre.',
        resources: ['planes', 'didacticas', 'contenido']
      }
    ]
  },
  {
    id: 'evaluacion',
    title: 'Evaluar el aprendizaje',
    icon: 'check',
    question: '¿Qué parte de la evaluación quieres preparar?',
    choices: [
      {
        title: 'Crear una rúbrica',
        tip: 'Define criterios observables y describe qué distingue cada nivel de desempeño. Consulta los descriptores de subcompetencias en Atenea cuando correspondan a tu actividad.',
        resources: ['instrumentos', 'atenea']
      },
      {
        title: 'Dar retroalimentación útil',
        tip: 'Señala un logro, una oportunidad de mejora y un siguiente paso concreto. Prevé un momento para que cada estudiante aplique la retroalimentación.',
        resources: ['evaluacion', 'presencia']
      },
      {
        title: 'Comprobar avances durante el curso',
        tip: 'Recoge una evidencia breve antes de cerrar el tema. Usa los resultados para ajustar la siguiente actividad o resolver dudas comunes.',
        resources: ['evaluacion', 'instrumentos', 'didacticas']
      }
    ]
  },
  {
    id: 'experiencias',
    title: 'Activar la participación',
    icon: 'grid',
    question: '¿Qué quieres propiciar en tu grupo?',
    choices: [
      {
        title: 'Iniciar con una actividad motivadora',
        tip: 'Elige una actividad breve que conecte con el tema y permita participar a todo el grupo. Cierra recuperando las ideas que servirán para la sesión.',
        resources: ['juegos', 'motivacion']
      },
      {
        title: 'Promover el aprendizaje activo',
        tip: 'Plantea una tarea en la que tus estudiantes expliquen, comparen o construyan algo. Define un producto y un momento para compartir lo aprendido.',
        resources: ['didacticas', 'experiencias', 'buenas-practicas']
      },
      {
        title: 'Aplicar conocimientos a un reto',
        tip: 'Parte de una situación relevante y delimita el resultado esperado. Acuerda criterios para valorar las propuestas y el proceso de trabajo.',
        resources: ['mps', 'innovacion', 'didacticas']
      }
    ]
  },
  {
    id: 'inclusion',
    title: 'Hacer mi clase más accesible',
    icon: 'heart',
    question: '¿Dónde quieres facilitar el acceso y la participación?',
    choices: [
      {
        title: 'En los materiales de clase',
        tip: 'Revisa la legibilidad, la estructura y las alternativas al contenido visual o sonoro. Acompaña los videos con subtítulos y una síntesis de las ideas clave.',
        resources: ['inclusion', 'videolab', 'contenido']
      },
      {
        title: 'En la participación del grupo',
        tip: 'Ofrece distintas formas de aportar, como hablar, escribir o trabajar en parejas. Comunica las instrucciones con anticipación y reserva tiempo para preparar las respuestas.',
        resources: ['inclusion', 'presencia', 'motivacion']
      },
      {
        title: 'En las actividades de evaluación',
        tip: 'Explicita los criterios y revisa qué barreras puede tener la actividad. Cuando el objetivo lo permita, ofrece distintas formas de demostrar el mismo aprendizaje.',
        resources: ['inclusion', 'instrumentos', 'evaluacion']
      }
    ]
  },
  {
    id: 'tecnologia',
    title: 'Elegir herramientas digitales',
    icon: 'compass',
    question: '¿Para qué necesitas una herramienta?',
    choices: [
      {
        title: 'Enriquecer una actividad de aprendizaje',
        tip: 'Define primero qué harán tus estudiantes y qué evidencia producirán. Después elige una herramienta que facilite esa tarea y revisa sus requisitos de acceso.',
        resources: ['edutools', 'experiencias']
      },
      {
        title: 'Crear videos y materiales',
        tip: 'Organiza el material alrededor de una idea y una actividad concreta. Revisa si puedes adaptar un recurso existente antes de producir uno nuevo.',
        resources: ['videolab', 'contenido', 'biblioteca']
      },
      {
        title: 'Incorporar IA generativa en una actividad',
        tip: 'Define qué aportará la herramienta al aprendizaje y qué trabajo realizará el estudiante. Explicita el uso permitido y pide verificar y documentar los resultados.',
        resources: ['ia', 'integridad', 'edutools']
      },
      {
        title: 'Explorar experiencias inmersivas',
        tip: 'Selecciona una experiencia que permita observar o practicar algo ligado al curso. Prepara una alternativa de acceso y una actividad para recuperar lo aprendido.',
        resources: ['inmersivos', 'tvc']
      }
    ]
  }
];
