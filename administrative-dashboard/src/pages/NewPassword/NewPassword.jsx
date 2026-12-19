
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { supabase } from '../../services/supabaseClient'
import AuthLayout from '../../components/Auth/AuthLayout.jsx'
import styles from './NewPassword.module.css'

function NewPassword() {
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [checkingSession, setCheckingSession] = useState(true)
    const [validSession, setValidSession] = useState(false)

    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const navigate = useNavigate()

    // Comprobar que el usuario llegó mediante un enlace válido
    useEffect(() => {
        let mounted = true

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (!mounted) return

            if (event === 'PASSWORD_RECOVERY') {
                setValidSession(Boolean(session))
                setCheckingSession(false)
            }
        })

        async function checkSession() {
            const { data, error } = await supabase.auth.getSession()

            if (!mounted) return

            setValidSession(Boolean(data.session) && !error)
            setCheckingSession(false)
        }

        checkSession()

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    async function handleSubmit(e) {
        e.preventDefault()

        setError('')
        setMessage('')

        if (password.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.')
            return
        }

        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden.')
            return
        }

        try {
            setLoading(true)

            const { error } = await supabase.auth.updateUser({
                password: password
            })

            if (error) {
                throw error
            }

            setMessage('Tu contraseña se actualizó correctamente.')

            // La sesión de recuperación sigue activa.
            // Redirigimos al dashboard.
            navigate('/', { replace: true })

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    if (checkingSession) {
        return (
            <AuthLayout
                title="Verificando enlace"
                description="Estamos comprobando tu enlace de recuperación."
            >
                <p>Por favor, espera...</p>
            </AuthLayout>
        )
    }

    if (!validSession) {
        return (
            <AuthLayout
                title="Enlace no válido"
                description="El enlace de recuperación ha expirado o no es válido."
                footer={
                    <Link to="/login" className={styles.footerLink}>
                        Volver al inicio de sesión
                    </Link>
                }
            >
                <p className={styles.errorMessage}>
                    Solicita un nuevo enlace de recuperación desde el login.
                </p>
            </AuthLayout>
        )
    }

    return (
        <AuthLayout
            title="Crear nueva contraseña"
            description="Introduce tu nueva contraseña para recuperar el acceso a tu tienda."
            footer={
                <>
                    ¿Ya tienes una cuenta?{' '}
                    <Link to="/login" className={styles.footerLink}>
                        Iniciar sesión
                    </Link>
                </>
            }
        >
            <form
                className={styles.passwordForm}
                onSubmit={handleSubmit}
            >

                {/* Nueva contraseña */}
                <div className={styles.formGroup}>
                    <label htmlFor="password">
                        Nueva contraseña
                    </label>

                    <div className={styles.passwordWrapper}>
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Ingresa tu nueva contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />

                        <button
                            type="button"
                            className={styles.passwordToggle}
                            onClick={() => setShowPassword(prev => !prev)}
                        >
                            {showPassword ? 'Ocultar' : 'Mostrar'}
                        </button>
                    </div>
                </div>

                {/* Confirmar contraseña */}
                <div className={styles.formGroup}>
                    <label htmlFor="confirmPassword">
                        Confirmar contraseña
                    </label>

                    <input
                        id="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Repite tu nueva contraseña"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                </div>

                {/* Mensajes */}
                {error && (
                    <p className={styles.errorMessage}>
                        {error}
                    </p>
                )}

                {message && (
                    <p className={styles.successMessage}>
                        {message}
                    </p>
                )}

                {/* Botón */}
                <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={loading}
                >
                    {loading ? 'Actualizando...' : 'Actualizar contraseña'}
                </button>

            </form>
        </AuthLayout>
    )
}

export default NewPassword
