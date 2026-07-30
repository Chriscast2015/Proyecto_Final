/**
 * =============================================
 * COMPONENTE: Historia
 * =============================================
 * 
 * DESCRIPCIÓN:
 * Componente que muestra los módulos educativos sobre la historia del Ecuador,
 * con contenido interactivo que incluye audios y transcripciones.
 * 
 * CARACTERÍSTICAS:
 * - Tres módulos sobre historia ecuatoriana
 * - Reproductores de audio integrados
 * - Transcripciones interactivas
 * - Diseño responsive con CSS-in-JS
 * - Efectos visuales y de sonido
 */ 

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Historia() {
    const [activeIndex, setActiveIndex] = useState(null);

    const modules = [
        {
            title: "Módulo 1: Edad Antigua",
            description: "Introduce los primeros pueblos del Ecuador, como Valdivia, Quitus y Cañaris, sus costumbres y la llegada de los incas.",
            duration: "1:10",
            audioSrc: "/Sonidos/historia1.mp3",
            transcript:
                "¡Hola amiguitos y amiguitas! Hoy viajaremos muy atrás en el tiempo... Imagina que no hay carros, ni casas, ni celulares. Solo naturaleza. Aquí vivían los primeros habitantes del Ecuador, hace más de 5.000 años. Uno de los primeros pueblos fue el Valdivia, que hacían ollitas de barro. En la Sierra vivían los Quitus, que adoraban al sol, y en el sur, los Cañaris, que decían salir de una laguna mágica. Luego llegaron los incas desde Perú, pero apareció un nuevo peligro: barcos gigantes desde el mar. ¿Quiénes eran? Descúbrelo en el siguiente módulo.",
        },
        {
            title: "Módulo 2:  La conquista y la independencia",
            description: "Relata la conquista española, la lucha por la libertad y la Batalla de Pichincha.",
            duration: "1:04",
            audioSrc: "/Sonidos/historia2.mp3",
            transcript:
                "Los barcos venían de España.Los conquistadores tenían espadas y buscaban oro.Tomaron las tierras y por 300 años Ecuador fue parte de su imperio.Pero el 10 de agosto de 1809, un grupo en Quito gritó: '¡Queremos libertad!'.Años después, el 24 de mayo de 1822, el general Sucre ganó la Batalla de Pichincha. ¡Quito fue libre! Así nació la idea de Ecuador.",
        },
        {
            title: "Módulo 3: El Ecuador de ayer y de hoy",
            description: "Explica la formación de Ecuador como país independiente, sus regiones y diversidad cultural.",
            duration: "1:02",
            audioSrc: "/Sonidos/historia3.mp3",
            transcript:
                "Después de liberarse, Ecuador fue parte de Gran Colombia.En 1830 se volvió independiente.Tuvimos presidentes, guerras y logros, como el voto femenino.Hoy tenemos 4 regiones: Costa con playas, Sierra con volcanes, Amazonía con ríos y Galápagos con animales únicos.Somos millones hablando español, quichua y shuar. ¡Tú también eres parte de esta historia!",
        },
    ];

    const toggleTranscript = (index) => {
        setActiveIndex((prev) => (prev === index ? null : index));
    };

    useEffect(() => {
        document.title = "Historia | EduSupport";
    }, []);

    return (
        <section style={styles.container} aria-labelledby="subject-title">
            <header style={styles.pageHeader}>
                <nav aria-label="Migas de pan">
                    <ol style={styles.breadcrumb}>
                        <li style={styles.breadcrumbItem}>
                            <Link to="/dashboard" style={styles.breadcrumbLink}>
                                Inicio
                            </Link>
                        </li>
                        <li aria-current="page" style={styles.breadcrumbCurrent}>
                            Historia
                        </li>
                    </ol>
                </nav>
                <Link className="back-dashboard-link" to="/dashboard" style={styles.backButton}>
                    ← Volver al dashboard
                </Link>
                <h1 id="subject-title" style={styles.title}>Historia</h1>
            </header>
            <div style={styles.grid}>
                {modules.map((mod, index) => {
                    const isActive = activeIndex === index;
                    const transcriptTitleId = `transcript-title-historia-${index}`;
                    return (
                        <article
                            key={index}
                            style={{
                                ...styles.card,
                                ...(isActive ? styles.cardActive : {}),
                            }}
                        >
                            <h2 style={styles.cardTitle}>{mod.title}</h2>
                            <p style={styles.cardDescription}>{mod.description}</p>
                            <p style={styles.cardDuration}>
                                <strong>Duración:</strong> {mod.duration}
                            </p>

                            <audio controls style={styles.audio} aria-label={`Audio de ${mod.title}`}>
                                <source src={mod.audioSrc} type="audio/mpeg" />
                                Tu navegador no soporta el elemento de audio.
                            </audio>

                            <button
                                style={{
                                    ...styles.transcriptButton,
                                    ...(isActive ? styles.transcriptButtonActive : {}),
                                }}
                                onClick={() => {
                                    const audio = new Audio('/Sonidos/click.mp3');
                                    audio.play().catch(error => {
                                        console.error("No se pudo reproducir el sonido:", error);
                                    });
                                    // Llama a la función original toggleTranscript después de reproducir el sonido
                                    toggleTranscript(index);
                                }}
                                aria-expanded={isActive}
                                aria-controls={`transcript-${index}`}
                            >
                                {isActive ? "Ocultar transcripción" : "Ver transcripción"}
                            </button>

                            {isActive && (
                                <div
                                    id={`transcript-${index}`}
                                    role="region"
                                    aria-live="polite"
                                    aria-labelledby={transcriptTitleId}
                                    style={styles.transcriptPopup}
                                >
                                    <h3 id={transcriptTitleId} style={styles.transcriptTitle}>Transcripción</h3>
                                    <p style={styles.transcriptText}>{mod.transcript}</p>
                                </div>
                            )}
                        </article>
                    );
                })}
            </div>
        </section>
    );
}

const styles = {
    container: {
        padding: "2rem",
        fontFamily: "'Jost', sans-serif",
        background: "linear-gradient(180deg, var(--color-soft-green) 0%, var(--color-surface) 100%)",
        minHeight: "100vh",
        color: "var(--color-ink)",
    },
    title: {
        fontSize: "2.5rem",
        marginBottom: "2rem",
        textAlign: "center",
        color: "var(--color-institutional-blue)",
        textShadow: "none",
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "2rem",
        maxWidth: "1200px",
        margin: "0 auto",
    },
    breadcrumb: {
        listStyleType: "none",
        display: "flex",
        gap: "0.5rem",
        padding: 0,
        margin: 0,
        alignItems: "center",
    },
    breadcrumbItem: {
        display: "inline",
    },
    breadcrumbCurrent: {
        color: "#f2e8c4",
        fontWeight: "700",
    },
    card: {
        background: "var(--color-surface)",
        padding: "1.5rem",
        borderRadius: "16px",
        boxShadow: "0 8px 24px rgba(31,41,55,0.08)",
        color: "var(--color-ink)",
        backdropFilter: "blur(4px)",
        position: "relative",
        minHeight: "350px",
        overflow: "visible",
        transition: "box-shadow 0.3s ease, transform 0.3s ease, border-color 0.2s ease",
        border: "1px solid var(--color-border)",
    },
    cardActive: {
        boxShadow: "0 12px 36px rgba(11,107,58,0.12)",
        transform: "scale(1.03)",
        border: "1.5px solid var(--color-academic-green)",
    },
    cardTitle: {
        marginBottom: "0.75rem",
        fontWeight: "700",
        fontSize: "1.4rem",
        color: "var(--color-institutional-blue)",
    },
    cardDescription: {
        marginBottom: "1rem",
        lineHeight: "1.5",
        fontSize: "1rem",
        opacity: 0.9,
    },
    cardDuration: {
        marginBottom: "1rem",
        fontSize: "0.95rem",
        fontWeight: "600",
    },
    audio: {
        width: "100%",
        marginBottom: "1.25rem",
        borderRadius: "6px",
    },
    transcriptButton: {
        backgroundColor: "var(--color-academic-green)",
        border: "none",
        borderRadius: "8px",
        padding: "0.65rem 1.2rem",
        fontWeight: "700",
        color: "var(--color-surface)",
        cursor: "pointer",
        transition: "background-color 0.25s ease, transform 0.2s ease",
        boxShadow: "0 3px 7px rgba(11,107,58,0.18)",
    },
    transcriptButtonActive: {
        backgroundColor: "var(--color-academic-green-active)",
        transform: "scale(1.05)",
    },
    transcriptPopup: {
        position: "absolute",
        bottom: "-330px",
        left: "0",
        width: "100%",
        maxHeight: "300px",
        overflowY: "auto",
        backgroundColor: "var(--color-surface-muted)",
        borderLeft: "5px solid var(--color-academic-green)",
        borderRadius: "10px",
        color: "var(--color-ink)",
        boxShadow: "0 8px 24px rgba(31,41,55,0.12)",
        padding: "1rem",
        backdropFilter: "blur(6px)",
        zIndex: 100,
        transition: "opacity 0.3s ease",
    },
    transcriptTitle: {
        marginTop: 0,
        marginBottom: "0.5rem",
        fontWeight: "700",
    },
    transcriptText: {
        fontSize: "0.95rem",
        lineHeight: "1.4",
        whiteSpace: "pre-wrap",
    },
    pageHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        flexWrap: "wrap",
        marginBottom: "1.5rem",
        position: "relative",
    },
    backButton: {
        position: "absolute",
        left: 0,
        top: "50%",
        transform: "translateY(-50%)",
        display: "inline-block",
        backgroundColor: "var(--color-academic-green)",
        color: "var(--color-surface)",
        padding: "0.75rem 1rem",
        borderRadius: "999px",
        fontWeight: "700",
        textDecoration: "none",
        transition: "transform 0.2s ease, background-color 0.2s ease",
    },
};
