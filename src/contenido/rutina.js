/*
  Guia para entrenar, en los dos idiomas: de armar la primera rutina a seguir
  avanzando. Los bloques los dibuja component/aprender/Leccion.jsx.

  Son valores generales. Lo de entrenar cada musculo dos veces por semana,
  las ~10 series y que maquinas y pesas libres rinden parecido sale de las
  recomendaciones del ACSM de 2026.
*/

/* Nombre de cada ejercicio que nombra la guia, como en el catalogo. */
export const NOMBRES = {
    'leg-press': ['Prensa de piernas', 'Leg Press'],
    'goblet-squat': ['Sentadilla goblet', 'Goblet Squat'],
    'squat': ['Sentadilla', 'Squat'],
    'bodyweight-squat': ['Sentadilla con peso corporal', 'Bodyweight Squat'],
    'front-squat': ['Sentadilla frontal', 'Front Squat'],
    'glute-bridge': ['Puente de glúteos', 'Glute Bridge'],
    'dumbbell-romanian-deadlift': ['Peso muerto rumano con mancuernas', 'Dumbbell Romanian Deadlift'],
    'romanian-deadlift': ['Peso muerto rumano', 'Romanian Deadlift'],
    'deadlift': ['Peso muerto', 'Deadlift'],
    'machine-chest-press': ['Press de pecho en máquina', 'Machine Chest Press'],
    'dumbbell-bench-press': ['Press de banca con mancuernas', 'Dumbbell Bench Press'],
    'bench-press': ['Press de banca plano', 'Bench Press'],
    'incline-push-up': ['Flexión inclinada', 'Incline Push-up'],
    'push-up': ['Flexión de brazos', 'Push-up'],
    'decline-push-up': ['Flexión declinada', 'Decline Push-up'],
    'lat-pulldown': ['Jalón al pecho', 'Lat Pulldown'],
    'assisted-pull-up': ['Dominada asistida', 'Assisted Pull-up'],
    'pull-up': ['Dominada', 'Pull-up'],
    'weighted-pull-up': ['Dominada con lastre', 'Weighted Pull-up'],
    'seated-row': ['Remo sentado en polea', 'Seated Cable Row'],
    'one-arm-dumbbell-row': ['Remo a una mano con mancuerna', 'One-Arm Dumbbell Row'],
    'barbell-row': ['Remo con barra', 'Barbell Row'],
    'banded-row': ['Remo con banda', 'Banded Row'],
    'seated-dumbbell-press': ['Press de hombros sentado con mancuernas', 'Dumbbell Seated Shoulder Press'],
    'split-squat': ['Sentadilla dividida', 'Split Squat'],
    'reverse-lunge': ['Zancada inversa', 'Reverse Lunge'],
    'bulgarian-split-squat': ['Sentadilla búlgara', 'Bulgarian Split Squat'],
    'dead-bug': ['Bicho muerto', 'Dead Bug'],
    'plank': ['Plancha', 'Plank'],
    'ab-wheel': ['Rueda abdominal', 'Ab Wheel Rollout'],
}

/* Los seis ejercicios para arrancar, uno por movimiento basico. */
export const PRIMEROS = {
    gym: ['leg-press', 'dumbbell-romanian-deadlift', 'machine-chest-press', 'lat-pulldown', 'seated-dumbbell-press', 'dead-bug'],
    casa: ['bodyweight-squat', 'glute-bridge', 'incline-push-up', 'banded-row', 'reverse-lunge', 'dead-bug'],
}

/* Del mas facil al mas exigente. */
export const ESCALERAS = [
    { id: 'pecho', pasos: ['machine-chest-press', 'dumbbell-bench-press', 'bench-press'] },
    { id: 'flexiones', pasos: ['incline-push-up', 'push-up', 'decline-push-up'] },
    { id: 'dominadas', pasos: ['lat-pulldown', 'assisted-pull-up', 'pull-up', 'weighted-pull-up'] },
    { id: 'remo', pasos: ['seated-row', 'one-arm-dumbbell-row', 'barbell-row'] },
    { id: 'sentadilla', pasos: ['bodyweight-squat', 'goblet-squat', 'squat', 'front-squat'] },
    { id: 'pierna', pasos: ['split-squat', 'reverse-lunge', 'bulgarian-split-squat'] },
    { id: 'cadera', pasos: ['glute-bridge', 'dumbbell-romanian-deadlift', 'romanian-deadlift', 'deadlift'] },
    { id: 'media', pasos: ['dead-bug', 'plank', 'ab-wheel'] },
]

export const RUTINA = {
    es: {
        titulo: 'Aprendé a entrenar',
        subtitulo: 'De tu primera rutina a seguir avanzando, paso a paso.',
        nota: 'Es una guía general. Si tenés una lesión, una condición médica o hace mucho que no entrenás, consultá antes con un profesional.',
        etapas: { armar: 'Armá tu rutina', avanzar: 'Seguí avanzando' },
        plantillas: 'Rutinas listas para usar',
        plantillasTexto: 'Elegí tus días, objetivo y nivel. Si te sirve, la creás con un toque y después la ajustás.',
        // Para que sirve cada uno y en que fijarse.
        ayuda: {
            'leg-press': ['Piernas', 'Bajá hasta donde la cola no se despegue del respaldo. Empujá con todo el pie.'],
            'dumbbell-romanian-deadlift': ['Parte de atrás de las piernas y glúteos', 'Llevá la cola hacia atrás con la espalda recta, como cerrando una puerta con la cadera.'],
            'machine-chest-press': ['Pecho y tríceps', 'Hombros abajo y atrás. Los agarres, a la altura del medio del pecho.'],
            'lat-pulldown': ['Espalda y bíceps', 'Llevá los codos hacia abajo, no las manos. Sin balancearte.'],
            'seated-dumbbell-press': ['Hombros y tríceps', 'Abdomen firme y espalda apoyada. No choques las mancuernas arriba.'],
            'dead-bug': ['Zona media', 'La zona lumbar siempre pegada al piso. Lento y soltando el aire.'],
            'bodyweight-squat': ['Piernas', 'Rodillas en la dirección de los pies. Si te cuesta, sentate en una silla y levantate.'],
            'glute-bridge': ['Glúteos', 'Subí apretando los glúteos y aguantá un segundo arriba.'],
            'incline-push-up': ['Pecho y tríceps', 'Manos en una mesa firme. Cuanto más alta, más fácil.'],
            'banded-row': ['Espalda y bíceps', 'Juntá las escápulas al final. Trabá bien la banda antes de tirar.'],
            'reverse-lunge': ['Piernas y equilibrio', 'Paso largo hacia atrás y bajá derecho. Agarrate de algo si hace falta.'],
        },
        escaleras: {
            pecho: 'Empujar con pesas', flexiones: 'Flexiones', dominadas: 'Llegar a la dominada', remo: 'Remar',
            sentadilla: 'Sentadilla', pierna: 'A una pierna', cadera: 'Bisagra de cadera', media: 'Zona media',
        },
        lecciones: [
            {
                id: 'dias', etapa: 'armar', titulo: 'Cuántos días ir', bajada: 'Y cómo repartir los músculos',
                bloques: [
                    { p: 'Elegí los días que podés cumplir <b>una semana mala</b>, no una perfecta. Tres días sostenidos durante un año le ganan a seis durante un mes.' },
                    { p: 'La regla que ordena todo: entrenar cada músculo <b>al menos dos veces por semana</b>.' },
                    { tabla: { head: ['Días', 'División', 'Cómo queda'], rows: [
                        ['1 a 3', 'Cuerpo completo', 'Todo el cuerpo cada vez, con un día de descanso en el medio: lunes, miércoles y viernes.'],
                        ['4', 'Torso / Pierna', 'Torso, pierna, descanso, torso, pierna.'],
                        ['5', 'Empuje / Tirón / Piernas + Torso / Pierna', 'Con un descanso a mitad de semana o el finde libre.'],
                        ['6', 'Empuje / Tirón / Piernas, dos veces', 'Las mismas tres rutinas repetidas.'],
                    ] } },
                    { vivo: 'tusDias' },
                    { h: 'Los días de descanso cuentan' },
                    { p: 'El músculo crece cuando descansás. Dejá unas 48 horas antes de volver a entrenar fuerte el mismo músculo. En la app, tus días de descanso no cortan la racha.' },
                    { pregunta: {
                        q: 'Empezás y podés ir 3 días. ¿Qué conviene?', opciones: ['Lunes pecho, miércoles espalda, viernes piernas', 'Cuerpo completo los 3 días'], ok: 1,
                        por: 'Así cada músculo trabaja tres veces por semana en vez de una.',
                    } },
                ],
            },
            {
                id: 'primeros', etapa: 'armar', titulo: 'Qué ejercicios para empezar', bajada: 'Seis que cubren todo el cuerpo',
                bloques: [
                    { p: 'No necesitás veinte ejercicios. Con uno por cada movimiento básico entrenás todo: <b>sentadilla, bisagra de cadera, empujar, tirar, hombros o una pierna, y zona media</b>.' },
                    { vivo: 'primeros' },
                    { h: '¿Máquinas o pesas libres?' },
                    { p: 'Rinden parecido. Las máquinas son más fáciles de aprender, así que son un gran comienzo. Elegí las que te salgan cómodas y sin dolor.' },
                    { h: 'Con cuánto peso' },
                    { pasos: [
                        ['Probá uno liviano', 'Uno que puedas mover 15 veces sin problema. Sirve para aprender el movimiento.'],
                        ['Subí de a poco', 'Hasta encontrar uno con el que hagas 10 a 12 y sientas que podrías hacer 2 o 3 más.'],
                        ['Anotalo', 'La próxima vez arrancás de ahí. La app te muestra lo último que hiciste.'],
                    ] },
                ],
            },
            {
                id: 'armar', etapa: 'armar', titulo: 'Armar una sesión', bajada: 'Qué va primero y cuánto poner',
                bloques: [
                    { p: 'Una sesión de <b>5 a 7 ejercicios</b> y 45 a 60 minutos alcanza. Armala en este orden:' },
                    { pasos: [
                        ['Uno grande de piernas', 'Sentadilla, prensa o peso muerto rumano. Va primero porque es el que más cansa.'],
                        ['Uno de empujar', 'Press de pecho o de hombros.'],
                        ['Uno de tirar', 'Jalón o remo. Por cada ejercicio de empujar, poné uno de tirar: cuida los hombros.'],
                        ['Otro grande, distinto al primero', 'Si empezaste con sentadilla, ahora cadera. O al revés.'],
                        ['Uno o dos chicos', 'Bíceps, tríceps, hombros laterales o gemelos: lo que quieras mejorar.'],
                        ['Zona media', 'Plancha o bicho muerto, para cerrar.'],
                    ] },
                    { h: 'Un ejemplo de cuerpo completo' },
                    { tabla: { head: ['Ejercicio', 'Series × repeticiones'], rows: [
                        ['Prensa de piernas', '3 × 8-12'], ['Press de pecho en máquina', '3 × 8-12'], ['Jalón al pecho', '3 × 8-12'],
                        ['Peso muerto rumano con mancuernas', '3 × 8-12'], ['Elevación lateral', '2 × 12-15'], ['Plancha', '2 × 30 segundos'],
                    ] } },
                    { dato: '¿Tenés poco tiempo? Hacé solo los cuatro primeros. Son el 80 % del trabajo.' },
                    { ir: ['/createRoutine', 'Armar mi rutina'] },
                ],
            },
            {
                id: 'series', etapa: 'armar', titulo: 'Series, repeticiones y descanso', bajada: 'Según lo que buscás',
                bloques: [
                    { p: 'Una <b>repetición</b> es hacer el movimiento una vez. Una <b>serie</b> es un grupo de repeticiones sin parar. "3 × 10" son tres series de diez.' },
                    { tabla: { head: ['Objetivo', 'Ejercicios grandes', 'Ejercicios chicos', 'Descanso'], rows: [
                        ['Ganar músculo', '3-4 × 6-10', '3 × 10-12', '1:30 a 2 min'],
                        ['Fuerza', '4-5 × 4-6', '3 × 8-10', '2 a 3 min'],
                        ['Bajar grasa', '3 × 8-12', '3 × 12-15', '1 a 1:30 min'],
                        ['Salud', '2-3 × 8-12', '2 × 12-15', '1 a 1:30 min'],
                    ] } },
                    { vivo: 'esquema' },
                    { h: 'Qué tan duro' },
                    { p: 'Terminá cada serie sintiendo que podías hacer <b>1 a 3 repeticiones más</b> con buena técnica. Si podías hacer seis más, es poco peso. Llegar al fallo no hace falta.' },
                    { h: 'Cuántas series por semana' },
                    { lista: [
                        '<b>Empezando:</b> 6 a 10 por músculo. Con poco ya progresás.',
                        '<b>Con meses de práctica:</b> 10 a 15.',
                        '<b>Avanzado:</b> 15 a 20, si te recuperás bien.',
                    ] },
                    { pregunta: {
                        q: 'Tu rutina dice 8-12 y te salieron 16. ¿Qué hacés?', opciones: ['Sigo con ese peso', 'Subo el peso'], ok: 1,
                        por: 'Quedó liviano. Buscá uno con el que llegues a entre 8 y 12 con esfuerzo.',
                    } },
                ],
            },
            {
                id: 'tecnica', etapa: 'armar', titulo: 'Calentar y cuidarte', bajada: 'Técnica, dolor y molestias',
                bloques: [
                    { h: 'Calentamiento de 8 minutos' },
                    { pasos: [
                        ['3 a 5 minutos de cardio suave', 'Bici, cinta o saltar la soga despacio.'],
                        ['Movilidad de lo que vas a usar', 'Círculos de hombros y cadera, sentadillas sin peso.'],
                        ['Series de aproximación', 'En el primer ejercicio: una de 10 con la mitad del peso y una de 5 con tres cuartos. Después, las de verdad.'],
                    ] },
                    { h: 'Cuatro reglas para cualquier ejercicio' },
                    { lista: [
                        'Bajá controlado, en unos 2 segundos. No dejes caer el peso.',
                        'Hacé el recorrido completo que te salga sin dolor.',
                        'Soltá el aire en el esfuerzo.',
                        'Si para subir más peso tenés que hacer trampa, todavía no es tu peso.',
                    ] },
                    { h: '¿Dolor o cansancio?' },
                    { comparar: [
                        ['Normal', ['Ardor en el músculo durante la serie', 'Dolor muscular uno o dos días después', 'Cansancio parejo de los dos lados']],
                        ['Pará y consultá', ['Dolor punzante o en una articulación', 'Hormigueo o pérdida de fuerza', 'Dolor en el pecho, mareo o falta de aire']],
                    ] },
                    { dato: 'Tocá cualquier ejercicio en la app para ver el movimiento y qué músculos trabaja. Si uno te molesta, cambialo por otro del mismo músculo.' },
                    { ir: ['/exercises', 'Ver todos los ejercicios'] },
                ],
            },
            {
                id: 'primer-mes', etapa: 'armar', titulo: 'Tu primer mes', bajada: 'Qué hacer semana por semana',
                bloques: [
                    { p: 'El primer mes no se trata de levantar mucho. Se trata de aprender los movimientos y de instalar la costumbre.' },
                    { tabla: { head: ['Semana', 'Qué hacer', 'Cómo tiene que sentirse'], rows: [
                        ['1', '2 series por ejercicio, con peso liviano', 'Fácil. Vas a tener dolor muscular igual: es normal'],
                        ['2', '2 series, buscando tu peso de trabajo', 'Terminás con 3 repeticiones de sobra'],
                        ['3', '3 series en los ejercicios grandes', 'Terminás con 2 o 3 de sobra'],
                        ['4', '3 series, y sumá repeticiones donde puedas', 'Cuesta, pero la técnica no se rompe'],
                    ] } },
                    { h: 'Al terminar el mes deberías' },
                    { lista: [
                        'Haber ido al menos 3 de cada 4 días que te propusiste.',
                        'Saber con qué peso trabajás en cada ejercicio.',
                        'Levantar más que la primera semana, aunque sea poco.',
                    ] },
                    { cuidado: 'No te compares con el de al lado. Al principio casi toda la mejora es tu cuerpo aprendiendo el movimiento; los cambios en el espejo suelen empezar a notarse entre el segundo y el tercer mes.' },
                    { ir: ['/guide#plantillas', 'Ver rutinas listas'] },
                ],
            },
            {
                id: 'progresar', etapa: 'avanzar', titulo: 'Cómo progresar', bajada: 'Primero repeticiones, después peso',
                bloques: [
                    { p: 'Si siempre levantás lo mismo, el cuerpo no tiene motivo para cambiar. La forma más simple de avanzar es la <b>doble progresión</b>: primero sumás repeticiones y recién después peso.' },
                    { h: 'Un ejemplo real' },
                    { p: 'Press de pecho, 3 series de 8 a 12:' },
                    { tabla: { head: ['Semana', 'Peso', 'Repeticiones'], rows: [
                        ['1', '30 kg', '9, 8, 8'], ['2', '30 kg', '10, 9, 9'], ['3', '30 kg', '12, 11, 10'],
                        ['4', '30 kg', '12, 12, 12: toca subir'], ['5', '32,5 kg', '9, 8, 8: y volvés a empezar'],
                    ] } },
                    { h: 'Cuánto subir' },
                    { lista: [
                        '<b>Piernas:</b> 5 kg.', '<b>Pecho, espalda y hombros:</b> 2,5 kg.',
                        '<b>Brazos y ejercicios chicos:</b> 1 a 2 kg, o el escalón más chico que haya.',
                        '<b>Sin pesas:</b> más repeticiones, bajar más lento o una versión más difícil.',
                    ] },
                    { dato: 'Anotá cada serie en la app: la próxima vez te muestra qué hiciste y te avisa cuándo conviene subir.' },
                    { h: 'También es progresar' },
                    { p: 'La misma carga con mejor técnica, más recorrido o menos descanso. No todas las semanas vas a subir, y está bien.' },
                    { pregunta: {
                        q: 'Hiciste 12, 12 y 9 con un rango de 8-12. ¿Subís?', opciones: ['Sí, llegué a 12', 'Todavía no'], ok: 1,
                        por: 'Esperá a hacer 12 en las tres series. Suele ser la semana siguiente.',
                    } },
                    { ir: ['/progress', 'Ver mi progreso'] },
                ],
            },
            {
                id: 'escaleras', etapa: 'avanzar', titulo: 'De fácil a difícil', bajada: 'El próximo escalón de cada ejercicio',
                bloques: [
                    { p: 'Cuando un ejercicio te queda cómodo, podés pasar a uno más exigente. <b>Subí de escalón cuando hagas 3 series de 12</b> con buena técnica durante dos semanas.' },
                    { vivo: 'escaleras' },
                    { dato: 'Subir de escalón es opcional. Si te gusta la prensa y seguís sumando peso, te va a hacer crecer igual que la sentadilla.' },
                    { h: 'Al cambiar de ejercicio' },
                    { lista: [
                        'Empezá con menos peso del que creés: es un movimiento nuevo.',
                        'Cambiá uno o dos por vez, no toda la rutina.',
                        'Si el nuevo te molesta, volvé al anterior sin culpa.',
                    ] },
                ],
            },
            {
                id: 'estancado', etapa: 'avanzar', titulo: 'Cuando dejás de avanzar', bajada: 'Qué revisar y en qué orden',
                bloques: [
                    { p: 'Una semana floja no es estancarse. Si en <b>3 o 4 semanas</b> no subís ni peso ni repeticiones, revisá esto en orden:' },
                    { pasos: [
                        ['¿Estás yendo?', 'Contá los días del último mes. Es la causa más común.'],
                        ['¿Dormís 7 horas o más?', 'Una semana de mal sueño se nota en la fuerza.'],
                        ['¿Comés suficiente?', 'En déficit es normal que cueste subir: mantener el peso ya es un logro.'],
                        ['¿Te esforzás?', 'Si terminás las series pudiendo hacer cinco más, falta intensidad.'],
                        ['¿Hacés demasiado?', 'Si estás siempre cansado y con dolores, bajá series.'],
                    ] },
                    { h: 'La semana liviana' },
                    { p: 'Cada 6 a 8 semanas, o cuando te sientas fundido: una semana con los mismos ejercicios, <b>la mitad de las series</b> y un poco menos de peso. No perdés nada y volvés con más ganas.' },
                    { h: 'Si nada de eso es el problema' },
                    { lista: [
                        'Cambiá el rango: de 8-12 a 6-8, o al revés, por 6 semanas.',
                        'Sumá una o dos series por semana a ese músculo.',
                        'Ponelo primero en la sesión, cuando estás fresco.',
                        'Cambialo por una variante parecida.',
                    ] },
                    { ir: ['/nutrition', 'Revisar mi nutrición'] },
                ],
            },
            {
                id: 'cambiar', etapa: 'avanzar', titulo: 'Cuándo cambiar de rutina', bajada: 'Y cómo pasar al siguiente nivel',
                bloques: [
                    { p: 'Cambiar cada dos semanas te saca lo mejor: la posibilidad de compararte. Quedate con una rutina <b>al menos 8 a 12 semanas</b> mientras siga funcionando.' },
                    { comparar: [
                        ['Cambiala si', ['Hace un mes que no avanzás y ya revisaste todo', 'Cambiaron tus días u horarios', 'Un ejercicio te molesta', 'Te aburre tanto que dejás de ir']],
                        ['No la cambies porque', ['Viste otra en redes', 'No te duele el cuerpo al otro día', 'Una semana salió mal', 'Querés "confundir al músculo"']],
                    ] },
                    { h: 'Las etapas' },
                    { tabla: { head: ['Etapa', 'Cómo entrenar', 'Pasás cuando'], rows: [
                        ['Los primeros 6 meses', 'Cuerpo completo, 2 a 3 días', 'Ya no podés subir casi todas las semanas'],
                        ['De 6 meses a 2 años', 'Torso / Pierna, 4 días', 'Subís una vez por mes y querés más volumen'],
                        ['Más de 2 años', '4 a 6 días, con más trabajo en lo que te falta', 'Acá el progreso se mide en meses'],
                    ] } },
                    { dato: 'Más días no es mejor nivel. Mucha gente avanzada entrena tres o cuatro días y progresa bien.' },
                    { ir: ['/guide#plantillas', 'Ver rutinas para mi nivel'] },
                ],
            },
            {
                id: 'errores', etapa: 'avanzar', titulo: 'Errores que frenan', bajada: 'Los ocho más comunes',
                bloques: [
                    { tabla: { head: ['Error', 'Qué hacer'], rows: [
                        ['Cambiar de rutina cada semana', 'Una sola durante 8 semanas.'],
                        ['Subir peso y perder la técnica', 'Bajá un 10 % y volvé a construir.'],
                        ['Hacer 12 ejercicios por sesión', 'De 5 a 7 bien hechos rinden más.'],
                        ['Saltear piernas o espalda', 'Ponelas primero en la semana.'],
                        ['Descansar 30 segundos en los grandes', 'De 1:30 a 3 minutos: vas a poder levantar más.'],
                        ['No anotar nada', 'Sin registro no sabés si avanzás.'],
                        ['Copiar la rutina de un profesional', 'Está pensada para otro cuerpo y otros años.'],
                        ['Dejar todo por una semana mala', 'Volvé el próximo día que puedas, sin compensar.'],
                    ] } },
                    { h: 'Lo que de verdad mueve la aguja' },
                    { pasos: [
                        ['Ir', 'Durante meses.'], ['Esforzarte', 'Cerca del límite, con buena técnica.'],
                        ['Progresar', 'Un poco más cada tanto.'], ['Comer y dormir', 'Es la otra mitad del resultado.'],
                    ] },
                    { ir: ['/nutrition/learn', 'Seguir con la guía de nutrición'] },
                ],
            },
        ],
    },

    en: {
        titulo: 'Learn to train',
        subtitulo: 'From your first routine to steady progress, step by step.',
        nota: 'This is a general guide. If you have an injury, a medical condition or have not trained in a long time, check with a professional first.',
        etapas: { armar: 'Build your routine', avanzar: 'Keep progressing' },
        plantillas: 'Ready-made routines',
        plantillasTexto: 'Pick your days, goal and level. If you like it, create it with one tap and adjust it later.',
        ayuda: {
            'leg-press': ['Legs', 'Go down until just before your hips lift off the pad. Push through the whole foot.'],
            'dumbbell-romanian-deadlift': ['Back of the legs and glutes', 'Push your hips back with a flat back, as if closing a door with them.'],
            'machine-chest-press': ['Chest and triceps', 'Shoulders down and back. Handles at mid-chest height.'],
            'lat-pulldown': ['Back and biceps', 'Pull your elbows down, not your hands. No swinging.'],
            'seated-dumbbell-press': ['Shoulders and triceps', 'Brace your abs, back supported. Do not bang the dumbbells at the top.'],
            'dead-bug': ['Core', 'Keep your lower back on the floor. Slow, breathing out.'],
            'bodyweight-squat': ['Legs', 'Knees follow your toes. If it is hard, sit on a chair and stand up.'],
            'glute-bridge': ['Glutes', 'Squeeze your glutes on the way up and hold for a second.'],
            'incline-push-up': ['Chest and triceps', 'Hands on a sturdy table. The higher it is, the easier.'],
            'banded-row': ['Back and biceps', 'Squeeze your shoulder blades at the end. Anchor the band well first.'],
            'reverse-lunge': ['Legs and balance', 'Long step back and straight down. Hold on to something if you need to.'],
        },
        escaleras: {
            pecho: 'Pressing with weights', flexiones: 'Push-ups', dominadas: 'Getting to a pull-up', remo: 'Rowing',
            sentadilla: 'Squat', pierna: 'Single leg', cadera: 'Hip hinge', media: 'Core',
        },
        lecciones: [
            {
                id: 'dias', etapa: 'armar', titulo: 'How many days', bajada: 'And how to split your muscles',
                bloques: [
                    { p: 'Pick the days you can keep in <b>a bad week</b>, not a perfect one. Three steady days for a year beat six for a month.' },
                    { p: 'The rule behind everything: train each muscle <b>at least twice a week</b>.' },
                    { tabla: { head: ['Days', 'Split', 'What it looks like'], rows: [
                        ['1 to 3', 'Full body', 'Everything each time, with a rest day in between: Monday, Wednesday and Friday.'],
                        ['4', 'Upper / Lower', 'Upper, lower, rest, upper, lower.'],
                        ['5', 'Push / Pull / Legs + Upper / Lower', 'With a mid-week rest day or a free weekend.'],
                        ['6', 'Push / Pull / Legs, twice', 'The same three routines repeated.'],
                    ] } },
                    { vivo: 'tusDias' },
                    { h: 'Rest days count' },
                    { p: 'Muscle grows while you rest. Leave about 48 hours before training the same muscle hard again. In the app, your rest days do not break your streak.' },
                    { pregunta: {
                        q: 'You are starting and can go 3 days. What works best?', opciones: ['Monday chest, Wednesday back, Friday legs', 'Full body all 3 days'], ok: 1,
                        por: 'That way each muscle works three times a week instead of once.',
                    } },
                ],
            },
            {
                id: 'primeros', etapa: 'armar', titulo: 'Which exercises to start with', bajada: 'Six that cover your whole body',
                bloques: [
                    { p: 'You do not need twenty exercises. One per basic movement trains everything: <b>squat, hip hinge, push, pull, shoulders or single leg, and core</b>.' },
                    { vivo: 'primeros' },
                    { h: 'Machines or free weights?' },
                    { p: 'They work about equally well. Machines are easier to learn, so they are a great start. Choose what feels comfortable and pain-free.' },
                    { h: 'How much weight' },
                    { pasos: [
                        ['Try a light one', 'One you can move 15 times easily. It is for learning the movement.'],
                        ['Go up gradually', 'Until you find one you can do for 10 to 12 with 2 or 3 left in you.'],
                        ['Write it down', 'Next time you start there. The app shows what you did last.'],
                    ] },
                ],
            },
            {
                id: 'armar', etapa: 'armar', titulo: 'Build a session', bajada: 'What goes first and how much',
                bloques: [
                    { p: 'A session of <b>5 to 7 exercises</b> and 45 to 60 minutes is enough. Build it in this order:' },
                    { pasos: [
                        ['One big leg exercise', 'Squat, leg press or Romanian deadlift. It goes first because it is the most tiring.'],
                        ['One push', 'Chest or shoulder press.'],
                        ['One pull', 'Pulldown or row. For every push, add a pull: it looks after your shoulders.'],
                        ['Another big one, different from the first', 'If you started with a squat, now do hips. Or the other way round.'],
                        ['One or two small ones', 'Biceps, triceps, side shoulders or calves: whatever you want to improve.'],
                        ['Core', 'Plank or dead bug to finish.'],
                    ] },
                    { h: 'A full body example' },
                    { tabla: { head: ['Exercise', 'Sets × reps'], rows: [
                        ['Leg Press', '3 × 8-12'], ['Machine Chest Press', '3 × 8-12'], ['Lat Pulldown', '3 × 8-12'],
                        ['Dumbbell Romanian Deadlift', '3 × 8-12'], ['Lateral Raise', '2 × 12-15'], ['Plank', '2 × 30 seconds'],
                    ] } },
                    { dato: 'Short on time? Do only the first four. They are 80% of the work.' },
                    { ir: ['/createRoutine', 'Build my routine'] },
                ],
            },
            {
                id: 'series', etapa: 'armar', titulo: 'Sets, reps and rest', bajada: 'Depending on your goal',
                bloques: [
                    { p: 'A <b>rep</b> is doing the movement once. A <b>set</b> is a group of reps without stopping. "3 × 10" means three sets of ten.' },
                    { tabla: { head: ['Goal', 'Big exercises', 'Small exercises', 'Rest'], rows: [
                        ['Build muscle', '3-4 × 6-10', '3 × 10-12', '1:30 to 2 min'],
                        ['Strength', '4-5 × 4-6', '3 × 8-10', '2 to 3 min'],
                        ['Lose fat', '3 × 8-12', '3 × 12-15', '1 to 1:30 min'],
                        ['Health', '2-3 × 8-12', '2 × 12-15', '1 to 1:30 min'],
                    ] } },
                    { vivo: 'esquema' },
                    { h: 'How hard' },
                    { p: 'End each set feeling you had <b>1 to 3 more reps</b> with good form. If you had six more, it is too light. You do not need to reach failure.' },
                    { h: 'How many sets per week' },
                    { lista: [
                        '<b>Starting out:</b> 6 to 10 per muscle. A little goes a long way.',
                        '<b>After some months:</b> 10 to 15.',
                        '<b>Advanced:</b> 15 to 20, if you recover well.',
                    ] },
                    { pregunta: {
                        q: 'Your routine says 8-12 and you did 16. What now?', opciones: ['Keep that weight', 'Add weight'], ok: 1,
                        por: 'It is too light. Find one that takes effort to do 8 to 12 times.',
                    } },
                ],
            },
            {
                id: 'tecnica', etapa: 'armar', titulo: 'Warm up and stay safe', bajada: 'Form, pain and aches',
                bloques: [
                    { h: 'An 8-minute warm-up' },
                    { pasos: [
                        ['3 to 5 minutes of easy cardio', 'Bike, treadmill or slow rope skipping.'],
                        ['Mobility for what you will use', 'Shoulder and hip circles, squats without weight.'],
                        ['Ramp-up sets', 'On the first exercise: 10 reps with half the weight and 5 with three quarters. Then the real sets.'],
                    ] },
                    { h: 'Four rules for any exercise' },
                    { lista: [
                        'Lower under control, in about 2 seconds. Do not drop the weight.',
                        'Use the full range you can do without pain.',
                        'Breathe out on the effort.',
                        'If you have to cheat to lift more, it is not your weight yet.',
                    ] },
                    { h: 'Pain or tiredness?' },
                    { comparar: [
                        ['Normal', ['Burning in the muscle during the set', 'Sore muscles a day or two later', 'Even tiredness on both sides']],
                        ['Stop and get checked', ['Sharp pain or pain in a joint', 'Tingling or loss of strength', 'Chest pain, dizziness or shortness of breath']],
                    ] },
                    { dato: 'Tap any exercise in the app to see the movement and the muscles it works. If one bothers you, swap it for another of the same muscle.' },
                    { ir: ['/exercises', 'See all exercises'] },
                ],
            },
            {
                id: 'primer-mes', etapa: 'armar', titulo: 'Your first month', bajada: 'What to do week by week',
                bloques: [
                    { p: 'The first month is not about lifting a lot. It is about learning the movements and building the habit.' },
                    { tabla: { head: ['Week', 'What to do', 'How it should feel'], rows: [
                        ['1', '2 sets per exercise, light weight', 'Easy. You will be sore anyway: it is normal'],
                        ['2', '2 sets, finding your working weight', 'You finish with 3 reps to spare'],
                        ['3', '3 sets on the big exercises', 'You finish with 2 or 3 to spare'],
                        ['4', '3 sets, adding reps where you can', 'Hard, but your form holds'],
                    ] } },
                    { h: 'By the end of the month you should' },
                    { lista: [
                        'Have gone at least 3 out of every 4 planned days.',
                        'Know your working weight on each exercise.',
                        'Lift more than in week one, even if only a little.',
                    ] },
                    { cuidado: 'Do not compare yourself with others. At first most of the gain is your body learning the movement; changes in the mirror usually start to show between the second and third month.' },
                    { ir: ['/guide#plantillas', 'See ready-made routines'] },
                ],
            },
            {
                id: 'progresar', etapa: 'avanzar', titulo: 'How to progress', bajada: 'Reps first, then weight',
                bloques: [
                    { p: 'If you always lift the same, your body has no reason to change. The simplest way forward is <b>double progression</b>: add reps first, and only then weight.' },
                    { h: 'A real example' },
                    { p: 'Chest press, 3 sets of 8 to 12:' },
                    { tabla: { head: ['Week', 'Weight', 'Reps'], rows: [
                        ['1', '30 kg', '9, 8, 8'], ['2', '30 kg', '10, 9, 9'], ['3', '30 kg', '12, 11, 10'],
                        ['4', '30 kg', '12, 12, 12: time to go up'], ['5', '32.5 kg', '9, 8, 8: and you start again'],
                    ] } },
                    { h: 'How much to add' },
                    { lista: [
                        '<b>Legs:</b> 5 kg.', '<b>Chest, back and shoulders:</b> 2.5 kg.',
                        '<b>Arms and small exercises:</b> 1 to 2 kg, or the smallest step available.',
                        '<b>Without weights:</b> more reps, a slower descent or a harder version.',
                    ] },
                    { dato: 'Log every set in the app: next time it shows what you did and tells you when to go up.' },
                    { h: 'This is progress too' },
                    { p: 'The same weight with better form, more range or less rest. You will not go up every week, and that is fine.' },
                    { pregunta: {
                        q: 'You did 12, 12 and 9 in an 8-12 range. Go up?', opciones: ['Yes, I reached 12', 'Not yet'], ok: 1,
                        por: 'Wait until you do 12 in all three sets. It is usually the next week.',
                    } },
                    { ir: ['/progress', 'See my progress'] },
                ],
            },
            {
                id: 'escaleras', etapa: 'avanzar', titulo: 'From easy to hard', bajada: 'The next step for each exercise',
                bloques: [
                    { p: 'When an exercise feels comfortable you can move to a harder one. <b>Step up when you do 3 sets of 12</b> with good form for two weeks.' },
                    { vivo: 'escaleras' },
                    { dato: 'Stepping up is optional. If you like the leg press and keep adding weight, it will grow your legs just like the squat.' },
                    { h: 'When you change exercise' },
                    { lista: [
                        'Start lighter than you think: it is a new movement.',
                        'Change one or two at a time, not the whole routine.',
                        'If the new one bothers you, go back without guilt.',
                    ] },
                ],
            },
            {
                id: 'estancado', etapa: 'avanzar', titulo: 'When you stop progressing', bajada: 'What to check and in what order',
                bloques: [
                    { p: 'One weak week is not a plateau. If neither weight nor reps go up for <b>3 or 4 weeks</b>, check these in order:' },
                    { pasos: [
                        ['Are you showing up?', 'Count the days of the last month. It is the most common cause.'],
                        ['Do you sleep 7 hours or more?', 'A week of bad sleep shows in your strength.'],
                        ['Do you eat enough?', 'In a deficit it is normal to struggle: keeping your weights is already a win.'],
                        ['Are you pushing?', 'If you finish sets with five reps to spare, you need more effort.'],
                        ['Are you doing too much?', 'If you are always tired and sore, cut some sets.'],
                    ] },
                    { h: 'The light week' },
                    { p: 'Every 6 to 8 weeks, or when you feel drained: a week with the same exercises, <b>half the sets</b> and a bit less weight. You lose nothing and come back fresher.' },
                    { h: 'If none of that is the problem' },
                    { lista: [
                        'Change the range: from 8-12 to 6-8, or the reverse, for 6 weeks.',
                        'Add one or two weekly sets for that muscle.',
                        'Put it first in the session, while you are fresh.',
                        'Swap it for a similar variation.',
                    ] },
                    { ir: ['/nutrition', 'Check my nutrition'] },
                ],
            },
            {
                id: 'cambiar', etapa: 'avanzar', titulo: 'When to change routine', bajada: 'And how to reach the next level',
                bloques: [
                    { p: 'Changing every two weeks takes away the best part: being able to compare. Stay with a routine <b>at least 8 to 12 weeks</b> while it keeps working.' },
                    { comparar: [
                        ['Change it if', ['You have not progressed for a month and checked everything', 'Your days or schedule changed', 'An exercise bothers you', 'You are so bored you stop going']],
                        ['Do not change it because', ['You saw another one online', 'You are not sore the next day', 'One week went badly', 'You want to "confuse the muscle"']],
                    ] },
                    { h: 'The stages' },
                    { tabla: { head: ['Stage', 'How to train', 'You move on when'], rows: [
                        ['First 6 months', 'Full body, 2 to 3 days', 'You can no longer go up almost every week'],
                        ['6 months to 2 years', 'Upper / Lower, 4 days', 'You go up once a month and want more volume'],
                        ['Over 2 years', '4 to 6 days, with more work where you need it', 'Progress is measured in months here'],
                    ] } },
                    { dato: 'More days is not a higher level. Many advanced people train three or four days and progress well.' },
                    { ir: ['/guide#plantillas', 'See routines for my level'] },
                ],
            },
            {
                id: 'errores', etapa: 'avanzar', titulo: 'Mistakes that hold you back', bajada: 'The eight most common',
                bloques: [
                    { tabla: { head: ['Mistake', 'What to do'], rows: [
                        ['Changing routine every week', 'Keep one for 8 weeks.'],
                        ['Adding weight and losing form', 'Drop 10% and build up again.'],
                        ['Doing 12 exercises per session', '5 to 7 done well give you more.'],
                        ['Skipping legs or back', 'Put them first in the week.'],
                        ['Resting 30 seconds on big lifts', '1:30 to 3 minutes: you will lift more.'],
                        ['Not logging anything', 'Without records you cannot tell if you progress.'],
                        ['Copying a professional\'s routine', 'It is made for another body and other years.'],
                        ['Quitting after one bad week', 'Come back the next day you can, without making up for it.'],
                    ] } },
                    { h: 'What really moves the needle' },
                    { pasos: [
                        ['Showing up', 'For months.'], ['Pushing', 'Near your limit, with good form.'],
                        ['Progressing', 'A little more every so often.'], ['Eating and sleeping', 'It is the other half of the result.'],
                    ] },
                    { ir: ['/nutrition/learn', 'Continue with the nutrition guide'] },
                ],
            },
        ],
    },
}
