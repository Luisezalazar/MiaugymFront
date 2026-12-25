/*
  Guia para entrenar, en los dos idiomas: de armar la primera rutina a seguir
  avanzando. Los bloques los dibuja component/aprender/Leccion.jsx.

  Son valores generales. De donde sale cada cosa esta en fuentes.js, por
  leccion: si cambia un numero de aca, revisar tambien la fuente.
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
        etapas: { armar: 'Armá tu rutina', avanzar: 'Seguí avanzando', vos: 'Según tu situación' },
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
                    { p: 'La regla que ordena todo: entrenar cada músculo <b>al menos dos veces por semana</b>. Repartir el trabajo te deja hacerlo con más fuerza. Y si una semana solo podés ir un día, ese día también suma.' },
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
                    { h: '¿Y en casa?' },
                    { p: 'También sirve. Con bandas o con tu cuerpo se gana músculo de forma parecida, siempre que termines las series <b>cerca de tu límite</b>. Las pesas sacan ventaja si buscás la máxima fuerza.' },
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
                        ['Bajar grasa', '3 × 8-12', '3 × 12-15', '1:30 min'],
                        ['Salud', '2-3 × 8-12', '2 × 12-15', '1 a 1:30 min'],
                    ] } },
                    { vivo: 'esquema' },
                    { dato: 'Para ganar músculo sirven tanto 6 repeticiones como 20, si cuestan. Para la fuerza máxima, lo que más ayuda es el peso alto.' },
                    { h: 'Qué tan duro' },
                    { p: 'Terminá cada serie sintiendo que podías hacer <b>1 a 3 repeticiones más</b> con buena técnica. Si podías hacer seis más, es poco peso. Llegar al fallo no hace falta.' },
                    { p: 'Casi todos podemos hacer alguna más de las que creemos. Para calibrarte, cada tanto hacé la última serie de una máquina hasta no poder más y fijate cuántas te sobraban.' },
                    { h: 'Cuántas series por semana' },
                    { lista: [
                        '<b>Empezando:</b> 6 a 10 por músculo. Con 4 ya se progresa.',
                        '<b>Con meses de práctica:</b> 10 a 15.',
                        '<b>Avanzado:</b> 15 a 20, si te recuperás bien. Pasando de ahí, casi no suma.',
                    ] },
                    { p: 'Para contarlas: el press de pecho es una serie de pecho y <b>media</b> de tríceps, porque ahí solo ayuda. Lo mismo el remo con el bíceps.' },
                    { pregunta: {
                        q: 'Tu rutina dice 8-12 y te salieron 16. ¿Qué hacés?', opciones: ['Sigo con ese peso', 'Subo el peso'], ok: 1,
                        por: 'Quedó liviano. Buscá uno con el que llegues a entre 8 y 12 con esfuerzo.',
                    } },
                ],
            },
            {
                id: 'tecnica', etapa: 'armar', titulo: 'Calentar y cuidarte', bajada: 'Técnica, dolor y molestias',
                bloques: [
                    { h: 'Calentamiento de 5 a 8 minutos' },
                    { pasos: [
                        ['3 minutos de cardio suave', 'Bici, cinta o soga despacio. Si estás apurado, es lo primero que podés saltear.'],
                        ['Movilidad de lo que vas a usar', 'Círculos de hombros y cadera, sentadillas sin peso.'],
                        ['Series de aproximación', 'En el primer ejercicio: una de 10 con la mitad del peso y una de 5 con tres cuartos. Después, las de verdad. Son lo más importante del calentamiento.'],
                    ] },
                    { p: 'Estirar quieto antes de las pesas no hace falta para ganar fuerza ni músculo. Si te gusta o querés más flexibilidad, hacelo al final.' },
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
                    { dato: 'La costumbre tarda más que un mes. En un estudio con gente nueva en el gimnasio se afirmó después de 6 semanas yendo 4 veces. Si vas menos, dale más tiempo, y elegí siempre los mismos días y horario.' },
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
                    { p: 'La misma carga con mejor técnica o más recorrido. También sumar solo repeticiones: en un estudio de 8 semanas, los que subieron repeticiones crecieron parecido a los que subieron peso. No todas las semanas vas a mejorar, y está bien.' },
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
                    { p: 'Si te sentís fundido, o cada 4 a 8 semanas de entrenar duro: una semana con los mismos ejercicios y <b>la mitad de las series</b>. No perdés músculo y volvés con más ganas. Si te sentís bien, no es obligatoria.' },
                    { p: 'Mejor bajar que parar: en un estudio, los que no entrenaron nada en esa semana terminaron con algo menos de fuerza en las piernas.' },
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
                    { p: 'Cambiar uno o dos ejercicios cada un par de meses está bien y hasta ayuda. Lo que frena es rotarlos todo el tiempo.' },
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
            {
                id: 'tiempo', etapa: 'vos', titulo: 'Cuando tenés poco tiempo', bajada: 'Qué hacer con 20 o 30 minutos',
                bloques: [
                    { p: 'Con unas <b>4 series por músculo por semana</b> ya se progresa. Más series dan más resultado, pero cada una suma menos que la anterior. Una sesión corta vale mucho más que ninguna.' },
                    { h: 'La sesión mínima' },
                    { p: 'Tres ejercicios que trabajan casi todo el cuerpo, dos veces por semana:' },
                    { tabla: { head: ['Movimiento', 'Ejercicio', 'Series × repeticiones'], rows: [
                        ['Piernas', 'Prensa o sentadilla', '3 × 8-12'],
                        ['Empujar', 'Press de pecho o flexiones', '3 × 8-12'],
                        ['Tirar', 'Jalón o remo', '3 × 8-12'],
                    ] } },
                    { h: 'Cómo ahorrar tiempo sin perder resultado' },
                    { pasos: [
                        ['Alterná dos ejercicios opuestos', 'Una serie de empujar, una de tirar y ahí descansás. En un estudio las sesiones duraron un 36 % menos y el músculo creció parecido.'],
                        ['Calentá con el mismo ejercicio', 'Una o dos series livianas del primero alcanzan.'],
                        ['Dejá el estiramiento para otro momento', 'Sirve para ganar flexibilidad. Para la fuerza y el músculo no hace falta.'],
                        ['No recortes el descanso en los grandes', 'Vas a levantar menos y se pierde parte del trabajo.'],
                    ] },
                    { cuidado: 'No alternes dos ejercicios pesados y técnicos, como sentadilla y peso muerto. Cansados, la técnica se rompe.' },
                    { h: 'Si solo querés no perder lo ganado' },
                    { p: 'En gente joven, <b>una sesión por semana con una serie por ejercicio</b> alcanzó para mantener fuerza y músculo hasta 32 semanas. La condición es no bajar el peso. Pasados los 60 conviene ir dos veces y hacer 2 o 3 series.' },
                    { pregunta: {
                        q: 'Tenés 25 minutos. ¿Qué hacés?', opciones: ['No voy, no me alcanza', 'Pierna, empujar y tirar', 'Solo bíceps y abdominales'], ok: 1,
                        por: 'Con tres ejercicios grandes trabajás casi todo. Los chicos quedan para cuando sobre tiempo.',
                    } },
                    { ir: ['/createRoutine', 'Armar una rutina corta'] },
                ],
            },
            {
                id: 'cardio', etapa: 'vos', titulo: 'Cardio y pesas', bajada: 'Cómo combinarlos sin perder músculo',
                bloques: [
                    { p: 'Hacer cardio <b>no te saca músculo ni fuerza</b>. Lo único que puede resentirse es la explosividad (saltar, hacer un pique), sobre todo si hacés las dos cosas en la misma sesión.' },
                    { h: 'Cuánto recomienda la OMS' },
                    { tabla: { head: ['Actividad', 'Por semana', 'Cómo se siente'], rows: [
                        ['Moderada', '150 a 300 minutos', 'Podés hablar, pero no cantar: caminar rápido, bici tranquila'],
                        ['Intensa', '75 a 150 minutos', 'Te salen pocas palabras seguidas: correr, spinning'],
                        ['Fuerza', '2 días o más', 'Tus rutinas de la app'],
                    ] } },
                    { dato: 'Caminar 30 minutos cinco días y hacer pesas tres veces ya cumple con todo.' },
                    { h: 'Cómo acomodarlo' },
                    { lista: [
                        '<b>El mismo día:</b> primero las pesas y después el cardio. Lo que va primero se hace mejor.',
                        '<b>Si buscás fuerza o velocidad:</b> separalos en días distintos cuando puedas.',
                        '<b>Antes de un día de piernas:</b> dejá el cardio intenso para otro momento.',
                        '<b>Si arrancás de cero:</b> 10 minutos por día y sumá 5 cada semana.',
                    ] },
                    { h: '¿Sirve para bajar de peso?' },
                    { p: 'Ayuda a gastar más y le hace muy bien al corazón, pero lo que más decide es la comida. No reemplaces las pesas por cardio: son las que cuidan tu músculo.' },
                    { pregunta: {
                        q: 'Hoy toca torso y querés correr 20 minutos. ¿En qué orden?', opciones: ['Primero corro', 'Primero las pesas'], ok: 1,
                        por: 'Llegás fresco a lo que necesita más fuerza y técnica. Si tu objetivo principal es correr, hacelo al revés.',
                    } },
                ],
            },
            {
                id: 'volver', etapa: 'vos', titulo: 'Si dejaste de ir un tiempo', bajada: 'Cómo volver sin empezar de cero',
                bloques: [
                    { p: 'Un viaje, exámenes o una gripe no borran lo que hiciste. En un estudio, gente que paró <b>10 semanas</b> enteras volvió a su nivel anterior en unas <b>5 semanas</b>. Recuperar es más rápido que ganar por primera vez.' },
                    { h: 'Con qué volver' },
                    { tabla: { head: ['Paraste', 'Peso', 'Series'], rows: [
                        ['Hasta 2 semanas', 'El de siempre', 'Las de siempre, o una menos el primer día'],
                        ['De 2 a 6 semanas', 'Un 10 a 20 % menos', '2 por ejercicio la primera semana'],
                        ['De 6 semanas a 6 meses', 'Cerca de la mitad, y subí cada semana', '2 por ejercicio durante dos semanas'],
                        ['Más tiempo', 'Livianito, para recordar el movimiento', 'Seguí la lección de tu primer mes'],
                    ] } },
                    { dato: 'Los pesos de la tabla son un punto de partida, no una regla. Si te sobran más de 4 repeticiones, subí.' },
                    { h: 'La primera semana' },
                    { lista: [
                        'Te va a doler el cuerpo más de lo habitual, aunque uses poco peso. Se va en unos días.',
                        'No hagas sesiones dobles para compensar.',
                        'Mirá en la app qué levantabas: es tu meta, no tu punto de partida.',
                        'Si estuviste enfermo, esperá a sentirte bien del todo.',
                    ] },
                    { pregunta: {
                        q: 'Estuviste un mes sin entrenar. ¿Perdiste todo?', opciones: ['Sí, arranco de cero', 'No, en pocas semanas lo recupero'], ok: 1,
                        por: 'La fuerza se conserva bastante bien, y lo que se va vuelve rápido.',
                    } },
                    { ir: ['/myRoutine', 'Ver mis rutinas'] },
                ],
            },
            {
                id: 'medida', etapa: 'vos', titulo: 'Mujeres, mayores de 60 y embarazo', bajada: 'Qué cambia y qué no',
                bloques: [
                    { h: 'Si sos mujer' },
                    { p: 'Las reglas son las mismas: mismos ejercicios, mismas series, mismo esfuerzo. No hace falta una rutina "para mujeres".' },
                    { p: 'Tampoco hay pruebas de que convenga cambiar el entrenamiento <b>según la fase del ciclo</b>. Guiate por cómo te sentís: si un día estás sin energía, bajá una serie o el peso, y listo.' },
                    { h: 'Si tenés más de 60' },
                    { p: 'Es cuando más rinde entrenar fuerza: ayuda a caminar mejor, a levantarte de una silla y a mantener el equilibrio.' },
                    { lista: [
                        '<b>Cuánto:</b> 2 o 3 días por semana, llegando de a poco a 2 o 3 series de 8 a 12.',
                        '<b>Con qué:</b> las máquinas son un gran comienzo, porque te sostienen.',
                        '<b>Equilibrio:</b> sumá ejercicios de equilibrio 3 días por semana. Alcanza con pararte en un pie cerca de una pared.',
                        '<b>Proteína:</b> al menos 1 a 1,2 g por kilo por día, con 25 a 30 g en cada comida.',
                    ] },
                    { h: 'Si estás embarazada' },
                    { p: 'Con un embarazo sano y <b>el visto bueno de tu médico</b>, moverte es seguro y recomendable, también con pesas. La referencia es de unos 150 minutos de actividad moderada por semana, repartidos.' },
                    { cuidado: 'Pará y llamá a tu médico si tenés sangrado, pérdida de líquido, contracciones, mareos, dolor en el pecho o falta de aire antes de empezar.' },
                    { h: 'Si tenés una condición médica' },
                    { p: 'Presión alta, diabetes, problemas del corazón o de articulaciones: en casi todos los casos entrenar ayuda, pero la primera rutina armala con tu médico o un profesional.' },
                ],
            },
        ],
    },

    en: {
        titulo: 'Learn to train',
        subtitulo: 'From your first routine to steady progress, step by step.',
        nota: 'This is a general guide. If you have an injury, a medical condition or have not trained in a long time, check with a professional first.',
        etapas: { armar: 'Build your routine', avanzar: 'Keep progressing', vos: 'For your situation' },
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
                    { p: 'The rule behind everything: train each muscle <b>at least twice a week</b>. Spreading the work lets you do it with more strength. And if one week you can only go once, that day still counts.' },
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
                    { h: 'What about at home?' },
                    { p: 'It works too. Bands or your own body build muscle in a similar way, as long as you end your sets <b>close to your limit</b>. Weights have the edge if you want maximum strength.' },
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
                        ['Lose fat', '3 × 8-12', '3 × 12-15', '1:30 min'],
                        ['Health', '2-3 × 8-12', '2 × 12-15', '1 to 1:30 min'],
                    ] } },
                    { vivo: 'esquema' },
                    { dato: 'For muscle, 6 reps work as well as 20 if they are hard. For maximum strength, heavy weight is what helps most.' },
                    { h: 'How hard' },
                    { p: 'End each set feeling you had <b>1 to 3 more reps</b> with good form. If you had six more, it is too light. You do not need to reach failure.' },
                    { p: 'Most of us can do a few more than we think. To calibrate, every so often take the last set on a machine until you cannot do another, and see how many you really had left.' },
                    { h: 'How many sets per week' },
                    { lista: [
                        '<b>Starting out:</b> 6 to 10 per muscle. Even 4 will get you progress.',
                        '<b>After some months:</b> 10 to 15.',
                        '<b>Advanced:</b> 15 to 20, if you recover well. Beyond that you gain almost nothing.',
                    ] },
                    { p: 'How to count them: a chest press is one set for chest and <b>half</b> a set for triceps, which only help. The same goes for rows and biceps.' },
                    { pregunta: {
                        q: 'Your routine says 8-12 and you did 16. What now?', opciones: ['Keep that weight', 'Add weight'], ok: 1,
                        por: 'It is too light. Find one that takes effort to do 8 to 12 times.',
                    } },
                ],
            },
            {
                id: 'tecnica', etapa: 'armar', titulo: 'Warm up and stay safe', bajada: 'Form, pain and aches',
                bloques: [
                    { h: 'A 5 to 8-minute warm-up' },
                    { pasos: [
                        ['3 minutes of easy cardio', 'Bike, treadmill or slow rope skipping. If you are in a hurry, this is the first thing to skip.'],
                        ['Mobility for what you will use', 'Shoulder and hip circles, squats without weight.'],
                        ['Ramp-up sets', 'On the first exercise: 10 reps with half the weight and 5 with three quarters. Then the real sets. This is the part that matters most.'],
                    ] },
                    { p: 'You do not need to hold stretches before lifting to gain strength or muscle. If you like it or want more flexibility, do it at the end.' },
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
                    { dato: 'The habit takes longer than a month. In a study of new gym members it settled after 6 weeks of going 4 times a week. If you go less, give it more time, and stick to the same days and hours.' },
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
                    { p: 'The same weight with better form or more range. Adding only reps counts too: in an 8-week study, people who added reps grew about as much as those who added weight. You will not improve every week, and that is fine.' },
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
                    { p: 'When you feel drained, or every 4 to 8 weeks of hard training: a week with the same exercises and <b>half the sets</b>. You lose no muscle and come back fresher. If you feel fine, it is not mandatory.' },
                    { p: 'Doing less beats stopping: in one study, people who did not train at all that week ended up with slightly weaker legs.' },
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
                    { p: 'Swapping one or two exercises every couple of months is fine and may even help. What holds you back is rotating them all the time.' },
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
            {
                id: 'tiempo', etapa: 'vos', titulo: 'When you are short on time', bajada: 'What to do with 20 or 30 minutes',
                bloques: [
                    { p: 'About <b>4 sets per muscle per week</b> already build progress. More sets give more results, but each one adds less than the last. A short session is worth far more than none.' },
                    { h: 'The minimum session' },
                    { p: 'Three exercises that work most of your body, twice a week:' },
                    { tabla: { head: ['Movement', 'Exercise', 'Sets × reps'], rows: [
                        ['Legs', 'Leg press or squat', '3 × 8-12'],
                        ['Push', 'Chest press or push-ups', '3 × 8-12'],
                        ['Pull', 'Pulldown or row', '3 × 8-12'],
                    ] } },
                    { h: 'How to save time and keep the results' },
                    { pasos: [
                        ['Alternate two opposite exercises', 'One set of push, one of pull, and then you rest. In one study sessions took 36% less time and muscle grew about the same.'],
                        ['Warm up with the exercise itself', 'One or two light sets of the first one are enough.'],
                        ['Leave stretching for another time', 'It is useful for flexibility. You do not need it for strength or muscle.'],
                        ['Do not cut rest on the big lifts', 'You will lift less and lose part of the work.'],
                    ] },
                    { cuidado: 'Do not alternate two heavy, technical lifts such as squat and deadlift. Form breaks down when you are tired.' },
                    { h: 'If you only want to keep what you have' },
                    { p: 'In younger people, <b>one session a week with one set per exercise</b> was enough to keep strength and muscle for up to 32 weeks. The condition is not lowering the weight. After 60, two sessions with 2 or 3 sets work better.' },
                    { pregunta: {
                        q: 'You have 25 minutes. What do you do?', opciones: ['Skip it, not enough time', 'Legs, push and pull', 'Only biceps and abs'], ok: 1,
                        por: 'Three big exercises work almost everything. Keep the small ones for when you have time left.',
                    } },
                    { ir: ['/createRoutine', 'Build a short routine'] },
                ],
            },
            {
                id: 'cardio', etapa: 'vos', titulo: 'Cardio and weights', bajada: 'Combine them without losing muscle',
                bloques: [
                    { p: 'Cardio <b>does not cost you muscle or strength</b>. The only thing that may suffer is explosiveness (jumping, sprinting), mostly when you do both in the same session.' },
                    { h: 'How much the WHO recommends' },
                    { tabla: { head: ['Activity', 'Per week', 'How it feels'], rows: [
                        ['Moderate', '150 to 300 minutes', 'You can talk but not sing: brisk walking, easy cycling'],
                        ['Vigorous', '75 to 150 minutes', 'Only a few words at a time: running, spinning'],
                        ['Strength', '2 days or more', 'Your routines in the app'],
                    ] } },
                    { dato: 'Walking 30 minutes five days and lifting three times already covers it all.' },
                    { h: 'How to fit it in' },
                    { lista: [
                        '<b>Same day:</b> weights first, cardio after. Whatever goes first goes better.',
                        '<b>If you want strength or speed:</b> put them on different days when you can.',
                        '<b>Before a leg day:</b> leave hard cardio for another time.',
                        '<b>Starting from zero:</b> 10 minutes a day, adding 5 every week.',
                    ] },
                    { h: 'Does it help with weight loss?' },
                    { p: 'It helps you burn more and is great for your heart, but food decides most of it. Do not replace weights with cardio: weights are what protects your muscle.' },
                    { pregunta: {
                        q: 'Today is upper body and you want to run for 20 minutes. Which goes first?', opciones: ['The run', 'The weights'], ok: 1,
                        por: 'You arrive fresh to what needs more strength and form. If running is your main goal, do it the other way round.',
                    } },
                ],
            },
            {
                id: 'volver', etapa: 'vos', titulo: 'If you stopped for a while', bajada: 'Come back without starting over',
                bloques: [
                    { p: 'A trip, exams or the flu do not erase your work. In one study, people who stopped for <b>10 full weeks</b> were back at their previous level in about <b>5 weeks</b>. Getting it back is faster than building it the first time.' },
                    { h: 'What to come back with' },
                    { tabla: { head: ['Time off', 'Weight', 'Sets'], rows: [
                        ['Up to 2 weeks', 'Your usual', 'Your usual, or one less on the first day'],
                        ['2 to 6 weeks', '10 to 20% less', '2 per exercise in the first week'],
                        ['6 weeks to 6 months', 'About half, going up every week', '2 per exercise for two weeks'],
                        ['Longer', 'Light, to remember the movement', 'Follow the lesson on your first month'],
                    ] } },
                    { dato: 'The weights in the table are a starting point, not a rule. If you have more than 4 reps to spare, go up.' },
                    { h: 'The first week' },
                    { lista: [
                        'You will be sorer than usual, even with light weights. It goes away in a few days.',
                        'Do not double your sessions to make up for it.',
                        'Look at what you used to lift in the app: it is your target, not your starting point.',
                        'If you were ill, wait until you feel completely well.',
                    ] },
                    { pregunta: {
                        q: 'You did not train for a month. Is it all gone?', opciones: ['Yes, I start from zero', 'No, I get it back in a few weeks'], ok: 1,
                        por: 'Strength holds up quite well, and what you lose comes back quickly.',
                    } },
                    { ir: ['/myRoutine', 'See my routines'] },
                ],
            },
            {
                id: 'medida', etapa: 'vos', titulo: 'Women, over 60 and pregnancy', bajada: 'What changes and what does not',
                bloques: [
                    { h: 'If you are a woman' },
                    { p: 'The rules are the same: same exercises, same sets, same effort. You do not need a routine "for women".' },
                    { p: 'There is also no proof that you should change your training <b>with the phase of your cycle</b>. Go by how you feel: on a low-energy day, drop a set or some weight, and that is it.' },
                    { h: 'If you are over 60' },
                    { p: 'This is when strength training pays off most: it helps you walk better, get up from a chair and keep your balance.' },
                    { lista: [
                        '<b>How much:</b> 2 or 3 days a week, building up to 2 or 3 sets of 8 to 12.',
                        '<b>With what:</b> machines are a great start, because they support you.',
                        '<b>Balance:</b> add balance work 3 days a week. Standing on one foot near a wall is enough.',
                        '<b>Protein:</b> at least 1 to 1.2 g per kilo a day, with 25 to 30 g at each meal.',
                    ] },
                    { h: 'If you are pregnant' },
                    { p: 'With a healthy pregnancy and <b>your doctor\'s approval</b>, moving is safe and recommended, weights included. The reference is about 150 minutes of moderate activity a week, spread out.' },
                    { cuidado: 'Stop and call your doctor if you have bleeding, fluid loss, contractions, dizziness, chest pain or shortness of breath before you start.' },
                    { h: 'If you have a medical condition' },
                    { p: 'High blood pressure, diabetes, heart or joint problems: training helps in almost every case, but plan your first routine with your doctor or a professional.' },
                ],
            },
        ],
    },
}
