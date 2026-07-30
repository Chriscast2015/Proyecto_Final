/**
 * =============================================
 * COMPONENTE PRINCIPAL: App
 * =============================================
 * 
 * DESCRIPCIÓN:
 * Componente raíz que configura el enrutamiento principal de la aplicación
 * y provee los contextos globales necesarios.
 * 
 * FUNCIONALIDADES PRINCIPALES:
 * - Configuración del enrutamiento con React Router
 * - Provee contexto de autenticación a toda la app
 * - Control de tamaño de fuente accesible
 * - Protección de rutas privadas
 * - Redirección de rutas no encontradas
 */ 

import React, { useLayoutEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import Filosofia from './pages/Filosofia';
import Historia from './pages/Historia';
import Ingles from './pages/Ingles';
import CienciasNaturales from './pages/CienciasNaturales';

import { AuthProvider } from './context/AuthProvider';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';

const initialAccessibilitySettings = () => {
    if (typeof window === 'undefined') {
        return { fontSize: 'normal', highContrast: false };
    }

    try {
        const saved = window.localStorage.getItem('eduSupportAccessibility');
        return saved ? JSON.parse(saved) : { fontSize: 'normal', highContrast: false };
    } catch {
        return { fontSize: 'normal', highContrast: false };
    }
};

export default function App() {
    const [accessibilitySettings, setAccessibilitySettings] = useState(initialAccessibilitySettings);

    useLayoutEffect(() => {
        const root = document.documentElement;
        const activeSettings = accessibilitySettings || { fontSize: 'normal', highContrast: false };
        const fontScaleMap = {
            normal: 1,
            grande: 1.125,
            extra: 1.25,
        };
        const scale = fontScaleMap[activeSettings.fontSize] || 1;

        root.style.setProperty('--font-size', `${16 * scale}px`);
        root.style.setProperty('--text-scale', String(scale));
        document.body.style.setProperty('--font-size', `${16 * scale}px`);

        if (activeSettings.highContrast) {
            document.body.classList.add('high-contrast');
            root.classList.add('high-contrast');
        } else {
            document.body.classList.remove('high-contrast');
            root.classList.remove('high-contrast');
        }
    }, [accessibilitySettings]);

    const handleSaveAccessibilitySettings = (settings) => {
        setAccessibilitySettings(settings);

        try {
            window.localStorage.setItem('eduSupportAccessibility', JSON.stringify(settings));
        } catch (error) {
            console.error('No se pudo guardar la configuración de accesibilidad:', error);
        }
    };

    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* 1) Raíz: abrir directamente al login */}
                    <Route path="/" element={<Navigate to="/login" replace />} />

                    {/* 2) Páginas públicas */}
                    <Route
                        path="/login"
                        element={
                            <LoginPage
                                accessibilitySettings={accessibilitySettings}
                                onSaveAccessibilitySettings={handleSaveAccessibilitySettings}
                            />
                        }
                    />
                    <Route
                        path="/register"
                        element={
                            <RegisterPage
                                accessibilitySettings={accessibilitySettings}
                                onSaveAccessibilitySettings={handleSaveAccessibilitySettings}
                            />
                        }
                    />

                    {/* 3) Rutas privadas envueltas en Layout */}
                    <Route
                        element={
                            <PrivateRoute>
                                <Layout
                                    accessibilitySettings={accessibilitySettings}
                                    onSaveAccessibilitySettings={handleSaveAccessibilitySettings}
                                />
                            </PrivateRoute>
                        }
                    >
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/pages/filosofia" element={<Filosofia />} />
                        <Route path="/pages/historia" element={<Historia />} />
                        <Route path="/pages/ingles" element={<Ingles />} />
                        <Route path="/pages/ciencias-naturales" element={<CienciasNaturales />} />
                    </Route>

                    {/* 4) Catch-all redirige a "/" */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}
