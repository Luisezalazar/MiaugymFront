/*
  Zonas de la figura del cuerpo (BodyMap) y los musculos del catalogo que
  agrupa cada una. Separado del componente para que Vite lo recargue en
  caliente y para usarlo desde el selector del catalogo.
*/
export const REGIONES = {
    pecho: { key: 'body.chest', muscles: ['Chest'] },
    hombros: { key: 'body.shoulders', muscles: ['Shoulders'] },
    biceps: { key: 'body.biceps', muscles: ['Biceps'] },
    antebrazos: { key: 'body.forearms', muscles: ['Forearms'] },
    abdomen: { key: 'body.core', muscles: ['Core'] },
    cuadriceps: { key: 'body.quads', muscles: ['Quads', 'Legs'] },
    aductores: { key: 'body.adductors', muscles: ['Adductors', 'Hips'] },
    gemelos: { key: 'body.calves', muscles: ['Calves'] },
    trapecio: { key: 'body.upperBack', muscles: ['Upper Back'] },
    deltoidesPosterior: { key: 'body.rearDelts', muscles: ['Rear Delts'] },
    triceps: { key: 'body.triceps', muscles: ['Triceps'] },
    dorsales: { key: 'body.lats', muscles: ['Lats', 'Back'] },
    lumbares: { key: 'body.lowerBack', muscles: ['Lower Back', 'Posterior Chain'] },
    gluteos: { key: 'body.glutes', muscles: ['Glutes'] },
    isquios: { key: 'body.hamstrings', muscles: ['Hamstrings'] },
}
