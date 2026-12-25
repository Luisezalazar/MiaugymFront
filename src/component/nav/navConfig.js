import { Apple, Calculator, Dumbbell, GraduationCap, Salad, Scale, TrendingUp, UtensilsCrossed } from 'lucide-react'

/*
  Estructura de la navegacion, compartida por la barra de arriba (computadora)
  y la de abajo (celular). Antes eran seis links sueltos en una sola fila;
  ahora son cuatro secciones y nutricion agrupa las suyas.

  `match` decide cuando una seccion esta activa: Rutinas tiene que quedar
  marcada tambien dentro de una rutina o editandola, no solo en /myRoutine.
*/

const empiezaCon = (...prefijos) => (path) =>
    prefijos.some(p => path === p || path.startsWith(`${p}/`))

export const NUTRICION = [
    { key: 'nav.myNutrition', descKey: 'nav.myNutritionDesc', href: '/nutrition', icon: Salad },
    { key: 'nav.meals', descKey: 'nav.mealsDesc', href: '/food', icon: UtensilsCrossed },
    { key: 'nav.calculator', descKey: 'nav.calculatorDesc', href: '/calculator', icon: Calculator },
    { key: 'nav.learnFood', descKey: 'nav.learnFoodDesc', href: '/nutrition/learn', icon: GraduationCap },
    { key: 'nav.calculatorFoods', descKey: 'nav.calculatorFoodsDesc', href: '/calculatorFoods', icon: Apple },
]

export const SECCIONES = [
    {
        id: 'rutinas',
        key: 'nav.routines',
        href: '/myRoutine',
        icon: Dumbbell,
        match: empiezaCon('/myroutine', '/createroutine', '/seeroutine', '/editroutine', '/exercises', '/guide'),
    },
    {
        id: 'progreso',
        key: 'nav.progress',
        href: '/progress',
        icon: TrendingUp,
        match: empiezaCon('/progress'),
    },
    {
        id: 'nutricion',
        key: 'nav.nutrition',
        icon: Salad,
        hijos: NUTRICION,
        // Incluye los planes de comida, a los que se llega desde /food.
        match: empiezaCon('/nutrition', '/calculator', '/calculatorfoods', '/food', '/superavit', '/deficit', '/maintenance'),
    },
    {
        id: 'peso',
        key: 'nav.weight',
        href: '/goal',
        icon: Scale,
        match: empiezaCon('/goal', '/creategoal', '/editgoal'),
    },
]

/*
  Las rutas de App.jsx no son consistentes con las mayusculas (/myRoutine,
  /calculatorFoods), asi que se compara todo en minusculas.
*/
export const seccionActiva = (pathname) => {
    const path = pathname.toLowerCase()
    return SECCIONES.find(s => s.match(path))?.id ?? null
}

export const hijoActivo = (pathname, href) => {
    const path = pathname.toLowerCase()
    // Dentro de una leccion queda marcado Aprender.
    return path === href.toLowerCase() || (href === '/nutrition/learn' && path.startsWith(`${href}/`))
}
