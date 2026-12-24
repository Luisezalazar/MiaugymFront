import { useCallback, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom";
import { AuthContext } from './auth'
import { BASE_URL } from '../services/apiConfig'
import { datosDelToken, esSesionRechazada, tocaRenovar, marcarRenovado } from './sesion'
import { ReLoginModal } from '../component/ReLoginModal'



// Provider context Auth
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    // Verify token
    useEffect(() => {
        checkAuthStatus()
    }, [])

    /*
      La app instalada puede quedar abierta dias. Al volver a ella se renueva
      el token (cada 6 h como mucho), asi la sesion no vence en medio de un
      entrenamiento.
    */
    useEffect(() => {
        const alVolver = () => {
            if (document.visibilityState === 'visible' && localStorage.getItem('token') && tocaRenovar()) {
                checkAuthStatus()
            }
        }
        document.addEventListener('visibilitychange', alVolver)
        return () => document.removeEventListener('visibilitychange', alVolver)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const checkAuthStatus = async () => {
        const token = localStorage.getItem('token')
        try {
            if (!token) {
                setLoading(false)
                return
            }

            // Verify if token is valid
            const response = await fetch(`${BASE_URL}/register/verify`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            })

            if (response.ok) {
                const userData = await response.json()
                // El servidor devuelve un token nuevo: la sesion se estira.
                if (userData.token) localStorage.setItem('token', userData.token)
                marcarRenovado()
                setUser(userData.user)
                setIsAuthenticated(true)
            } else if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token')
                setIsAuthenticated(false)
                setUser(null)
            } else {
                // Servidor caido (5xx): no es motivo para sacarte de la cuenta.
                entrarSinVerificar(token)
            }
        } catch (error) {
            /*
              Sin red (gimnasio en subsuelo) o el servidor despertando. Antes
              esto borraba el token y te mandaba al login justo cuando ibas
              a entrenar offline. Se sigue con los datos del token; si de
              verdad vencio, el servidor lo dice al guardar y se pide entrar.
            */
            console.warn('No se pudo verificar la sesion, se sigue sin conexion:', error)
            entrarSinVerificar(token)
        } finally {
            setLoading(false)
        }
    }

    const entrarSinVerificar = (token) => {
        const datos = datosDelToken(token)
        if (datos) {
            setUser({ id: datos.id, user: datos.user })
            setIsAuthenticated(true)
        } else {
            localStorage.removeItem('token')
            setIsAuthenticated(false)
            setUser(null)
        }
    }

    /*
      Sesion vencida en medio de algo: en vez de mandarte al login (y perder
      la pantalla), se abre un cuadro para entrar de nuevo encima de lo que
      estabas haciendo. Devuelve true si volviste a entrar.
    */
    const [reingreso, setReingreso] = useState(false)
    const esperando = useRef([])

    const pedirReingreso = useCallback(() => new Promise((resolve) => {
        esperando.current.push(resolve)
        setReingreso(true)
    }), [])

    const cerrarReingreso = (ok) => {
        setReingreso(false)
        esperando.current.forEach(r => r(ok))
        esperando.current = []
    }

    /*
      fetch con la sesion: pone el token y, si el servidor dice que vencio,
      pide entrar de nuevo y reintenta una vez con el token nuevo.
    */
    const authFetch = useCallback(async (url, options = {}) => {
        const conToken = () => ({
            ...options,
            headers: { ...(options.headers || {}), Authorization: `Bearer ${localStorage.getItem('token')}` },
        })
        const res = await fetch(url, conToken())
        if (!(await esSesionRechazada(res))) return res
        const volvio = await pedirReingreso()
        return volvio ? fetch(url, conToken()) : res
    }, [pedirReingreso])

    // Login
    const login = async (credentials) => {
    try {
        const response = await fetch(`${BASE_URL}/register/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(credentials)
        })

        const result = await response.json()

        if (response.ok && result.token) {
            localStorage.setItem('token', result.token)
            marcarRenovado()
            setUser(result.person) 
            setIsAuthenticated(true)
            return { success: true, message: 'Login successfully' }
        } else {
            return { success: false, message: result.error || result.message || 'Invalid credentials' }
        }
    } catch (error) {
        console.error('Error in login:', error)
        return { success: false, message: 'Connection error' }
    }
}

    // Register
    const register = async (userData) => {
        try {
            const response = await fetch(`${BASE_URL}/register/createPerson`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            })
            
            const result = await response.json()
            
            if (response.ok && result.token) {
                localStorage.setItem('token', result.token)
                setUser(result.person || { user: userData.user, email: userData.email })
                setIsAuthenticated(true)
                return { success: true, message: 'Register successfully' }
            } else {
                return { success: false, message: result.error || result.message || 'Error in register' }
            }
        } catch (error) {
            console.error('Error in register:', error)
            return { success: false, message: 'Connection error' }
        }
    }

    /*
      Perfil de entrenamiento (dias, objetivo, peso...). Si nunca se respondio
      el cuestionario, ProtectedRoute manda a /onboarding.

      estado: 'idle' (todavia no se pidio), 'loading', 'ok' o 'error'. Con
      error (sin red, servidor dormido) se sigue sin cuestionario: no hay que
      trabar la app por esto.
    */
    const [perfil, setPerfil] = useState(null)
    const [perfilEstado, setPerfilEstado] = useState('idle')

    const cargarPerfil = useCallback(async () => {
        const token = localStorage.getItem('token')
        if (!token) return null
        setPerfilEstado('loading')
        try {
            const res = await fetch(`${BASE_URL}/person/profile`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            const datos = await res.json()
            setPerfil(datos)
            setPerfilEstado('ok')
            return datos
        } catch (error) {
            console.warn('No se pudo cargar el perfil:', error)
            setPerfilEstado('error')
            return null
        }
    }, [])

    useEffect(() => {
        if (isAuthenticated) {
            cargarPerfil()
        } else {
            setPerfil(null)
            setPerfilEstado('idle')
        }
    }, [isAuthenticated, user?.id, cargarPerfil])

    // Logout
    const logout = () => {
        localStorage.removeItem('token')
        setUser(null)
        setIsAuthenticated(false)
        navigate('/login')
    }

    // Obtain token
    // Siempre la misma funcion: hay pantallas que recargan sus datos si cambia.
    const getToken = useCallback(() => localStorage.getItem('token'), [])

    // Shared values
    const value = {
        user,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        getToken,
        checkAuthStatus,
        authFetch,
        pedirReingreso,
        perfil,
        perfilEstado,
        setPerfil,
        cargarPerfil,
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
            {reingreso && (
                <ReLoginModal usuario={user?.user} login={login} onClose={cerrarReingreso} />
            )}
        </AuthContext.Provider>
    )
}