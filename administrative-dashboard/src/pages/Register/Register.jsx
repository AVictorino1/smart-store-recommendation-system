
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/Auth/AuthLayout.jsx'
import { supabase } from '../../services/supabaseClient.js'
import styles from './Register.module.css'

function Register() {
    const [storeName, setStoreName] = useState('')
    const [ownerName, setOwnerName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')

    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()

        setMessage('')

        if (password !== confirmPassword) {
            setMessage('Las contraseñas no coinciden.')
            return
        }

        if (password.length < 8) {
            setMessage('La contraseña debe tener al menos 8 caracteres.')
            return
        }

        try {
            setLoading(true)

            const { data, error } = await supabase.auth.signUp({
                email: email.trim(),
                password,
                options: {
                    data: {
                        store_name: storeName.trim(),
                        owner_name: ownerName.trim()
                    },
                    emailRedirectTo: `${window.location.origin}/login`
                }
            })

            if (error) {
                throw error
            }

            if (data.session) {
                //AQUI
                navigate('/create-shop')
                setMessage(
                    '¡Cuenta creada correctamente! Ya puedes iniciar sesión.'
                )
            } else {
                setMessage(
                    '¡Registro iniciado! Revisa tu correo electrónico para confirmar tu cuenta.'
                )
            }

        } catch (error) {
            console.error('Error al registrar usuario:', error)
            setMessage(error.message || 'No se pudo crear la cuenta.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout
            title="Crear una cuenta"
            description="Registra tu tienda y comienza a gestionarla con Smart Store."
            footer={
                <>
                    ¿Ya tienes una cuenta?{' '}
                    <Link to="/login" className={styles.footerLink}>
                        Iniciar sesión
                    </Link>
                </>
            }
        >
            <form className={styles.registerForm} onSubmit={handleSubmit}>

                {/* Nombre de la tienda */}
                <div className={styles.formGroup}>
                    <label htmlFor="storeName">
                        Nombre de la tienda
                    </label>

                    <input
                        id="storeName"
                        type="text"
                        placeholder="Ej. Mi Tienda"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        autoComplete="organization"
                        required
                    />
                </div>

                {/* Nombre del propietario */}
                <div className={styles.formGroup}>
                    <label htmlFor="ownerName">
                        Nombre del propietario
                    </label>

                    <input
                        id="ownerName"
                        type="text"
                        placeholder="Tu nombre completo"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        autoComplete="name"
                        required
                    />
                </div>

                {/* Correo electrónico */}
                <div className={styles.formGroup}>
                    <label htmlFor="registerEmail">
                        Correo electrónico
                    </label>

                    <input
                        id="registerEmail"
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
                    <label htmlFor="registerPassword">
                        Contraseña
                    </label>

                    <div className={styles.passwordWrapper}>
                        <input
                            id="registerPassword"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Mínimo 8 caracteres"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            minLength={8}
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

                {/* Confirmar contraseña */}
                <div className={styles.formGroup}>
                    <label htmlFor="confirmPassword">
                        Confirmar contraseña
                    </label>

                    <div className={styles.passwordWrapper}>
                        <input
                            id="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            placeholder="Repite tu contraseña"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />

                        <button
                            type="button"
                            className={styles.passwordToggle}
                            onClick={() =>
                                setShowConfirmPassword(prev => !prev)
                            }
                            aria-label={
                                showConfirmPassword
                                    ? 'Ocultar contraseña'
                                    : 'Mostrar contraseña'
                            }
                        >
                            {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
                        </button>
                    </div>
                </div>

                {/* Mensaje de resultado */}
                {message && (
                    <p role="status" aria-live="polite">
                        {message}
                    </p>
                )}

                {/* Botón de registro */}
                <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={loading}
                >
                    {loading ? 'Creando cuenta...' : 'Crear cuenta'}
                </button>

            </form>
        </AuthLayout>
    )
}

export default Register
