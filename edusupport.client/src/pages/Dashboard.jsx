/**
 * =============================================
 * PÁGINA: Dashboard
 * =============================================
 * 
 * DESCRIPCIÓN:
 * Página principal que muestra el panel de materias disponibles
 * después de que el usuario inicia sesión. Incluye:
 * - Mensaje de bienvenida personalizado
 * - Grid de tarjetas de materias interactivas
 * - Botón de cierre de sesión
 * - Componente de chatbot asistente
 * 
 * FUNCIONALIDADES:
 * - Muestra nombre de usuario actual
 * - Navegación a diferentes materias
 * - Efectos de sonido en interacciones
 * - Cierre de sesión seguro
 * - Asistente mediante chatbot
 */ 

import React, { useEffect } from 'react';
import SubjectCard from '../components/SubjectCard';
import useSound from '../hooks/useSound';
import { useAuth } from '../context/useAuth';      // ① Importa el hook
import './Dashboard.css';
import Chatbot from '../components/Chatbot';

export default function Dashboard() {
    const playClick = useSound('/Sonidos/click.mp3');
    const { user, logout } = useAuth();             // ② Desestructura logout

    const subjects = [
        {
            title: 'Filosofía',
            to: '/pages/filosofia',
            icon: '🧠',
            description: 'Explora el pensamiento humano',
            onClick: playClick
        },
        {
            title: 'Historia',
            to: '/pages/historia',
            icon: '🏰',
            description: 'Viaja a través del tiempo',
            onClick: playClick
        },
        {
            title: 'Inglés',
            to: '/pages/ingles',
            icon: '📚',
            description: 'Domina el idioma global',
            onClick: playClick
        },
        {
            title: 'Ciencias Naturales',
            to: '/pages/ciencias-naturales',
            icon: '🔬',
            description: 'Descubre la naturaleza',
            onClick: playClick
        }
    ];

    useEffect(() => {
        document.title = 'Panel de materias | EduSupport';
    }, []);

    return (
        <section className="dashboard-container" aria-labelledby="dashboard-title">
            <header className="dashboard-header">
                <div className="saludo-suave">
                    <p>Bienvenido, {user?.firstName || 'Usuario'} 👋</p>
                </div>
                {/* ③ Botón de Cerrar sesión */}
                <button
                    className="logout-btn"
                    onClick={() => {
                        const audio = new Audio('/Sonidos/click.mp3');
                        audio.play().catch(error => {
                            console.error("No se pudo reproducir el sonido:", error);
                        });
                        // Llama a la función original `logout` después de reproducir el sonido
                        logout();
                    }}
                >
                    ⬅️ Cerrar sesión
                </button>
                <h1 id="dashboard-title">Panel de Materias</h1>
            </header>

            <nav className="subjects-grid" aria-label="Materias disponibles">
                {subjects.map(sub => (
                    <SubjectCard key={sub.to} {...sub} />
                ))}
            </nav>

            {/* Chatbot flotante */}
            <Chatbot />
        </section>
    );
}
