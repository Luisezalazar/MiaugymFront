/*
  Texto de la guia "Como armar una rutina", en los dos idiomas.

  Va aparte de translations.js porque son parrafos largos y con listas, no
  etiquetas sueltas. Son valores orientativos y generales: la guia lo aclara.
*/

export const GUIA = {
    es: {
        title: 'Cómo armar tu rutina',
        subtitle: 'Una guía práctica, sin vueltas. Lo importante no es la rutina perfecta: es una que puedas sostener.',
        disclaimer: 'Es una guía general y aproximada. Si tenés una lesión, una condición médica o hace mucho que no entrenás, consultá antes con un profesional.',
        sections: [
            {
                id: 'dias',
                title: '1. Empezá por los días que podés ir',
                intro: 'La cantidad de días define cómo repartir los músculos. Lo ideal es entrenar cada grupo muscular unas 2 veces por semana.',
                table: {
                    head: ['Días', 'División', 'Cómo queda'],
                    rows: [
                        ['1–3', 'Cuerpo completo', 'Todo el cuerpo en cada sesión, con un día de descanso en el medio (ej. lun · mié · vie).'],
                        ['4', 'Torso / Pierna', 'Torso A, Pierna A, descanso, Torso B, Pierna B.'],
                        ['5', 'Empuje / Tirón / Piernas + Torso / Pierna', 'Ideal con un descanso a mitad de semana o el finde libre.'],
                        ['6', 'Empuje / Tirón / Piernas ×2', 'Las mismas 3 rutinas, dos veces por semana.'],
                    ],
                },
                tips: [
                    'Si entrenás 5 días, podés descansar el fin de semana o meter el descanso a mitad de semana (ej. lun · mar · jue · vie · sáb). Las dos funcionan.',
                    'Evitá entrenar el mismo músculo fuerte dos días seguidos: necesita unas 48 h para recuperarse.',
                    'En MiauGym los días de descanso que elegiste no cortan tu racha.',
                ],
            },
            {
                id: 'ejercicios',
                title: '2. Elegí los ejercicios',
                intro: 'Una sesión de 5 a 7 ejercicios alcanza. Armala así:',
                list: [
                    '<b>Primero los compuestos</b> (mueven varias articulaciones y te dejan cargar más): sentadilla, prensa, peso muerto rumano, press de banca, remo, jalón, press de hombros.',
                    '<b>Después los accesorios</b> (un solo músculo): elevaciones laterales, curl de bíceps, tríceps en polea, extensión y curl de piernas, gemelos.',
                    '<b>Cubrí los patrones básicos</b> en la semana: empuje (pecho, hombro), tirón (espalda), piernas de rodilla (sentadilla, prensa), cadera (rumano, hip thrust) y zona media.',
                    'Por cada ejercicio de empuje, poné uno de tirón: equilibra los hombros y la postura.',
                    'Elegí variantes que te salgan cómodas. Una máquina bien usada rinde más que una barra mal usada.',
                ],
            },
            {
                id: 'series',
                title: '3. Series, repeticiones y descanso según tu objetivo',
                table: {
                    head: ['Objetivo', 'Compuestos', 'Accesorios', 'Descanso entre series'],
                    rows: [
                        ['Ganar músculo', '3–4 × 6–10', '3 × 10–12', '1:30 a 2 min'],
                        ['Fuerza', '4–5 × 4–6', '3 × 8–10', '2 a 3 min'],
                        ['Bajar grasa / tonificar', '3 × 8–12', '3 × 12–15', '45 s a 1:30'],
                        ['Salud y estar activo', '2–3 × 8–12', '2 × 12–15', '1 a 1:30 min'],
                    ],
                },
                tips: [
                    'Para bajar grasa, lo que más manda es la alimentación (déficit calórico). Igual conviene entrenar pesado: es lo que hace que lo que bajes sea grasa y no músculo.',
                    'Terminá cada serie con 1 a 3 repeticiones "en el tanque": cerca del fallo pero con buena técnica.',
                    'Podés poner el descanso en la rutina y la app te avisa cuando termina.',
                ],
            },
            {
                id: 'volumen',
                title: '4. ¿Cuánto volumen por semana?',
                intro: 'Contá las series semanales por grupo muscular:',
                list: [
                    '<b>Principiante:</b> 8 a 12 series por músculo por semana. Con poco ya progresás.',
                    '<b>Intermedio:</b> 12 a 16.',
                    '<b>Avanzado:</b> 16 a 20, repartidas en 2 o más días.',
                    'Si te cuesta recuperarte, dormís mal o te duelen las articulaciones, bajá series antes de bajar el peso.',
                ],
            },
            {
                id: 'progresion',
                title: '5. Cómo progresar',
                intro: 'Usá la <b>doble progresión</b>: tenés un rango de repeticiones (por ej. 8–12).',
                list: [
                    'Arrancá con un peso con el que llegues a 8.',
                    'Cada semana intentá sumar repeticiones con el mismo peso.',
                    'Cuando hagas 12 en todas las series, subí el peso (2,5 kg en compuestos, 1–2 kg en accesorios) y volvé a 8.',
                    'Anotá cada entrenamiento: MiauGym te muestra lo que hiciste la última vez y te sugiere cuándo subir.',
                    'Cada 6 a 8 semanas podés hacer una semana más liviana (la mitad de series) para recuperar.',
                ],
            },
            {
                id: 'calentar',
                title: '6. Calentamiento',
                list: [
                    '5 a 10 minutos de cardio suave o movilidad.',
                    'En el primer ejercicio, 2 o 3 series de aproximación livianas antes de las series de trabajo.',
                ],
            },
            {
                id: 'errores',
                title: '7. Errores comunes',
                list: [
                    'Cambiar de rutina cada semana: dale al menos 6 a 8 semanas para ver resultados.',
                    'Hacer demasiados ejercicios: más no es mejor si no te recuperás.',
                    'Saltear piernas o espalda porque "no se ven".',
                    'Subir el peso sacrificando la técnica.',
                    'No descansar: el músculo crece cuando descansás, no cuando entrenás.',
                ],
            },
        ],
        templatesTitle: 'Rutinas de ejemplo',
        templatesIntro: 'Elegí tus días, objetivo y nivel, y mirá cómo quedaría. Si te sirve, la creás con un toque y después la ajustás a tu gusto.',
    },

    en: {
        title: 'How to build your routine',
        subtitle: 'A practical guide. The goal is not the perfect routine: it is one you can stick to.',
        disclaimer: 'This is a general, approximate guide. If you have an injury, a medical condition or have not trained in a long time, check with a professional first.',
        sections: [
            {
                id: 'dias',
                title: '1. Start with the days you can train',
                intro: 'How many days you train decides how to split the muscles. Ideally, hit each muscle group about twice a week.',
                table: {
                    head: ['Days', 'Split', 'What it looks like'],
                    rows: [
                        ['1–3', 'Full body', 'The whole body every session, with a rest day in between (e.g. Mon · Wed · Fri).'],
                        ['4', 'Upper / Lower', 'Upper A, Lower A, rest, Upper B, Lower B.'],
                        ['5', 'Push / Pull / Legs + Upper / Lower', 'Works well with a mid-week rest day or a free weekend.'],
                        ['6', 'Push / Pull / Legs ×2', 'The same 3 routines, twice a week.'],
                    ],
                },
                tips: [
                    'If you train 5 days, you can rest on the weekend or take the rest day mid-week (e.g. Mon · Tue · Thu · Fri · Sat). Both work.',
                    'Avoid training the same muscle hard two days in a row: it needs about 48 h to recover.',
                    'In MiauGym the rest days you chose do not break your streak.',
                ],
            },
            {
                id: 'ejercicios',
                title: '2. Pick the exercises',
                intro: '5 to 7 exercises per session is enough. Build it like this:',
                list: [
                    '<b>Compound lifts first</b> (several joints, heavier loads): squat, leg press, Romanian deadlift, bench press, rows, pulldowns, shoulder press.',
                    '<b>Isolation work after</b> (one muscle): lateral raises, curls, pushdowns, leg extensions and curls, calves.',
                    '<b>Cover the basic patterns</b> during the week: push (chest, shoulders), pull (back), knee-dominant legs (squat, press), hips (RDL, hip thrust) and core.',
                    'For every pushing exercise add a pulling one: it balances your shoulders and posture.',
                    'Choose variations that feel comfortable. A machine used well beats a barbell used badly.',
                ],
            },
            {
                id: 'series',
                title: '3. Sets, reps and rest for your goal',
                table: {
                    head: ['Goal', 'Compounds', 'Isolation', 'Rest between sets'],
                    rows: [
                        ['Build muscle', '3–4 × 6–10', '3 × 10–12', '1:30 to 2 min'],
                        ['Strength', '4–5 × 4–6', '3 × 8–10', '2 to 3 min'],
                        ['Lose fat / tone', '3 × 8–12', '3 × 12–15', '45 s to 1:30'],
                        ['Health and staying active', '2–3 × 8–12', '2 × 12–15', '1 to 1:30 min'],
                    ],
                },
                tips: [
                    'To lose fat, diet matters most (a calorie deficit). Still train heavy: it makes sure you lose fat and not muscle.',
                    'End each set with 1 to 3 reps "in the tank": close to failure but with good form.',
                    'You can set the rest time in the routine and the app tells you when it is over.',
                ],
            },
            {
                id: 'volumen',
                title: '4. How much volume per week?',
                intro: 'Count weekly sets per muscle group:',
                list: [
                    '<b>Beginner:</b> 8 to 12 sets per muscle per week. A little goes a long way.',
                    '<b>Intermediate:</b> 12 to 16.',
                    '<b>Advanced:</b> 16 to 20, spread over 2 or more days.',
                    'If you struggle to recover, sleep badly or your joints hurt, cut sets before cutting weight.',
                ],
            },
            {
                id: 'progresion',
                title: '5. How to progress',
                intro: 'Use <b>double progression</b>: you have a rep range (e.g. 8–12).',
                list: [
                    'Start with a weight you can lift for 8.',
                    'Each week try to add reps with the same weight.',
                    'When you get 12 on every set, add weight (2.5 kg on compounds, 1–2 kg on isolation) and go back to 8.',
                    'Log every workout: MiauGym shows what you did last time and suggests when to go up.',
                    'Every 6 to 8 weeks you can take a lighter week (half the sets) to recover.',
                ],
            },
            {
                id: 'calentar',
                title: '6. Warm-up',
                list: [
                    '5 to 10 minutes of easy cardio or mobility.',
                    'On the first exercise, 2 or 3 light ramp-up sets before your working sets.',
                ],
            },
            {
                id: 'errores',
                title: '7. Common mistakes',
                list: [
                    'Changing routines every week: give it at least 6 to 8 weeks.',
                    'Too many exercises: more is not better if you cannot recover.',
                    'Skipping legs or back because you "can\'t see them".',
                    'Adding weight at the cost of form.',
                    'Not resting: muscle grows while you rest, not while you train.',
                ],
            },
        ],
        templatesTitle: 'Sample routines',
        templatesIntro: 'Pick your days, goal and level and see what it looks like. If it works for you, create it with one tap and tweak it later.',
    },
}
