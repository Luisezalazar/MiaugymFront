/*
  De donde sale lo que dicen las guias. FUENTES: [texto en español, texto en
  ingles, direccion]. DE_LECCION: cuales respaldan cada leccion, con la misma
  clave que usa "leidas" (prefijo:id).

  Lo que no figura aca (pesos para volver, orden de una sesion, trucos de
  cocina) es criterio practico, no el resultado de un estudio.
*/

const pubmed = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`
const pmc = (id) => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`

export const FUENTES = {
    // Entrenar
    acsm: ['Colegio Americano de Medicina del Deporte (2026): recomendaciones para entrenar fuerza', 'American College of Sports Medicine (2026): strength training recommendations', pmc(12965823)],
    series: ['Pelland y otros (2024, sin revisión final): cuántas series y cuántos días', 'Pelland et al. (2024, preprint): how many sets and days', 'https://sportrxiv.org/index.php/server/preprint/view/460'],
    fallo: ['Robinson y otros (2024): qué tan cerca del límite terminar', 'Robinson et al. (2024): how close to failure to train', pubmed(38970765)],
    descanso: ['Singer y otros (2024): cuánto descansar entre series', 'Singer et al. (2024): how long to rest between sets', pubmed(39205815)],
    progresion: ['Plotkin y otros (2022): sumar peso o sumar repeticiones', 'Plotkin et al. (2022): adding weight or adding reps', pmc(9528903)],
    liviana: ['Bell y otros (2023): acuerdo de entrenadores sobre la semana liviana', 'Bell et al. (2023): coaches\' consensus on light weeks', pmc(10511399)],
    pausa: ['Coleman y otros (2024): parar una semana entera', 'Coleman et al. (2024): stopping for a full week', pmc(10809978)],
    tiempo: ['Iversen y otros (2021): entrenar con poco tiempo', 'Iversen et al. (2021): training with little time', pmc(8449772)],
    alternar: ['Zhang y otros (2025): alternar ejercicios para ahorrar tiempo', 'Zhang et al. (2025): supersets to save time', pmc(12011898)],
    alternar2: ['Burke y otros (2025): menos tiempo, resultados parecidos', 'Burke et al. (2025): less time, similar results', 'https://rgu-repository.worktribe.com/output/2934908/less-time-same-gains-comparison-of-superset-vs-traditional-set-training-on-muscular-adaptations'],
    recorrido: ['Kassiano y otros (2023): recorrido completo o parcial', 'Kassiano et al. (2023): full or partial range', pubmed(36662126)],
    variar: ['Kassiano y otros (2022): cambiar de ejercicios', 'Kassiano et al. (2022): changing exercises', pubmed(35438660)],
    mantener: ['Spiering y otros (2021): lo mínimo para no perder', 'Spiering et al. (2021): the minimum to keep your gains', pubmed(33629972)],
    volver: ['Halonen y otros (2024): parar 10 semanas y volver', 'Halonen et al. (2024): a 10-week break and coming back', pubmed(39364857)],
    cardio: ['Schumann y otros (2022): cardio y pesas juntos', 'Schumann et al. (2022): cardio and weights together', pubmed(34757594)],
    omsActividad: ['OMS (2020): cuánta actividad física hacer', 'WHO (2020): how much physical activity to do', pmc(7719906)],
    habito: ['Kaushal y Rhodes (2015): cómo se forma el hábito del gimnasio', 'Kaushal and Rhodes (2015): how the gym habit forms', pubmed(25851609)],
    ciclo: ['Colenso-Semple y otros (2023): ciclo menstrual y pesas', 'Colenso-Semple et al. (2023): menstrual cycle and lifting', pmc(10076834)],
    mayores: ['NSCA (2019): fuerza en personas mayores', 'NSCA (2019): strength training for older adults', pubmed(31343601)],
    embarazo: ['ACOG (2020): ejercicio en el embarazo', 'ACOG (2020): exercise during pregnancy', pubmed(32217980)],
    // Comer
    omsDieta: ['OMS (2026): alimentación sana', 'WHO (2026): healthy diet', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'],
    gapa: ['Guías Alimentarias para la Población Argentina', 'Argentine national dietary guidelines (in Spanish)', 'https://www.argentina.gob.ar/node/92458'],
    proteina: ['Morton y otros (2018): cuánta proteína suma músculo', 'Morton et al. (2018): how much protein adds muscle', pmc(5867436)],
    porComida: ['Schoenfeld y Aragon (2018): cuánta proteína por comida', 'Schoenfeld and Aragon (2018): how much protein per meal', pubmed(29497353)],
    proteinaMayores: ['PROT-AGE (2013): proteína después de los 65', 'PROT-AGE (2013): protein after 65', pubmed(23867520)],
    vegano: ['Hevia-Larraín y otros (2021): veganos y no veganos entrenando', 'Hevia-Larraín et al. (2021): vegans and omnivores lifting', pubmed(33599941)],
    b12: ['The Vegan Society: vitamina B12', 'The Vegan Society: vitamin B12', 'https://www.vegansociety.com/b12'],
    deficit: ['Murphy y Koehler (2022): entrenar comiendo de menos', 'Murphy and Koehler (2022): lifting in a deficit', pubmed(34623696)],
    seriesDeficit: ['Roth y otros (2022): cuántas series en un déficit', 'Roth et al. (2022): how many sets in a deficit', pmc(9012799)],
    dormir: ['Nedeltcheva y otros (2010): dormir poco a dieta', 'Nedeltcheva et al. (2010): short sleep on a diet', pmc(2951287)],
    descansoDieta: ['Peos y otros (2021): dieta con y sin descansos', 'Peos et al. (2021): dieting with and without breaks', pubmed(33587549)],
    reds: ['Comité Olímpico Internacional (2023): comer muy poco para lo que entrenás', 'International Olympic Committee (2023): eating too little for your training', pubmed(37752011)],
    recomp: ['Barakat y otros (2020): ganar músculo y bajar grasa a la vez', 'Barakat et al. (2020): building muscle while losing fat', 'https://doi.org/10.1519/SSC.0000000000000584'],
    volumen: ['Helms y otros (2023): volumen chico o grande', 'Helms et al. (2023): small or large surplus', pmc(10620361)],
    salir: ['Da Silva y otros (2025): cómo salir de una dieta', 'Da Silva et al. (2025): how to come out of a diet', pmc(12381988)],
    ultra: ['Hall y otros (2019): ultraprocesados y calorías', 'Hall et al. (2019): ultra-processed food and calories', pubmed(31105044)],
    ultra2: ['University College London (2025): bajar de peso con comida poco procesada', 'University College London (2025): weight loss with minimally processed food', 'https://www.ucl.ac.uk/news/2025/aug/less-processed-diet-may-be-more-beneficial-weight-loss'],
    edulcorantes: ['OMS (2023): edulcorantes y peso', 'WHO (2023): sweeteners and weight', 'https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline'],
    alcohol: ['Parr y otros (2014): alcohol después de entrenar', 'Parr et al. (2014): alcohol after training', pmc(3922864)],
    anotar: ['Storz y otros (2025): cuánto se anota de menos', 'Storz et al. (2025): how much people under-report', pubmed(41127032)],
    metabolismo: ['Martins y otros (2020): metabolismo después de bajar', 'Martins et al. (2020): metabolism after weight loss', pmc(7657334)],
    pesarse: ['Madigan y otros (2015): pesarse seguido', 'Madigan et al. (2015): weighing yourself often', pmc(4546162)],
    creatina: ['Antonio y otros (2021): dudas comunes sobre la creatina', 'Antonio et al. (2021): common questions about creatine', pmc(7871530)],
    cafeina: ['ISSN (2021): cafeína y rendimiento', 'ISSN (2021): caffeine and performance', pmc(7777221)],
    cafeina2: ['EFSA (2015): cuánta cafeína es segura', 'EFSA (2015): how much caffeine is safe', 'https://www.efsa.europa.eu/en/topics/topic/caffeine'],
    arroz: ['Universidad Estatal de Utah: arroz cocido fuera de la heladera', 'Utah State University: cooked rice out of the fridge', 'https://extension.usu.edu/answers/articles/how-long-can-cooked-rice-sit-out'],
}

export const DE_LECCION = {
    'rutina:dias': ['acsm', 'series'],
    'rutina:primeros': ['acsm', 'tiempo'],
    'rutina:armar': ['acsm', 'tiempo'],
    'rutina:series': ['acsm', 'series', 'fallo', 'descanso', 'tiempo'],
    'rutina:tecnica': ['tiempo', 'recorrido'],
    'rutina:primer-mes': ['habito'],
    'rutina:progresar': ['progresion'],
    'rutina:estancado': ['liviana', 'pausa'],
    'rutina:cambiar': ['variar'],
    'rutina:errores': ['descanso', 'variar'],
    'rutina:tiempo': ['tiempo', 'alternar', 'alternar2', 'mantener'],
    'rutina:cardio': ['omsActividad', 'cardio', 'acsm'],
    'rutina:volver': ['volver', 'mantener'],
    'rutina:medida': ['ciclo', 'mayores', 'omsActividad', 'proteinaMayores', 'embarazo'],
    'nutricion:deficit': ['deficit', 'seriesDeficit', 'dormir', 'descansoDieta', 'reds'],
    'nutricion:recomp': ['recomp', 'deficit', 'proteina', 'dormir'],
    'nutricion:surplus': ['volumen', 'proteina', 'acsm'],
    'nutricion:maintenance': ['salir', 'pesarse'],
    'nutricion:macros': ['omsDieta', 'proteina', 'proteinaMayores'],
    'nutricion:proteina': ['proteina', 'porComida', 'vegano', 'b12'],
    'nutricion:plato': ['gapa'],
    'nutricion:semana': ['gapa', 'omsDieta'],
    'nutricion:limitar': ['ultra', 'ultra2', 'omsDieta', 'edulcorantes', 'gapa', 'alcohol'],
    'nutricion:etiquetas': ['omsDieta'],
    'nutricion:entreno': ['porComida', 'cafeina', 'cafeina2', 'gapa'],
    'nutricion:compras': ['arroz'],
    'nutricion:meseta': ['anotar', 'metabolismo', 'pesarse', 'descansoDieta'],
    'nutricion:suplementos': ['creatina', 'cafeina', 'proteina', 'b12'],
}
