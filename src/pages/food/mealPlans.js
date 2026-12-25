/*
  Planes de comidas de ejemplo: una fila por dia, de lunes a domingo.

  p(nombre es, nombre en, alimentos, verdura es, verdura en). Los alimentos son
  'id:cantidad' de alimentos.js (gramos, ml o unidades) y v son gramos de
  verdura. Las cantidades son de base: alimentos.js las ajusta a cada persona.

  Al tocar el menu: hasta 2 huevos por dia, legumbres 2 veces por semana o mas
  y siempre 7 filas (los cambios de cada uno se guardan por posicion).
*/

const p = (es, en, alimentos, verduraEs, verduraEn) => ({
    es, en, verdura: [verduraEs, verduraEn],
    items: alimentos.split(' ').map(x => { const [id, n] = x.split(':'); return { id, n: Number(n) } }),
})

export const PLANES = {
    deficit: {
        img: '/plato-deficit.webp',
        plato: { veg: 50, protein: 30, carbs: 20 },
        // Lo que se muestra mientras la persona no calculo sus numeros.
        ejemplo: { kcal: 1800, proteina: 125 },
        comidas: {
            breakfast: [
                p('Yogur con avena y fruta', 'Yogurt with oats and fruit', 'griego:230 avena:45 banana:0.5'),
                p('Omelette de verduras y pan integral', 'Vegetable omelette and whole-grain bread', 'huevo:2 v:80 queso:20 pan:2 fruta:1', 'espinaca y cebolla', 'spinach and onion'),
                p('Pan con huevo y yogur natural', 'Bread with egg and plain yogurt', 'huevo:1 pan:2 griego:180 fruta:1'),
                p('Tostadas con palta y huevo', 'Toast with avocado and egg', 'huevo:1 cottage:100 palta:0.25 pan:2'),
                p('Avena con yogur y banana', 'Porridge with yogurt and banana', 'avena:45 lecheDes:200 griego:150 banana:0.5'),
                p('Avena con manzana y canela', 'Porridge with apple and cinnamon', 'avena:45 lecheDes:250 griego:120 manzana:1'),
                p('Tostadas con queso cottage y fruta', 'Toast with cottage cheese and fruit', 'pan:2.5 cottage:180 fruta:1 secos:5'),
            ],
            lunch: [
                p('Pollo a la plancha con arroz integral y brócoli', 'Grilled chicken with brown rice and broccoli', 'pollo:160 arrozInt:70 aceite:1 v:200', 'brócoli', 'broccoli'),
                p('Guiso liviano de lentejas y verduras', 'Light lentil and vegetable stew', 'lentejas:300 queso:40 aceite:1 pan:1 v:200', 'zanahoria, calabaza, cebolla y morrón', 'carrot, pumpkin, onion and pepper'),
                p('Bowl de atún, garbanzos y verduras', 'Tuna, chickpea and vegetable bowl', 'atun:1 garbanzos:160 aceite:1 v:200', 'tomate y zanahoria rallada', 'tomato and grated carrot'),
                p('Salteado de pollo y verduras', 'Chicken and vegetable stir-fry', 'pollo:160 arroz:70 aceite:1 v:200', 'morrón, cebolla y zucchini', 'pepper, onion and zucchini'),
                p('Fideos integrales con salsa natural y ricota', 'Whole-grain pasta with tomato sauce and ricotta', 'fideosInt:80 ricota:150 queso:20 v:200', 'salsa de tomate casera', 'homemade tomato sauce'),
                p('Tarta casera de verdura y huevo', 'Homemade vegetable and egg tart', 'harina:60 huevo:2 ricota:120 v:200', 'espinaca o acelga', 'spinach or chard'),
                p('Hamburguesa casera con ensalada fresca', 'Homemade burger with fresh salad', 'carne:160 panHamb:1 aceite:1 v:200', 'lechuga y tomate', 'lettuce and tomato'),
            ],
            snack: [
                p('Yogur con avena y banana', 'Yogurt with oats and banana', 'griego:180 avena:25 banana:0.5'),
                p('Tostadas con hummus y queso', 'Toast with hummus and cheese', 'pan:1.5 hummus:2 queso:40 v:60', 'tomate', 'tomato'),
                p('Licuado de yogur y banana', 'Yogurt and banana smoothie', 'griego:180 lecheDes:150 banana:1'),
                p('Galletitas de avena y huevo', 'Oat and egg cookies', 'huevo:1 avena:30 yogur:170'),
                p('Yogur, fruta y frutos secos', 'Yogurt, fruit and nuts', 'griego:180 fruta:1 secos:10'),
                p('Licuado de yogur y frutos rojos', 'Yogurt and berry smoothie', 'griego:180 lecheDes:150 rojos:100 avena:15'),
                p('Café con leche y tostada con ricota', 'Latte and toast with ricotta', 'lecheDes:200 pan:1 ricota:80'),
            ],
            dinner: [
                p('Omelette completo de verduras', 'Veggie omelette', 'huevo:2 queso:30 pan:2 v:200', 'cebolla, espinaca y tomate', 'onion, spinach and tomato'),
                p('Filet de pescado con puré de calabaza', 'Fish fillet with pumpkin mash', 'pescado:200 calabaza:200 papa:120 aceite:1 v:100', 'ensalada verde', 'green salad'),
                p('Ensalada de pollo', 'Chicken salad', 'pollo:140 palta:0.25 pan:2 v:200', 'lechuga, tomate y zanahoria', 'lettuce, tomato and carrot'),
                p('Salteado de tofu con arroz y verduras', 'Tofu stir-fry with rice and veggies', 'tofu:170 arroz:40 v:200', 'verduras salteadas', 'sautéed vegetables'),
                p('Ensalada de garbanzos, huevo y palta', 'Chickpea, egg and avocado salad', 'huevo:2 garbanzos:100 queso:30 palta:0.25 v:200', 'hojas verdes y tomate', 'greens and tomato'),
                p('Atún con papas y ensalada', 'Tuna with potatoes and salad', 'atun:1 papa:250 aceite:1 v:200', 'tomate y rúcula', 'tomato and arugula'),
                p('Sopa de verduras con huevos duros', 'Vegetable soup with boiled eggs', 'huevo:2 queso:30 pan:2 v:250', 'caldo, zanahoria y calabaza', 'broth, carrot and pumpkin'),
            ],
        },
    },
    surplus: {
        img: '/plato-superavit.webp',
        plato: { veg: 25, protein: 25, carbs: 50 },
        ejemplo: { kcal: 2700, proteina: 130 },
        comidas: {
            breakfast: [
                p('Avena con leche, banana y huevos', 'Oats with milk, banana and eggs', 'avena:70 leche:250 banana:1 huevo:2'),
                p('Tostadas con palta, huevos y fruta', 'Avocado toast with eggs and fruit', 'pan:3 palta:0.5 huevo:2 naranja:1 leche:200'),
                p('Panqueques de avena con mantequilla de maní', 'Oat pancakes with peanut butter', 'avena:60 huevo:2 banana:1 mani:1 leche:200'),
                p('Bowl de avena con miel y yogur', 'Oat bowl with honey and yogurt', 'avena:70 griego:200 miel:1 banana:1 secos:15'),
                p('Huevos revueltos con pan y banana', 'Scrambled eggs with bread and banana', 'huevo:2 pan:3 banana:1 leche:250'),
                p('Avena cocida con fruta', 'Cooked oats with fruit', 'avena:70 leche:300 griego:120 manzana:1 secos:10'),
                p('Tostadas francesas con mantequilla de maní', 'French toast with peanut butter', 'pan:3 huevo:2 mani:1 leche:250'),
            ],
            lunch: [
                p('Pollo a la plancha con arroz y aceite de oliva', 'Grilled chicken with rice and olive oil', 'pollo:160 arroz:140 aceite:1.5 v:120', 'verduras a gusto', 'vegetables of your choice'),
                p('Fideos integrales con pavo y tomate', 'Whole-grain pasta with turkey and tomato', 'pavo:140 fideosInt:150 aceite:1.5 v:150', 'salsa de tomate', 'tomato sauce'),
                p('Carne con batata y ensalada', 'Beef with sweet potato and salad', 'carne:170 batata:400 aceite:1.5 pan:2 v:120', 'lechuga y tomate', 'lettuce and tomato'),
                p('Bowl de arroz con pollo y palta', 'Rice bowl with chicken and avocado', 'pollo:160 arroz:130 palta:0.75 v:100', 'tomate y zanahoria', 'tomato and carrot'),
                p('Salmón con quinoa y verduras', 'Salmon with quinoa and veggies', 'salmon:140 quinoa:100 aceite:1 palta:0.25 fruta:1 v:150', 'brócoli', 'broccoli'),
                p('Hamburguesa casera con papas al horno', 'Homemade burger with roast potatoes', 'carne:160 panHamb:1 papa:350 aceite:1.5 v:100', 'ensalada', 'salad'),
                p('Pollo con puré de papas', 'Chicken with mashed potatoes', 'pollo:170 papa:500 aceite:2 pan:2 v:100', 'ensalada', 'salad'),
            ],
            snack: [
                p('Yogur con avena y frutos secos', 'Yogurt with oats and nuts', 'yogur:220 avena:40 secos:20'),
                p('Licuado de leche, banana y avena', 'Milk, banana and oat smoothie', 'leche:300 griego:80 banana:1 avena:25'),
                p('Tostadas con mantequilla de maní y fruta', 'Toast with peanut butter and fruit', 'pan:2 mani:1 manzana:1 leche:200'),
                p('Yogur con granola', 'Yogurt with granola', 'griego:170 granola:45 banana:0.5'),
                p('Banana, almendras y yogur', 'Banana, almonds and yogurt', 'banana:1 secos:25 yogur:220'),
                p('Queso cottage con fruta y tostadas', 'Cottage cheese with fruit and toast', 'cottage:110 fruta:1 pan:2 miel:1 secos:10'),
                p('Sándwich de queso y vaso de leche', 'Cheese sandwich and a glass of milk', 'pan:2 queso:30 leche:250'),
            ],
            dinner: [
                p('Guiso de lentejas con arroz', 'Lentil stew with rice', 'lentejas:250 arroz:70 aceite:1 queso:25 v:120', 'zanahoria, cebolla y morrón', 'carrot, onion and pepper'),
                p('Ensalada de atún y porotos con pan', 'Tuna and bean salad with bread', 'atun:0.5 porotos:180 pan:3 aceite:1 v:120', 'tomate y cebolla', 'tomato and onion'),
                p('Suprema de pollo al horno con puré', 'Oven-baked breaded chicken with mash', 'pollo:110 pan:1 papa:350 aceite:1.5 v:100', 'ensalada', 'salad'),
                p('Pollo con batata', 'Chicken with sweet potato', 'pollo:120 batata:400 aceite:1.5 v:100', 'brócoli', 'broccoli'),
                p('Wraps de pollo y porotos', 'Chicken and bean wraps', 'tortilla:2 pollo:90 porotos:100 palta:0.5 v:80', 'tomate y lechuga', 'tomato and lettuce'),
                p('Pizza casera de pollo', 'Homemade chicken pizza', 'harina:110 pollo:70 queso:40 aceite:0.5 v:100', 'salsa de tomate y rúcula', 'tomato sauce and arugula'),
                p('Arroz con atún y verduras', 'Rice with tuna and veggies', 'atun:1 arroz:100 aceite:1 v:120', 'verduras variadas', 'mixed vegetables'),
            ],
        },
    },
    recomp: {
        img: '/plato-mantenimiento.webp',
        plato: { veg: 45, protein: 30, carbs: 25 },
        ejemplo: { kcal: 2100, proteina: 135 },
        comidas: {
            breakfast: [
                p('Omelette de queso y fruta', 'Omelette with cheese and fruit', 'huevo:2 queso:30 pan:2 manzana:1'),
                p('Bowl de yogur griego', 'Greek yogurt bowl', 'griego:300 avena:50 rojos:100 secos:10'),
                p('Tostadas con queso cottage y huevo', 'Toast with cottage cheese and egg', 'pan:3 cottage:140 huevo:1 fruta:1'),
                p('Avena con yogur y banana', 'Porridge with yogurt and banana', 'avena:50 lecheDes:250 griego:180 banana:0.5'),
                p('Huevos revueltos con tomate y pan', 'Scrambled eggs with tomato and bread', 'huevo:2 queso:30 pan:3 v:80', 'tomate', 'tomato'),
                p('Panqueques de avena y huevo', 'Oat and egg pancakes', 'huevo:2 avena:45 banana:0.5 griego:100'),
                p('Tostado de pavo y queso', 'Turkey and cheese toastie', 'pan:3 pavo:70 queso:40 naranja:1'),
            ],
            lunch: [
                p('Pollo con arroz y ensalada grande', 'Chicken with rice and big salad', 'pollo:170 arroz:90 aceite:1 v:200', 'ensalada mixta abundante', 'large mixed salad'),
                p('Guiso de lentejas y verduras', 'Lentil and vegetable stew', 'lentejas:320 queso:50 aceite:1 pan:1.5 v:200', 'zanahoria, morrón y calabaza', 'carrot, pepper and pumpkin'),
                p('Carne magra con batata', 'Lean beef with sweet potato', 'carne:180 batata:280 aceite:1 v:200', 'ensalada verde', 'green salad'),
                p('Ensalada de atún, garbanzos y tomate', 'Tuna, chickpea and tomato salad', 'atun:1 garbanzos:200 aceite:1 v:200', 'tomate y cebolla', 'tomato and onion'),
                p('Fideos con pollo y verduras', 'Pasta with chicken and vegetables', 'pollo:150 fideos:90 aceite:1 v:200', 'zucchini, zanahoria y morrón', 'zucchini, carrot and pepper'),
                p('Pescado al horno con papas', 'Baked fish with potatoes', 'pescado:220 papa:350 aceite:1.5 v:200', 'brócoli', 'broccoli'),
                p('Hamburguesa casera al plato', 'Homemade burger plate', 'carne:180 panHamb:1 queso:20 aceite:1 v:200', 'ensalada', 'salad'),
            ],
            snack: [
                p('Yogur con frutos secos', 'Yogurt with nuts', 'yogur:280 secos:15 fruta:0.5'),
                p('Licuado de leche y banana', 'Milk and banana smoothie', 'lecheDes:250 griego:120 banana:1'),
                p('Queso cottage y fruta', 'Cottage cheese and fruit', 'cottage:150 fruta:1 pan:1'),
                p('Tostadas con atún', 'Tuna toast', 'pan:2 atun:0.5 palta:0.25 v:60', 'tomate', 'tomato'),
                p('Yogur griego y fruta', 'Greek yogurt and fruit', 'griego:200 fruta:1 avena:20'),
                p('Tostadas con ricota', 'Toast with ricotta', 'pan:2 ricota:130 miel:0.5'),
                p('Hummus con zanahoria y yogur', 'Hummus with carrot and yogurt', 'hummus:3 v:100 griego:170', 'bastones de zanahoria', 'carrot sticks'),
            ],
            dinner: [
                p('Hamburguesas de lentejas con ensalada', 'Lentil burgers with salad', 'lentejas:220 avena:30 queso:40 aceite:0.5 v:200', 'ensalada abundante', 'large salad'),
                p('Pescado con puré de calabaza', 'Fish with pumpkin mash', 'pescado:200 calabaza:250 papa:150 aceite:1 v:150', 'ensalada', 'salad'),
                p('Wraps de pollo', 'Chicken wraps', 'tortilla:2 pollo:130 yogur:50 v:150', 'lechuga y tomate', 'lettuce and tomato'),
                p('Salteado de carne y verduras', 'Beef and vegetable stir-fry', 'carne:130 arroz:60 aceite:0.5 v:200', 'cebolla y morrón', 'onion and pepper'),
                p('Tarta de verdura y ricota', 'Vegetable and ricotta tart', 'harina:70 ricota:180 queso:25 v:200', 'acelga y cebolla', 'chard and onion'),
                p('Pizza casera de pollo', 'Homemade chicken pizza', 'harina:75 pollo:90 queso:35 v:150', 'tomate y rúcula', 'tomato and arugula'),
                p('Sopa de pollo y verduras', 'Chicken and vegetable soup', 'pollo:140 papa:250 pan:2 v:200', 'calabaza y zanahoria', 'pumpkin and carrot'),
            ],
        },
    },
    maintenance: {
        img: '/plato-mantenimiento.webp',
        plato: { veg: 50, protein: 25, carbs: 25 },
        ejemplo: { kcal: 2200, proteina: 115 },
        comidas: {
            breakfast: [
                p('Omelette con avena y fruta', 'Omelette with oats and fruit', 'huevo:2 avena:45 banana:1 lecheDes:150'),
                p('Pan integral con palta y yogur', 'Whole-grain bread with avocado and yogurt', 'pan:3 palta:0.5 griego:200'),
                p('Huevos revueltos con avena y fruta', 'Scrambled eggs with oats and fruit', 'huevo:2 avena:45 lecheDes:200 manzana:1'),
                p('Tostadas con mantequilla de maní y banana', 'Toast with peanut butter and banana', 'pan:2.5 mani:1 banana:0.5 griego:170'),
                p('Avena con yogur y banana', 'Porridge with yogurt and banana', 'avena:50 leche:250 griego:120 banana:0.5'),
                p('Sándwich de queso y tomate', 'Cheese and tomato sandwich', 'pan:3 queso:60 fruta:1 v:60', 'tomate', 'tomato'),
                p('Yogur con fruta y granola', 'Yogurt with fruit and granola', 'griego:270 granola:50 fruta:1'),
            ],
            lunch: [
                p('Pollo a la plancha con arroz y verduras', 'Grilled chicken with rice and vegetables', 'pollo:150 arroz:100 aceite:1.5 v:200', 'zanahoria y brócoli', 'carrot and broccoli'),
                p('Fideos integrales con atún y verduras', 'Whole-grain pasta with tuna and vegetables', 'atun:1 fideosInt:110 aceite:1.5 v:200', 'tomate y cebolla', 'tomato and onion'),
                p('Salteado de pollo con papas', 'Chicken stir-fry with potatoes', 'pollo:150 papa:400 aceite:1.5 v:200', 'cebolla y morrón', 'onion and pepper'),
                p('Hamburguesa casera con ensalada', 'Homemade burger with salad', 'carne:150 panHamb:1 papa:200 aceite:1 v:200', 'lechuga y tomate', 'lettuce and tomato'),
                p('Bowl de arroz con garbanzos y palta', 'Rice bowl with chickpeas and avocado', 'garbanzos:170 arroz:60 palta:0.25 queso:50 v:150', 'tomate y hojas verdes', 'tomato and greens'),
                p('Tarta de verdura y huevo', 'Vegetable and egg tart', 'huevo:2 harina:90 ricota:100 aceite:0.5 v:200', 'espinaca o acelga', 'spinach or chard'),
                p('Pescado a la plancha con puré', 'Grilled fish with mash', 'pescado:180 papa:450 aceite:2 v:150', 'ensalada', 'salad'),
            ],
            snack: [
                p('Yogur con avena y manzana', 'Yogurt with oats and apple', 'yogur:220 avena:30 manzana:1'),
                p('Tostadas con ricota y tomate', 'Toast with ricotta and tomato', 'pan:2 ricota:100 aceite:0.5 v:60', 'rodajas de tomate', 'tomato slices'),
                p('Licuado de leche y banana', 'Milk and banana smoothie', 'leche:250 griego:80 banana:1'),
                p('Panqueques de avena y banana', 'Oat and banana pancakes', 'huevo:1 avena:35 banana:0.5 yogur:120'),
                p('Café con leche y tostadas', 'Latte and toast', 'leche:200 pan:2 mani:1'),
                p('Bowl de yogur, fruta y frutos secos', 'Yogurt, fruit and nut bowl', 'yogur:200 fruta:1 secos:20'),
                p('Yogur con granola', 'Yogurt with granola', 'yogur:250 granola:35'),
            ],
            dinner: [
                p('Guiso de lentejas y verduras', 'Lentil and vegetable stew', 'lentejas:250 queso:25 pan:2 aceite:0.5 v:200', 'zanahoria, calabaza y cebolla', 'carrot, pumpkin and onion'),
                p('Ensalada de atún con huevo duro', 'Tuna salad with boiled egg', 'atun:0.5 huevo:1 papa:250 aceite:1 v:150', 'lechuga y tomate', 'lettuce and tomato'),
                p('Pescado a la plancha con arroz', 'Grilled fish with rice', 'pescado:150 arroz:70 aceite:1 v:200', 'verduras y limón', 'vegetables and lemon'),
                p('Pollo con puré de calabaza', 'Chicken with pumpkin mash', 'pollo:120 calabaza:300 papa:200 aceite:1 v:100', 'ensalada', 'salad'),
                p('Tostadas con huevo y palta', 'Eggs with toast and avocado', 'huevo:2 pan:2 palta:0.5 v:150', 'tomate y rúcula', 'tomato and arugula'),
                p('Pollo con verduras al horno', 'Chicken with roast vegetables', 'pollo:120 papa:250 aceite:1 v:250', 'calabaza, zanahoria y cebolla', 'pumpkin, carrot and onion'),
                p('Sopa de verduras con huevo duro', 'Vegetable soup with boiled egg', 'huevo:2 pan:2.5 queso:20 aceite:0.5 v:250', 'zanahoria y calabaza', 'carrot and pumpkin'),
            ],
        },
    },
}

export const COMIDAS = ['breakfast', 'lunch', 'snack', 'dinner']
