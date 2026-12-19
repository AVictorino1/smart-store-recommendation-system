
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProducts } from "../../services/productService";

import { supabase } from '../../services/supabaseClient'
import { businessState } from '../../services/businessService'
import AuthLayout from '../../components/Auth/AuthLayout.jsx'
import styles from './Login.module.css'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()

        setLoading(true)
        setError('')
        setMessage('')

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            })

            if (error) {
                throw error
            }

            if (data.session) {
                //AQUI CONFIRMAR SI TIENE BUSINESS
                const business_state = await businessState();
                console.log(`business_state: ${business_state}`)
                if (business_state.has_business){
                    navigate('/')
                }
                else{
                    navigate('/create-shop')
                }
                
            }

        } catch (err) {
            setError(
                err.message === 'Invalid login credentials'
                    ? 'Correo electrónico o contraseña incorrectos.'
                    : err.message
            )
        } finally {
            setLoading(false)
        }
    }

    const handleForgotPassword = async () => {
        setError('')
        setMessage('')

        if (!email.trim()) {
            setError('Ingresa tu correo electrónico primero.')
            return
        }

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(
                email,
                {
                    redirectTo: `${window.location.origin}/reset-password`
                }
            )

            if (error) {
                throw error
            }

            setMessage('Te hemos enviado un enlace para restablecer tu contraseña.')

        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <AuthLayout
            title="Bienvenido de nuevo"
            description="Ingresa tus credenciales para acceder a tu tienda."
            footer={
                <>
                    ¿No tienes una cuenta?{' '}
                    <Link to="/register" className={styles.footerLink}>
                        Crear cuenta
                    </Link>
                </>
            }
        >
            <form className={styles.loginForm} onSubmit={handleSubmit}>

                {/* Correo electrónico */}
                <div className={styles.formGroup}>
                    <label htmlFor="email">
                        Correo electrónico
                    </label>

                    <input
                        id="email"
                        type="email"
                        placeholder="nombre@ejemplo.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                {/* Contraseña */}
                <div className={styles.formGroup}>
                    <div className={styles.passwordHeader}>
                        <label htmlFor="password">
                            Contraseña
                        </label>
                    </div>

                    <div className={styles.passwordWrapper}>
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Ingresa tu contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            className={styles.passwordToggle}
                            onClick={() => setShowPassword(prev => !prev)}
                            aria-label={
                                showPassword
                                    ? 'Ocultar contraseña'
                                    : 'Mostrar contraseña'
                            }
                        >
                            {showPassword ? 'Ocultar' : 'Mostrar'}
                        </button>
                    </div>
                </div>

                {/* Recuperación de contraseña */}
                <div className={styles.forgotPassword}>
                    <button
                        type="button"
                        onClick={handleForgotPassword}
                    >
                        ¿Olvidaste tu contraseña?
                    </button>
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

                {/* Botón de acceso */}
                <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={loading}
                >
                    {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
                </button>

            </form>
        </AuthLayout>
    )
}

export default Login
