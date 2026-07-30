/**
 * Grupo 2 "Página web de apoyo para estudiantes con discapacidad visual"
 *
 * Este componente ofrece el diseño envolvente para las páginas protegidas.
 * Renderiza un encabezado persistente y el contenido de las rutas hijas.
 */

import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';

export default function Layout({ accessibilitySettings, onSaveAccessibilitySettings }) {
    return (
        <>
            <Header
                accessibilitySettings={accessibilitySettings}
                onSaveAccessibilitySettings={onSaveAccessibilitySettings}
            />
            <main style={{ minHeight: 'calc(100vh - 96px)' }}>
                <Outlet />
            </main>
        </>
    );
}
