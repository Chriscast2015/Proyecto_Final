
/** DESCRIPCIÓN:
 Tarjeta interactiva que representa una materia o categoría en la aplicación.
 Proporciona navegación a rutas específicas al hacer clic y muestra información
 relevante mediante iconos, título y descripción.
  
 FUNCIONALIDAD:
 1. Maneja clics mediante función handleClick que:
 - Ejecuta callback onClick(si existe)
 - Navega a la ruta especificada en prop 'to'
 2. Renderiza una tarjeta visual con:
 - Icono representativo
 - Título destacado
 - Descripción textual
 */    

import React from 'react';
import { Link } from 'react-router-dom';
import './SubjectCard.css';

export default function SubjectCard({ title, to, icon, description, onClick }) {
    const handleClick = () => {
        if (onClick) onClick();
    };

    return (
        <Link className="subject-card" to={to} onClick={handleClick}>
            <span className="icon" aria-hidden="true">{icon}</span>
            <h3>{title}</h3>
            <p>{description}</p>
        </Link>
    );
}
