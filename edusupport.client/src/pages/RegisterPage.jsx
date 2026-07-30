/**
 * =============================================
 * COMPONENTE: RegisterPage
 * =============================================
 *
 * DESCRIPCIÓN:
 * Página de registro accesible que permite crear una cuenta en EduSupport
 * con validaciones útiles y feedback claro para el usuario.
 */

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AccessibilityConfig from '../components/AccessibilityConfig';
import { register } from '../services/auth';
import './RegisterPage.css';

const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validateName = (value) => value.trim().length >= 2;

export default function RegisterPage({ accessibilitySettings, onSaveAccessibilitySettings }) {
    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [email, setEmail] = useState('');
    const [pwd, setPwd] = useState('');
    const [error, setError] = useState('');
    const [nombreError, setNombreError] = useState('');
    const [apellidoError, setApellidoError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [pwdError, setPwdError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [accessibilityOpen, setAccessibilityOpen] = useState(false);
    const buttonRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Registro | EduSupport';
    }, []);

    const playSound = (path) => {
        const audio = new Audio(path);
        audio.play().catch((err) => {
            console.error('No se pudo reproducir el sonido:', err);
        });
    };

    const speakErrorMessage = (message) => {
        if (!message || typeof window === 'undefined' || !('speechSynthesis' in window)) {
            return;
        }

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = 'es-ES';
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;
        window.speechSynthesis.speak(utterance);
    };

    useEffect(() => {
        if (error) {
            speakErrorMessage(error);
            if (error.toLowerCase().includes('correo') || error.toLowerCase().includes('contraseña') || error.toLowerCase().includes('caracteres')) {
                const audioPath = error.toLowerCase().includes('al menos 8 caracteres')
                    ? '/Sonidos/VozErrorCaracteres.mp3'
                    : error.toLowerCase().includes('correo')
                        ? '/Sonidos/VozErrorCorreoInvalido.mp3'
                        : '/Sonidos/VozErrorContrasenia.mp3';
                playSound(audioPath);
            }
        }
    }, [error]);

    useEffect(() => {
        if (nombreError) {
            speakErrorMessage(nombreError);
        }
    }, [nombreError]);

    useEffect(() => {
        if (apellidoError) {
            speakErrorMessage(apellidoError);
        }
    }, [apellidoError]);

    useEffect(() => {
        if (emailError) {
            speakErrorMessage(emailError);
        }
    }, [emailError]);

    useEffect(() => {
        if (pwdError) {
            speakErrorMessage(pwdError);
        }
    }, [pwdError]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setNombreError('');
        setApellidoError('');
        setEmailError('');
        setPwdError('');

        const trimmedNombre = nombre.trim();
        const trimmedApellido = apellido.trim();
        const trimmedEmail = email.trim();
        let hasError = false;

        if (!trimmedNombre) {
            setNombreError('Ingresa tu nombre.');
            hasError = true;
        } else if (!validateName(trimmedNombre)) {
            setNombreError('El nombre debe tener al menos 2 caracteres.');
            hasError = true;
        }

        if (!trimmedApellido) {
            setApellidoError('Ingresa tu apellido.');
            hasError = true;
        } else if (!validateName(trimmedApellido)) {
            setApellidoError('El apellido debe tener al menos 2 caracteres.');
            hasError = true;
        }

        if (!trimmedEmail) {
            setEmailError('Ingresa tu correo electrónico.');
            hasError = true;
        } else if (!validateEmail(trimmedEmail)) {
            setEmailError('Ingresa un correo electrónico válido.');
            hasError = true;
        }

        if (!pwd) {
            setPwdError('Ingresa una contraseña.');
            hasError = true;
        } else if (pwd.length < 8) {
            setPwdError('La contraseña debe tener al menos 8 caracteres.');
            hasError = true;
        }

        if (hasError) {
            return;
        }

        setIsSubmitting(true);

        try {
            const { token } = await register(trimmedNombre, trimmedApellido, trimmedEmail, pwd);
            if (token) {
                localStorage.setItem('token', token);
                playSound('/Sonidos/SonidoInicio.mp3');
                navigate('/login');
            } else {
                setError('No se pudo completar el registro.');
            }
        } catch (err) {
            let mensajeError = err.message || 'Error al registrar';

            if (mensajeError === 'One or more validation errors occurred.') {
                mensajeError = 'Correo electrónico inválido.';
                playSound('/Sonidos/VozErrorCorreoInvalido.mp3');
            }

            if (mensajeError.toLowerCase().includes('contraseña') || mensajeError.toLowerCase().includes('8 caracteres')) {
                const audioPath = mensajeError.toLowerCase().includes('al menos 8 caracteres')
                    ? '/Sonidos/VozErrorCaracteres.mp3'
                    : '/Sonidos/VozErrorContrasenia.mp3';
                playSound(audioPath);
            }

            setError(mensajeError);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="register-container">
            <section className="register-card" aria-labelledby="register-title">
                <div className="register-card__header">
                    <button
                        type="button"
                        className="accessibility-toggle"
                        ref={buttonRef}
                        onClick={() => {
                            playSound('/Sonidos/click.mp3');
                            setAccessibilityOpen((open) => !open);
                        }}
                        aria-expanded={accessibilityOpen}
                        aria-controls="accessibility-config"
                    >
                        Accesibilidad
                    </button>
                    <p className="register-eyebrow">EduSupport</p>
                    <h1 id="register-title">Crear cuenta</h1>
                    <p className="register-subtitle">Completa tus datos para empezar a utilizar la plataforma.</p>
                </div>

                <form onSubmit={handleSubmit} className="register-form" noValidate>
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre</label>
                        <input
                            id="nombre"
                            type="text"
                            placeholder="Ingresa tu nombre"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                            aria-required="true"
                            autoComplete="given-name"
                            aria-describedby={nombreError ? 'nombre-error' : undefined}
                            aria-invalid={Boolean(nombreError)}
                        />
                        {nombreError && (
                            <p id="nombre-error" className="field-error" role="alert">
                                {nombreError}
                            </p>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="apellido">Apellido</label>
                        <input
                            id="apellido"
                            type="text"
                            placeholder="Ingresa tu apellido"
                            value={apellido}
                            onChange={(e) => setApellido(e.target.value)}
                            required
                            aria-required="true"
                            autoComplete="family-name"
                            aria-describedby={apellidoError ? 'apellido-error' : undefined}
                            aria-invalid={Boolean(apellidoError)}
                        />
                        {apellidoError && (
                            <p id="apellido-error" className="field-error" role="alert">
                                {apellidoError}
                            </p>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Correo electrónico</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="correo@ejemplo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            aria-required="true"
                            autoComplete="email"
                            aria-describedby={emailError ? 'email-error' : undefined}
                            aria-invalid={Boolean(emailError)}
                        />
                        {emailError && (
                            <p id="email-error" className="field-error" role="alert">
                                {emailError}
                            </p>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="pwd">Contraseña</label>
                        <input
                            id="pwd"
                            type="password"
                            placeholder="Crea una contraseña"
                            value={pwd}
                            onChange={(e) => setPwd(e.target.value)}
                            required
                            aria-required="true"
                            autoComplete="new-password"
                            aria-describedby={pwdError ? 'pwd-error' : undefined}
                            aria-invalid={Boolean(pwdError)}
                        />
                        {pwdError && (
                            <p id="pwd-error" className="field-error" role="alert">
                                {pwdError}
                            </p>
                        )}
                    </div>

                    {error && (
                        <div className="error" role="alert" aria-live="assertive">
                            {error}
                        </div>
                    )}

                    <button type="submit" className="btn" disabled={isSubmitting}>
                        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
                    </button>
                </form>

                <p className="register-link">
                    ¿Ya tienes cuenta?{' '}
                    <Link to="/login" onClick={() => playSound('/Sonidos/click.mp3')}>
                        Inicia sesión
                    </Link>
                </p>

                {accessibilityOpen && (
                    <AccessibilityConfig
                        onClose={() => setAccessibilityOpen(false)}
                        accessibilitySettings={accessibilitySettings}
                        onSaveAccessibilitySettings={onSaveAccessibilitySettings}
                        initialFocusRef={buttonRef}
                    />
                )}
            </section>
        </main>
    );
}
