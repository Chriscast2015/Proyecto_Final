/**
 * Grupo 2 "Página web de apoyo para estudiantes con discapacidad visual"
 *
 * Este componente representa la cabecera superior del sitio.
 * Su propósito principal es mostrar navegación global, accesibilidad y un botón
 * de cierre de sesión para usuarios autenticados.
 *
 * Funcionalidades:
 * - Muestra enlaces de navegación accesibles.
 * - Incluye un panel de accesibilidad para controlar el tamaño de texto.
 * - Proporciona un botón de cierre de sesión claro y accesible.
 * - Mantiene foco visible y etiquetas ARIA adecuadas.
 */

import React, { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import AccessibilityConfig from './AccessibilityConfig';

export default function Header({ accessibilitySettings, onSaveAccessibilitySettings }) {
    const [accessibilityOpen, setAccessibilityOpen] = useState(false);
    const buttonRef = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();

    const navItems = [
        { label: 'Inicio', to: '/dashboard' },
        { label: 'Materias', to: '/dashboard' },
        { label: 'Perfil', to: '/dashboard' },
    ];

    const playClick = () => {
        const audio = new Audio('/Sonidos/click.mp3');
        audio.play().catch((error) => {
            console.error('No se pudo reproducir el sonido:', error);
        });
    };

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const headerStyle = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        padding: '1rem 1.25rem',
        background: 'var(--color-header-bg)',
        color: '#f8fafc',
        borderBottom: '1px solid rgba(255, 255, 255, 0.16)',
    };

    const brandStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem',
    };

    const brandLinkStyle = {
        color: 'var(--color-educational-gold)',
        textDecoration: 'none',
        fontWeight: '800',
        fontSize: '1.15rem',
    };

    const navListStyle = {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.5rem',
        padding: 0,
        margin: 0,
        listStyle: 'none',
    };

    const navLinkBase = {
        color: '#f8fafc',
        textDecoration: 'none',
        padding: '0.55rem 0.9rem',
        borderRadius: '999px',
        transition: 'background-color 0.2s ease, color 0.2s ease',
        fontWeight: 600,
    };

    const activeLinkStyle = {
        backgroundColor: 'var(--color-academic-green)',
        color: '#ffffff',
        boxShadow: '0 0 0 2px var(--color-focus)',
    };

    const navButtonStyle = {
        ...navLinkBase,
        backgroundColor: 'var(--color-academic-green)',
        border: '1px solid var(--color-academic-green)',
        cursor: 'pointer',
    };

    const logoutBtnStyle = {
        backgroundColor: 'var(--color-accent-red)',
        border: 'none',
        color: '#ffffff',
        padding: '0.75rem 1rem',
        borderRadius: '999px',
        fontWeight: 700,
        cursor: 'pointer',
        transition: 'background-color 0.2s ease, transform 0.15s ease',
    };

    const userInfoStyle = {
        color: '#cbd5e1',
        fontSize: '0.95rem',
    };

    const actionsStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
    };

    const getLinkProps = (to) => ({
        style: location.pathname === to ? { ...navLinkBase, ...activeLinkStyle } : navLinkBase,
        'aria-current': location.pathname === to ? 'page' : undefined,
    });

    return (
        <header style={headerStyle}>
            <div style={brandStyle}>
                <Link to="/dashboard" style={brandLinkStyle}>
                    EduSupport
                </Link>
                {user && <span style={userInfoStyle}>Hola, {user.firstName || 'Usuario'}</span>}
            </div>

            <nav aria-label="Navegación principal">
                <ul style={navListStyle}>
                    {navItems.map((item) => (
                        <li key={item.label}>
                            <Link className="header-nav-link" to={item.to} {...getLinkProps(item.to)}>
                                {item.label}
                            </Link>
                        </li>
                    ))}
                    <li>
                        <button
                            type="button"
                            className="header-nav-button"
                            ref={buttonRef}
                            style={navButtonStyle}
                            onClick={() => {
                                playClick();
                                setAccessibilityOpen((open) => !open);
                            }}
                            aria-expanded={accessibilityOpen}
                            aria-controls="accessibility-config"
                        >
                            Accesibilidad
                        </button>
                    </li>
                </ul>
            </nav>

            <div style={actionsStyle}>
                <button
                    type="button"
                    className="header-logout-button"
                    onClick={() => {
                        playClick();
                        handleLogout();
                    }}
                    style={logoutBtnStyle}
                    onMouseOver={(e) => (e.currentTarget.style.background = '#dc2626')}
                    onMouseOut={(e) => (e.currentTarget.style.background = '#ef4444')}
                >
                    Cerrar sesión
                </button>
            </div>

            {accessibilityOpen && (
                <AccessibilityConfig
                    onClose={() => setAccessibilityOpen(false)}
                    accessibilitySettings={accessibilitySettings}
                    onSaveAccessibilitySettings={onSaveAccessibilitySettings}
                    initialFocusRef={buttonRef}
                />
            )}
        </header>
    );
}
