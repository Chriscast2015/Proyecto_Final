import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './AccessibilityConfig.css';

export default function AccessibilityConfig({
    onClose,
    accessibilitySettings,
    onSaveAccessibilitySettings,
    initialFocusRef,
}) {
    const [selectedSize, setSelectedSize] = useState(accessibilitySettings.fontSize || 'normal');
    const [highContrast, setHighContrast] = useState(accessibilitySettings.highContrast || false);
    const dialogRef = useRef(null);
    const closeButtonRef = useRef(null);

    const settings = useMemo(
        () => ({ fontSize: selectedSize, highContrast }),
        [selectedSize, highContrast]
    );

    const handleCancel = useCallback(() => {
        onClose();
        if (initialFocusRef?.current) {
            initialFocusRef.current.focus();
        }
    }, [initialFocusRef, onClose]);

    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                handleCancel();
                return;
            }

            if (event.key !== 'Tab') {
                return;
            }

            const dialog = dialogRef.current;
            if (!dialog) {
                return;
            }

            const focusableElements = Array.from(
                dialog.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                )
            ).filter((element) => !element.hasAttribute('disabled'));

            if (!focusableElements.length) {
                return;
            }

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (event.shiftKey) {
                if (document.activeElement === firstElement) {
                    event.preventDefault();
                    lastElement.focus();
                }
            } else if (document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        if (closeButtonRef.current) {
            closeButtonRef.current.focus();
        }

        return () => {
            document.body.style.overflow = originalOverflow;
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleCancel]);

    const handleSave = () => {
        onSaveAccessibilitySettings(settings);
        onClose();
        if (initialFocusRef?.current) {
            initialFocusRef.current.focus();
        }
    };

    const handleBackdropClick = (event) => {
        if (event.target === event.currentTarget) {
            handleCancel();
        }
    };

    const textOptions = [
        { id: 'normal', label: 'Normal' },
        { id: 'grande', label: 'Grande' },
        { id: 'extra', label: 'Extra grande' },
    ];

    return (
        <div className="accessibility-overlay" role="presentation" onClick={handleBackdropClick}>
            <section
                className="accessibility-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="accessibility-dialog-title"
                aria-describedby="accessibility-dialog-description"
                id="accessibility-config"
                ref={dialogRef}
            >
                <div className="accessibility-header">
                    <h2 id="accessibility-dialog-title">Preferencias de accesibilidad visual</h2>
                    <button
                        type="button"
                        className="close-btn"
                        aria-label="Cerrar panel de accesibilidad"
                        onClick={handleCancel}
                        ref={closeButtonRef}
                    >
                        ✖
                    </button>
                </div>

                <p className="accessibility-description" id="accessibility-dialog-description">
                    Elige el tamaño de texto y activa alto contraste para mejorar la legibilidad.
                </p>

                <fieldset className="accessibility-fieldset">
                    <legend>Tamaño de texto</legend>
                    <div className="accessibility-options">
                        {textOptions.map((option) => (
                            <label key={option.id} className="option-label">
                                <input
                                    type="radio"
                                    name="fontSize"
                                    value={option.id}
                                    checked={selectedSize === option.id}
                                    onChange={() => setSelectedSize(option.id)}
                                />
                                <span>{option.label}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <fieldset className="accessibility-fieldset">
                    <legend>Contraste</legend>
                    <label className="option-label toggle-label">
                        <input
                            type="checkbox"
                            checked={highContrast}
                            onChange={() => setHighContrast((value) => !value)}
                        />
                        <span>Alto contraste</span>
                    </label>
                </fieldset>

                <div className="accessibility-actions">
                    <button type="button" className="save-btn" onClick={handleSave}>
                        Guardar preferencia
                    </button>
                    <button type="button" className="secondary-btn" onClick={handleCancel}>
                        Cancelar
                    </button>
                </div>
            </section>
        </div>
    );
}
