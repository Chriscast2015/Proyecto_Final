/**
 * =============================================
 * COMPONENTE: LoginPage
 * =============================================
 *
 * DESCRIPCIÓN:
 * Página de inicio de sesión accesible y alineada con la identidad visual
 * de EduSupport. Valida credenciales de forma clara y guía al usuario con
 * mensajes de error útiles.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AccessibilityConfig from '../components/AccessibilityConfig';
import { login } from '../services/auth';
import './LoginPage.css';

const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function LoginPage({ accessibilitySettings, onSaveAccessibilitySettings }) {
    const [email, setEmail] = useState('');
    const [pwd, setPwd] = useState('');
    const [error, setError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [pwdError, setPwdError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [accessibilityOpen, setAccessibilityOpen] = useState(false);
    const buttonRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Iniciar sesión | EduSupport';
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
            if (error.toLowerCase().includes('inválidos') || error.toLowerCase().includes('incorrectas')) {
                playSound('/Sonidos/VozErrorLoginCorreo.mp3');
            }
        }
    }, [error]);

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

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setEmailError('');
        setPwdError('');

        const trimmedEmail = email.trim();
        let hasError = false;

        if (!trimmedEmail) {
            setEmailError('Ingresa tu correo electrónico.');
            hasError = true;
        } else if (!validateEmail(trimmedEmail)) {
            setEmailError('Ingresa un correo electrónico válido.');
            hasError = true;
        }

        if (!pwd) {
            setPwdError('Ingresa tu contraseña.');
            hasError = true;
        }

        if (hasError) {
            return;
        }

        setIsSubmitting(true);

        try {
            const { token } = await login(trimmedEmail, pwd);
            if (!token) {
                setError('Credenciales incorrectas.');
                return;
            }

            localStorage.setItem('token', token);
            playSound('/Sonidos/SonidoInicio.mp3');
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Correo electrónico o contraseña inválidos.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="login-container">
            <section className="login-card" aria-labelledby="login-title">
                <div className="login-card__header">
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
                    <p className="login-eyebrow">EduSupport</p>
                    <h1 id="login-title">Iniciar sesión</h1>
                    <p className="login-subtitle">Accede con tu correo electrónico y contraseña para continuar.</p>
                </div>

                <form
                    onSubmit={onSubmit}
                    className="login-form"
                    noValidate
                    aria-describedby={error ? 'submit-error' : undefined}
                >
                    {error && (
                        <div id="submit-error" className="error" role="alert" aria-live="assertive">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="email">Correo electrónico</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            aria-required="true"
                            autoComplete="email"
                            placeholder="correo@ejemplo.com"
                            aria-describedby={`email-help${emailError ? ' email-error' : ''}`}
                            aria-invalid={Boolean(emailError)}
                        />
                        <p id="email-help" className="field-help">
                            Usa tu correo institucional o personal.
                        </p>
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
                            name="password"
                            type="password"
                            value={pwd}
                            onChange={(e) => setPwd(e.target.value)}
                            required
                            aria-required="true"
                            autoComplete="current-password"
                            placeholder="Ingresa tu contraseña"
                            aria-describedby={`pwd-help${pwdError ? ' pwd-error' : ''}`}
                            aria-invalid={Boolean(pwdError)}
                        />
                        <p id="pwd-help" className="field-help">
                            La contraseña debe tener al menos 8 caracteres.
                        </p>
                        {pwdError && (
                            <p id="pwd-error" className="field-error" role="alert">
                                {pwdError}
                            </p>
                        )}
                    </div>

                    <button type="submit" className="btn" disabled={isSubmitting}>
                        {isSubmitting ? 'Ingresando…' : 'Entrar'}
                    </button>
                </form>

                <p className="register-link">
                    ¿No tienes cuenta?{' '}
                    <Link to="/register" onClick={() => playSound('/Sonidos/click.mp3')}>
                        Regístrate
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
