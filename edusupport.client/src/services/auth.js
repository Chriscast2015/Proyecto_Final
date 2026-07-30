/**
 * =============================================
 * SERVICIO: Auth API
 * =============================================
 * 
 * DESCRIPCIï¿½N:
 * Mï¿½dulo que gestiona las operaciones de autenticaciï¿½n contra el backend
 * incluyendo registro y login de usuarios.
 * 
 * CARACTERï¿½STICAS:
 * - Maneja el endpoint base '/api/auth'
 * - Procesa respuestas de error del servidor
 * - Normaliza mensajes de error para mejor UX
 * - Usa fetch API con cabeceras JSON
 */ 

import { apiUrl } from './apiBase';

const API = apiUrl('/api/auth');

async function readJsonOrText(response) {
    const text = await response.text();

    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

function normalizeErrorMessage(payload, fallback) {
    if (!payload) {
        return fallback;
    }

    if (typeof payload === 'string') {
        return payload;
    }

    if (payload?.errors) {
        const firstError = Object.values(payload.errors).find(Array.isArray) || Object.values(payload.errors)[0];
        if (typeof firstError === 'string') {
            return firstError;
        }

        if (Array.isArray(firstError) && firstError.length > 0) {
            return firstError[0];
        }
    }

    return payload?.title || payload?.message || payload?.detail || fallback;
}

/**
 * Registra un nuevo usuario.
 * Lanza un Error con el texto de la respuesta si status != 2xx.
 */
export async function register(nombre, apellido, email, password) {
    const res = await fetch(`${API}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, apellido, email, password })
    });

    const payload = await readJsonOrText(res);

    if (!res.ok) {
        throw new Error(normalizeErrorMessage(payload, 'Error en el registro'));
    }

    return payload || {};
}

/**
 * Loguea un usuario existente.
 * Lanza un Error con el texto de la respuesta si status != 2xx.
 */
export async function login(email, password) {
    const res = await fetch(`${API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    const payload = await readJsonOrText(res);

    if (!res.ok) {
        throw new Error(normalizeErrorMessage(payload, 'Error en el login'));
    }

    return payload || {};
}
