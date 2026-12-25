/*
  Planes de comidas de ejemplo, en los dos idiomas.

  Antes cada pagina tenia sus tablas escritas a mano en ingles (y con "½"
  roto en "�"). Ahora son datos: una fila por dia, de lunes a domingo, con
  [plato, ingredientes] en cada idioma. Los dibuja MealPlan.jsx.
*/

const fila = (en, es) => ({ en, es })

export const PLANES = {
    deficit: {
        img: '/plato-deficit.webp',
        plato: { veg: 50, protein: 30, carbs: 20 },
        comidas: {
            breakfast: [
                fila(['Yogurt with oats and fruit', '200 g low-fat yogurt, 30 g oats and ½ banana'], ['Yogur con avena y fruta', '200 g de yogur descremado, 30 g de avena y ½ banana']),
                fila(['Vegetable omelette and whole-grain bread', '2 eggs, spinach, onion, 1 slice whole-grain bread'], ['Omelette de verduras y pan integral', '2 huevos, espinaca, cebolla, 1 pan integral']),
                fila(['Bread with egg and plain yogurt', '1 egg, 1 slice whole-grain bread and 1 skim yogurt'], ['Pan con huevo y yogur natural', '1 huevo, 1 pan integral y 1 yogur descremado']),
                fila(['Toast with avocado and egg', '1 whole egg, ½ avocado and 2 whole-grain toasts'], ['Tostadas con palta y huevo', '1 huevo, ½ palta y 2 tostadas integrales']),
                fila(['Protein porridge', '30 g oats, 200 ml skim milk, ½ scoop protein or 1 yogurt'], ['Avena proteica', '30 g de avena, 200 ml de leche descremada, ½ medida de proteína o 1 yogur']),
                fila(['Porridge with apple and cinnamon', '30 g oats, 200 ml skim milk, 1 apple'], ['Avena con manzana y canela', '30 g de avena, 200 ml de leche descremada, 1 manzana']),
                fila(['Toast with cottage cheese and fruit', '1 whole-grain toast, 100 g cottage cheese, 1 fruit'], ['Tostada con queso cottage y fruta', '1 tostada integral, 100 g de queso cottage, 1 fruta']),
            ],
            lunch: [
                fila(['Grilled chicken with brown rice and broccoli', '120 g chicken breast, 60 g cooked brown rice, steamed broccoli'], ['Pollo a la plancha con arroz integral y brócoli', '120 g de pechuga, 60 g de arroz integral cocido, brócoli al vapor']),
                fila(['Light lentil and vegetable stew', '200 g cooked lentils, carrot, pumpkin, onion, pepper'], ['Guiso liviano de lentejas y verduras', '200 g de lentejas cocidas, zanahoria, calabaza, cebolla, morrón']),
                fila(['Tuna, chickpea and vegetable bowl', '1 can tuna in water, 100 g cooked chickpeas, tomato, grated carrot'], ['Bowl de atún, garbanzos y verduras', '1 lata de atún al natural, 100 g de garbanzos cocidos, tomate, zanahoria rallada']),
                fila(['Chicken and veggie stir-fry', '120 g chicken, bell pepper, onion, zucchini, 1 tbsp olive oil'], ['Salteado de pollo y verduras', '120 g de pollo, morrón, cebolla, zucchini, 1 cda de aceite de oliva']),
                fila(['Whole-grain pasta with tomato sauce and ricotta', '70 g whole-grain pasta, homemade tomato sauce, 80 g light ricotta'], ['Fideos integrales con salsa natural y ricota', '70 g de fideos integrales, salsa de tomate casera, 80 g de ricota light']),
                fila(['Homemade veggie and egg tart', 'Whole-wheat crust, 2 eggs, spinach or chard, light ricotta'], ['Tarta casera de verdura y huevo', 'Masa integral, 2 huevos, espinaca o acelga, ricota light']),
                fila(['Homemade burger + fresh salad', '120 g lean beef, 1 whole-grain bun, lettuce, tomato'], ['Hamburguesa casera + ensalada fresca', '120 g de carne magra, 1 pan integral, lechuga, tomate']),
            ],
            snack: [
                fila(['Yogurt with oats and banana', '1 low-fat yogurt, 25 g oats, ½ banana'], ['Yogur con avena y banana', '1 yogur descremado, 25 g de avena, ½ banana']),
                fila(['Toast with hummus and tomato', '1 whole-grain toast, 2 tbsp hummus, tomato'], ['Tostada con hummus y tomate', '1 tostada integral, 2 cdas de hummus, tomate']),
                fila(['Protein smoothie', '1 banana, 1 low-fat yogurt, ½ scoop protein (optional)'], ['Licuado proteico', '1 banana, 1 yogur descremado, ½ medida de proteína (opcional)']),
                fila(['Oat and egg cookies', '1 egg, 40 g oats, stevia or honey'], ['Galletitas de avena y huevo', '1 huevo, 40 g de avena, stevia o miel']),
                fila(['Fruit and nuts', '1 fruit, 15 g unsalted nuts'], ['Fruta y frutos secos', '1 fruta, 15 g de frutos secos sin sal']),
                fila(['Berry yogurt smoothie', 'Low-fat yogurt, frozen mixed berries'], ['Licuado de yogur y frutos rojos', 'Yogur descremado, frutos rojos congelados']),
                fila(['Coffee with milk + toast with ricotta', '200 ml skim milk, 1 toast, 2 tbsp light ricotta'], ['Café con leche + tostada con ricota', '200 ml de leche descremada, 1 tostada, 2 cdas de ricota light']),
            ],
            dinner: [
                fila(['Veggie omelette', '2 eggs, onion, spinach, tomato, 30 g light cheese'], ['Omelette completo de verduras', '2 huevos, cebolla, espinaca, tomate, 30 g de queso magro']),
                fila(['Fish fillet + pumpkin mash', '150 g hake or white fish, 150 g pumpkin'], ['Filet de pescado + puré de calabaza', '150 g de merluza u otro pescado blanco, 150 g de calabaza']),
                fila(['Chicken salad', '130 g chicken, lettuce, tomato, carrot, ¼ avocado'], ['Ensalada de pollo', '130 g de pollo, lechuga, tomate, zanahoria, ¼ de palta']),
                fila(['Tofu or chicken stir-fry with rice and veggies', '150 g firm tofu or 120 g chicken, ½ cup rice, sautéed vegetables'], ['Salteado de tofu o pollo con arroz y verduras', '150 g de tofu firme o 120 g de pollo, ½ taza de arroz, verduras salteadas']),
                fila(['Avocado toast with fried egg', '2 whole-grain toasts, 1 egg, ½ avocado'], ['Tostadas con palta y huevo a la plancha', '2 tostadas integrales, 1 huevo, ½ palta']),
                fila(['Tuna tart + side salad', 'Slice of tart (egg + tuna + veggies), tomato, arugula'], ['Tarta de atún + ensalada', 'Porción de tarta (huevo + atún + verduras), tomate, rúcula']),
                fila(['Vegetable soup + boiled eggs', 'Veggie broth, carrot, pumpkin, 2 boiled eggs'], ['Sopa de verduras + huevos duros', 'Caldo de verduras, zanahoria, calabaza, 2 huevos duros']),
            ],
        },
    },

    surplus: {
        img: '/plato-superavit.webp',
        plato: { veg: 25, protein: 25, carbs: 50 },
        comidas: {
            breakfast: [
                fila(['Oats with milk, banana and eggs', '80 g oats, 300 ml milk, 1 banana, 2 eggs'], ['Avena con leche, banana y huevos', '80 g de avena, 300 ml de leche, 1 banana, 2 huevos']),
                fila(['Avocado toast with eggs and fruit', '2 toasts, ½ avocado, 2 eggs, 1 orange'], ['Tostadas con palta, huevos y fruta', '2 tostadas, ½ palta, 2 huevos, 1 naranja']),
                fila(['Pancakes with peanut butter and milk', '2 pancakes (oats + egg + banana), 1 tbsp peanut butter, 1 glass milk'], ['Panqueques con mantequilla de maní y leche', '2 panqueques (avena + huevo + banana), 1 cda de mantequilla de maní, 1 vaso de leche']),
                fila(['Oat bowl with honey and yogurt', '70 g oats, 1 tbsp honey, 1 yogurt, mixed fruit'], ['Bowl de avena con miel y yogur', '70 g de avena, 1 cda de miel, 1 yogur, frutas variadas']),
                fila(['Scrambled eggs with bread and banana', '2 eggs, 2 slices bread, 40 g cheese, 1 banana'], ['Huevos revueltos con pan y banana', '2 huevos, 2 rodajas de pan, 40 g de queso, 1 banana']),
                fila(['Oat porridge with fruit', '60 g oats, 250 ml milk, apple, cinnamon'], ['Avena cocida con fruta', '60 g de avena, 250 ml de leche, manzana, canela']),
                fila(['French toast with peanut butter', '2 toasts, 2 eggs, 1 tbsp peanut butter'], ['Tostadas francesas con mantequilla de maní', '2 tostadas, 2 huevos, 1 cda de mantequilla de maní']),
            ],
            lunch: [
                fila(['Grilled chicken with rice and olive oil', '150 g chicken, 100 g rice, 1 tbsp olive oil, veggies'], ['Pollo a la plancha con arroz y aceite de oliva', '150 g de pollo, 100 g de arroz, 1 cda de aceite de oliva, verduras']),
                fila(['Whole-grain pasta with turkey and tomato', '100 g pasta, 120 g turkey, tomato sauce, olive oil'], ['Fideos integrales con pavo y tomate', '100 g de fideos, 120 g de pavo, salsa de tomate, aceite de oliva']),
                fila(['Beef with sweet potato and salad', '150 g beef, 150 g sweet potato, lettuce, tomato'], ['Carne con batata y ensalada', '150 g de carne, 150 g de batata, lechuga, tomate']),
                fila(['Chicken rice bowl with avocado', '120 g chicken, 100 g rice, ½ avocado'], ['Bowl de arroz con pollo y palta', '120 g de pollo, 100 g de arroz, ½ palta']),
                fila(['Salmon with quinoa and vegetables', '150 g salmon, 80 g quinoa, broccoli'], ['Salmón con quinoa y verduras', '150 g de salmón, 80 g de quinoa, brócoli']),
                fila(['Homemade burger with rice', '150 g beef, ½ cup rice, salad'], ['Hamburguesa casera con arroz', '150 g de carne, ½ taza de arroz, ensalada']),
                fila(['Chicken with mashed potatoes', '150 g chicken, 150 g potatoes, olive oil'], ['Pollo con puré de papas', '150 g de pollo, 150 g de papa, aceite de oliva']),
            ],
            snack: [
                fila(['Yogurt with oats and nuts', '1 yogurt, 30 g oats, 15 g nuts'], ['Yogur con avena y frutos secos', '1 yogur, 30 g de avena, 15 g de frutos secos']),
                fila(['Protein shake', 'Milk, banana, 1 scoop protein, 20 g oats'], ['Licuado proteico', 'Leche, banana, 1 medida de proteína, 20 g de avena']),
                fila(['Toast with peanut butter and fruit', '2 toasts, 1 tbsp peanut butter, apple'], ['Tostadas con mantequilla de maní y fruta', '2 tostadas, 1 cda de mantequilla de maní, manzana']),
                fila(['Yogurt with granola', '150 g yogurt, 25 g granola'], ['Yogur con granola', '150 g de yogur, 25 g de granola']),
                fila(['Banana and almonds', '1 banana, 15 g almonds'], ['Banana y almendras', '1 banana, 15 g de almendras']),
                fila(['Cottage cheese with fruit', '100 g cottage cheese, pineapple or apple'], ['Queso cottage con fruta', '100 g de queso cottage, ananá o manzana']),
                fila(['Protein bar and milk', '1 protein bar, 1 glass milk'], ['Barrita proteica y leche', '1 barrita proteica, 1 vaso de leche']),
            ],
            dinner: [
                fila(['Lentil stew with rice', '250 g cooked lentils, ½ cup rice, vegetables, 1 tbsp olive oil'], ['Guiso de lentejas con arroz', '250 g de lentejas cocidas, ½ taza de arroz, verduras, 1 cda de aceite de oliva']),
                fila(['Tuna and bean salad with bread', '1 can tuna, 120 g cooked beans, tomato, 2 slices bread'], ['Ensalada de atún y porotos con pan', '1 lata de atún, 120 g de porotos cocidos, tomate, 2 rodajas de pan']),
                fila(['Oven-baked breaded chicken with mash', '150 g chicken, 200 g potatoes, olive oil, salad'], ['Suprema de pollo al horno con puré', '150 g de pollo, 200 g de papa, aceite de oliva, ensalada']),
                fila(['Chicken with sweet potato', '120 g chicken, 150 g sweet potato'], ['Pollo con batata', '120 g de pollo, 150 g de batata']),
                fila(['Chicken and bean wraps', '2 tortillas, 120 g chicken, 80 g cooked beans, ½ avocado'], ['Wraps de pollo y porotos', '2 tortillas, 120 g de pollo, 80 g de porotos cocidos, ½ palta']),
                fila(['Vegetable tart with chicken', 'Egg + veggie tart, 100 g chicken'], ['Tarta de verdura con pollo', 'Tarta de huevo y verdura, 100 g de pollo']),
                fila(['Rice with tuna and vegetables', '½ cup rice, 1 can tuna, mixed vegetables'], ['Arroz con atún y verduras', '½ taza de arroz, 1 lata de atún, verduras variadas']),
            ],
        },
    },

    recomp: {
        img: '/plato-mantenimiento.webp',
        plato: { veg: 45, protein: 30, carbs: 25 },
        comidas: {
            breakfast: [
                fila(['Omelette with cheese and fruit', '2 eggs, 40 g light cheese, 1 apple'], ['Omelette de queso y fruta', '2 huevos, 40 g de queso magro, 1 manzana']),
                fila(['Greek yogurt bowl', '200 g Greek yogurt, 30 g oats, berries'], ['Bowl de yogur griego', '200 g de yogur griego, 30 g de avena, frutos rojos']),
                fila(['Toast with cottage cheese and egg', '2 whole-grain toasts, 80 g cottage cheese, 1 egg'], ['Tostadas con queso cottage y huevo', '2 tostadas integrales, 80 g de queso cottage, 1 huevo']),
                fila(['Protein porridge', '40 g oats, 200 ml skim milk, 1 scoop protein or 2 egg whites, ½ banana'], ['Avena proteica', '40 g de avena, 200 ml de leche descremada, 1 medida de proteína o 2 claras, ½ banana']),
                fila(['Scrambled eggs with tomato and bread', '2 eggs, tomato, 30 g light cheese, 1 slice whole-grain bread'], ['Huevos revueltos con tomate y pan', '2 huevos, tomate, 30 g de queso magro, 1 rodaja de pan integral']),
                fila(['Oat and egg pancakes', '2 eggs, 40 g oats, ½ banana, yogurt on top'], ['Panqueques de avena y huevo', '2 huevos, 40 g de avena, ½ banana, yogur por encima']),
                fila(['Turkey and cheese toast', '2 toasts, 60 g turkey, light cheese, 1 orange'], ['Tostado de pavo y queso', '2 tostadas, 60 g de pavo, queso magro, 1 naranja']),
            ],
            lunch: [
                fila(['Chicken with rice and big salad', '150 g chicken, 70 g rice, large mixed salad'], ['Pollo con arroz y ensalada grande', '150 g de pollo, 70 g de arroz, ensalada mixta abundante']),
                fila(['Lentil and vegetable stew', '80 g dry lentils, carrot, pepper, pumpkin, 1 egg'], ['Guiso de lentejas y verduras', '80 g de lentejas secas, zanahoria, morrón, calabaza, 1 huevo']),
                fila(['Lean beef with sweet potato', '150 g lean beef, 150 g sweet potato, green salad'], ['Carne magra con batata', '150 g de carne magra, 150 g de batata, ensalada verde']),
                fila(['Tuna, chickpea and tomato salad', '1 can tuna, 120 g cooked chickpeas, tomato, onion, olive oil'], ['Ensalada de atún, garbanzos y tomate', '1 lata de atún, 120 g de garbanzos cocidos, tomate, cebolla, aceite de oliva']),
                fila(['Chicken and vegetable stir-fry with noodles', '150 g chicken, 60 g noodles, zucchini, carrot, pepper'], ['Salteado de pollo y verduras con fideos', '150 g de pollo, 60 g de fideos, zucchini, zanahoria, morrón']),
                fila(['Baked fish with potatoes', '180 g fish, 200 g potato, broccoli'], ['Pescado al horno con papas', '180 g de pescado, 200 g de papa, brócoli']),
                fila(['Homemade burger on a plate', '150 g lean beef, 1 bun, egg, salad'], ['Hamburguesa casera al plato', '150 g de carne magra, 1 pan, huevo, ensalada']),
            ],
            snack: [
                fila(['Yogurt with nuts', '1 yogurt, 15 g nuts'], ['Yogur con frutos secos', '1 yogur, 15 g de frutos secos']),
                fila(['Milk and banana smoothie', '300 ml skim milk, 1 banana, 1 scoop protein (optional)'], ['Licuado de leche y banana', '300 ml de leche descremada, 1 banana, 1 medida de proteína (opcional)']),
                fila(['Cottage cheese and fruit', '120 g cottage cheese, 1 peach or apple'], ['Queso cottage y fruta', '120 g de queso cottage, 1 durazno o manzana']),
                fila(['Toast with tuna', '1 toast, ½ can tuna, tomato'], ['Tostada con atún', '1 tostada, ½ lata de atún, tomate']),
                fila(['Greek yogurt and fruit', '200 g Greek yogurt, 1 fruit'], ['Yogur griego y fruta', '200 g de yogur griego, 1 fruta']),
                fila(['Ricotta toast', '2 toasts, 80 g light ricotta, cinnamon'], ['Tostadas con ricota', '2 tostadas, 80 g de ricota magra, canela']),
                fila(['Hummus with carrots', '3 tbsp hummus, carrot sticks, 1 yogurt'], ['Hummus con zanahoria', '3 cdas de hummus, bastones de zanahoria, 1 yogur']),
            ],
            dinner: [
                fila(['Lentil burgers with salad', '2 homemade lentil and oat burgers, 40 g light cheese, large salad'], ['Hamburguesas de lentejas con ensalada', '2 hamburguesas caseras de lentejas y avena, 40 g de queso magro, ensalada abundante']),
                fila(['Fish with pumpkin mash', '180 g fish, 200 g pumpkin, salad'], ['Pescado con puré de calabaza', '180 g de pescado, 200 g de calabaza, ensalada']),
                fila(['Chicken wraps', '2 tortillas, 130 g chicken, lettuce, tomato, yogurt sauce'], ['Wraps de pollo', '2 tortillas, 130 g de pollo, lechuga, tomate, salsa de yogur']),
                fila(['Lean beef and vegetable stir-fry', '130 g lean beef, onion, pepper, ½ cup rice'], ['Salteado de carne y verduras', '130 g de carne magra, cebolla, morrón, ½ taza de arroz']),
                fila(['Vegetable and ricotta tart', '1 slice of tart, 80 g light ricotta, salad'], ['Tarta de verdura y ricota', '1 porción de tarta, 80 g de ricota magra, ensalada']),
                fila(['Homemade chicken pizza', 'Thin whole-grain base, 100 g chicken, cheese, tomato, arugula'], ['Pizza casera de pollo', 'Masa integral fina, 100 g de pollo, queso, tomate, rúcula']),
                fila(['Soup with chicken and vegetables', '130 g chicken, pumpkin, carrot, potato'], ['Sopa de pollo y verduras', '130 g de pollo, calabaza, zanahoria, papa']),
            ],
        },
    },

    maintenance: {
        img: '/plato-mantenimiento.webp',
        plato: { veg: 50, protein: 25, carbs: 25 },
        comidas: {
            breakfast: [
                fila(['Omelette with oats and fruit', '2 eggs, 30 g oats, 1 banana'], ['Omelette con avena y fruta', '2 huevos, 30 g de avena, 1 banana']),
                fila(['Whole-grain bread with avocado and yogurt', '2 slices whole-grain bread, ½ avocado, 1 low-fat yogurt'], ['Pan integral con palta y yogur', '2 rodajas de pan integral, ½ palta, 1 yogur descremado']),
                fila(['Scrambled eggs + fruit + oats', '2 eggs, 30 g oats, 1 apple'], ['Huevos revueltos + fruta + avena', '2 huevos, 30 g de avena, 1 manzana']),
                fila(['Whole-grain toast with peanut butter and banana', '2 slices toast, 1 tbsp peanut butter, ½ banana'], ['Tostadas integrales con mantequilla de maní y banana', '2 tostadas, 1 cda de mantequilla de maní, ½ banana']),
                fila(['Protein porridge', '40 g oats, 250 ml milk, ½ scoop protein or 1 yogurt'], ['Avena proteica', '40 g de avena, 250 ml de leche, ½ medida de proteína o 1 yogur']),
                fila(['Cheese and tomato sandwich', '2 slices whole-grain bread, 50 g light cheese, tomato slices'], ['Sándwich de queso y tomate', '2 rodajas de pan integral, 50 g de queso magro, rodajas de tomate']),
                fila(['Yogurt with fruit and granola', '150 g yogurt, mixed fruit, 25 g granola'], ['Yogur con frutas y granola', '150 g de yogur, frutas variadas, 25 g de granola']),
            ],
            lunch: [
                fila(['Grilled chicken with rice and vegetables', '150 g chicken, 80 g rice, carrots, broccoli'], ['Pollo a la plancha con arroz y verduras', '150 g de pollo, 80 g de arroz, zanahoria, brócoli']),
                fila(['Whole-grain pasta with tuna and veggies', '80 g whole-grain pasta, 1 can tuna, tomato, onion'], ['Fideos integrales con atún y verduras', '80 g de fideos integrales, 1 lata de atún, tomate, cebolla']),
                fila(['Chicken stir-fry with potatoes', '120 g chicken, 200 g potato, onion, bell pepper'], ['Salteado de pollo con papas', '120 g de pollo, 200 g de papa, cebolla, morrón']),
                fila(['Homemade burger with salad', '150 g lean meat, 1 bun, lettuce, tomato'], ['Hamburguesa casera con ensalada', '150 g de carne magra, 1 pan, lechuga, tomate']),
                fila(['Rice bowl with chickpeas and avocado', '½ cup rice, 150 g cooked chickpeas, ½ avocado, tomato'], ['Bowl de arroz con garbanzos y palta', '½ taza de arroz, 150 g de garbanzos cocidos, ½ palta, tomate']),
                fila(['Veggie and egg tart', '2 eggs, spinach or chard, whole-wheat crust'], ['Tarta de verdura y huevo', '2 huevos, espinaca o acelga, masa integral']),
                fila(['Grilled fish with mashed potatoes', '150 g fish, 150 g potatoes, olive oil'], ['Pescado a la plancha con puré', '150 g de pescado, 150 g de papa, aceite de oliva']),
            ],
            snack: [
                fila(['Yogurt with oats and apple', '1 yogurt, 25 g oats, 1 apple'], ['Yogur con avena y manzana', '1 yogur, 25 g de avena, 1 manzana']),
                fila(['Toast with ricotta and tomato', '2 toasts, 2 tbsp ricotta, tomato slices'], ['Tostadas con ricota y tomate', '2 tostadas, 2 cdas de ricota, rodajas de tomate']),
                fila(['Protein smoothie', '1 banana, ½ scoop protein, milk'], ['Licuado proteico', '1 banana, ½ medida de proteína, leche']),
                fila(['Oat and banana pancakes', '1 banana, 1 egg, 40 g oats'], ['Panqueques de avena y banana', '1 banana, 1 huevo, 40 g de avena']),
                fila(['Coffee with milk and toast', '200 ml milk, 2 toasts, 1 tbsp peanut butter'], ['Café con leche y tostadas', '200 ml de leche, 2 tostadas, 1 cda de mantequilla de maní']),
                fila(['Fruit and nut bowl', 'Mixed fruit, 15 g nuts'], ['Bowl de frutas y frutos secos', 'Frutas variadas, 15 g de frutos secos']),
                fila(['Yogurt with granola', '150 g yogurt, 25 g granola'], ['Yogur con granola', '150 g de yogur, 25 g de granola']),
            ],
            dinner: [
                fila(['Lentil and vegetable stew', '200 g cooked lentils, carrot, pumpkin, onion, 1 slice bread'], ['Guiso de lentejas y verduras', '200 g de lentejas cocidas, zanahoria, calabaza, cebolla, 1 rodaja de pan']),
                fila(['Tuna salad with boiled egg', '1 can tuna, 1 egg, lettuce, tomato'], ['Ensalada de atún con huevo duro', '1 lata de atún, 1 huevo, lechuga, tomate']),
                fila(['Grilled fish with rice', '150 g fish, ½ cup rice, lemon'], ['Pescado a la plancha con arroz', '150 g de pescado, ½ taza de arroz, limón']),
                fila(['Chicken with pumpkin mash', '120 g chicken, 150 g pumpkin'], ['Pollo con puré de calabaza', '120 g de pollo, 150 g de calabaza']),
                fila(['Eggs with avocado toast', '2 eggs, 2 toasts, ½ avocado'], ['Huevos con tostadas y palta', '2 huevos, 2 tostadas, ½ palta']),
                fila(['Chicken with roast vegetables', '130 g chicken, pumpkin, carrot, onion, salad'], ['Pollo con verduras al horno', '130 g de pollo, calabaza, zanahoria, cebolla, ensalada']),
                fila(['Vegetable soup with boiled egg', 'Soup, carrot, pumpkin, 2 eggs'], ['Sopa de verduras con huevo duro', 'Sopa, zanahoria, calabaza, 2 huevos']),
            ],
        },
    },
}

export const COMIDAS = ['breakfast', 'lunch', 'snack', 'dinner']
