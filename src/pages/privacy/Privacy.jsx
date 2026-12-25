import React from 'react'
import { ShieldCheck } from 'lucide-react'
import { useLang } from '../../context/language'

/*
  Politica de privacidad. Es publica: se lee sin iniciar sesion.
*/

const TEXTO = {
    es: {
        title: 'Política de privacidad',
        updated: 'Última actualización: 24 de diciembre de 2026',
        sections: [
            ['Qué datos guardamos', [
                'Tu usuario, tu correo y tu contraseña. La contraseña se guarda cifrada: nadie la puede leer, ni nosotros.',
                'Lo que cargás en la app: rutinas, entrenamientos (pesos, series, repeticiones y notas), registros de peso corporal y las fotos que subas a esos registros.',
                'Las respuestas del cuestionario inicial: objetivo, experiencia, días de entrenamiento y peso objetivo.',
            ]],
            ['Para qué los usamos', [
                'Solo para que la app funcione: mostrarte tus rutinas, tu progreso, tu racha y tus registros.',
                'No mostramos publicidad, no vendemos tus datos y no los compartimos con nadie para otros fines.',
                'La app no usa herramientas de análisis ni de seguimiento.',
            ]],
            ['Dónde se guardan', [
                'En servicios que contratamos para hacer andar la app: la base de datos (Neon), el servidor (Render), las fotos (Cloudinary) y la página web (Vercel). Pueden estar fuera de tu país.',
                'Todo viaja cifrado (HTTPS).',
                'Los datos que ponés en Nutrición (sexo, edad, altura y actividad), los platos que elegís y las lecciones leídas quedan solo en tu dispositivo: no se envían.',
                'En tu teléfono quedan guardados tu sesión, las preferencias (idioma, tema) y los entrenamientos que todavía no se subieron por falta de conexión.',
            ]],
            ['Notificaciones', [
                'La app puede pedirte permiso para avisarte cuando termina el descanso entre series. Es un aviso local del teléfono: no se envía nada a ningún servidor.',
            ]],
            ['Borrar tu cuenta', [
                'Podés borrar tu cuenta y todos tus datos cuando quieras, desde el menú de la cuenta → "Borrar mi cuenta".',
                'Se borra todo en el momento: cuenta, rutinas, entrenamientos, registros de peso y fotos. No se puede deshacer.',
            ]],
            ['Menores', [
                'La app no está pensada para menores de 13 años.',
            ]],
            ['Cambios', [
                'Si cambiamos esta política, actualizamos la fecha de arriba.',
            ]],
        ],
    },
    en: {
        title: 'Privacy policy',
        updated: 'Last updated: December 24, 2026',
        sections: [
            ['What we store', [
                'Your username, email and password. The password is stored hashed: nobody can read it, not even us.',
                'What you enter in the app: routines, workouts (weights, sets, reps and notes), body weight entries and the photos you add to them.',
                'Your answers to the first-time questions: goal, experience, training days and goal weight.',
            ]],
            ['What we use it for', [
                'Only to make the app work: showing your routines, progress, streak and entries.',
                'We show no ads, we do not sell your data and we do not share it with anyone for other purposes.',
                'The app uses no analytics or tracking tools.',
            ]],
            ['Where it is stored', [
                'In services we use to run the app: the database (Neon), the server (Render), photos (Cloudinary) and the website (Vercel). They may be outside your country.',
                'Everything travels encrypted (HTTPS).',
                'What you enter in Nutrition (sex, age, height and activity), the dishes you pick and the lessons you read stay on your device only: they are not sent.',
                'Your phone keeps your session, your preferences (language, theme) and workouts not yet uploaded because you were offline.',
            ]],
            ['Notifications', [
                'The app may ask for permission to alert you when your rest between sets is over. It is a local alert on your phone: nothing is sent to any server.',
            ]],
            ['Deleting your account', [
                'You can delete your account and all your data at any time, from the account menu → "Delete my account".',
                'Everything is deleted right away: account, routines, workouts, weight entries and photos. It cannot be undone.',
            ]],
            ['Children', [
                'The app is not meant for children under 13.',
            ]],
            ['Changes', [
                'If we change this policy, we update the date above.',
            ]],
        ],
    },
}

export const Privacy = () => {
    const { lang } = useLang()
    const p = TEXTO[lang] || TEXTO.es
    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex items-center gap-3">
                <span className="p-2 rounded-lg bg-accent-soft text-accent"><ShieldCheck size={22} /></span>
                <h1 className="text-2xl font-display">{p.title}</h1>
            </div>
            <p className="text-xs text-ink-faint mt-2">{p.updated}</p>
            <div className="mt-6 space-y-6">
                {p.sections.map(([titulo, items]) => (
                    <section key={titulo}>
                        <h2 className="font-display text-lg text-ink mb-2">{titulo}</h2>
                        <ul className="list-disc pl-5 space-y-1.5 text-sm text-ink-muted marker:text-ink-faint">
                            {items.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    )
}
