/**
 * @file HelpDialog.jsx
 * @description "About & Help" pop-up opened from the question mark button.
 * Explains how to use the ORBIT App in a few steps, links to the ORBIT
 * project website and the source code, and credits the project and its funder.
 * Text is available in English and Spanish, following the app's language setting.
 * @author Jennifer Cross with support from Claude
 * @created February 2025
 * @updated December 2026
 */

import React, { useEffect, useRef } from "react";
import { X, ExternalLink } from "lucide-react";
import styles from "../styles/HelpDialog.module.css";
import Portal from "./Portal";
import { useCustomization } from "../../context/CustomizationContext";

export const ORBIT_WEBSITE_URL = "https://sites.tufts.edu/orbit/";
export const SOURCE_CODE_URL = "https://github.com/tuftsceeo/wildcat-code";
export const NSF_GRANT_NUMBER = "DRL-2318191";

const ORBIT_FULL_NAME =
    "ORBIT (Opportunities for Robotics, Building, and Innovative Technology)";

const NSF_ACKNOWLEDGMENT = `This material is based upon work supported by the National Science Foundation under Grant No. ${NSF_GRANT_NUMBER}. Any opinions, findings, and conclusions or recommendations expressed in this material are those of the author(s) and do not necessarily reflect the views of the National Science Foundation.`;

const LEGO_TRADEMARK_NOTICE =
    "LEGO, the LEGO logo, the Minifigure, LEGO Education, the LEGO Education logo, DUPLO, the SPIKE logo, MINDSTORMS and the MINDSTORMS logo are trademarks and/or copyrights of the LEGO Group, which does not sponsor, authorize, or endorse this site.";

const TEXT = {
    en: {
        title: "ORBIT App",
        tagline: "Code your robot one step at a time",
        howTitle: "How to use it",
        steps: [
            "Connect your robot with the Bluetooth button. No robot? Wait for the “Try without robot” button.",
            "Pick a step on the left. Choose what the robot does: turn a motor or wait.",
            "Press Play to run your steps. The robot stops at the last step.",
        ],
        adults: "For teachers and families: the gear button opens settings for reading level, language, voice, number of steps and colors.",
        linksTitle: "Learn more",
        website: "ORBIT project website",
        sourceCode: "App source code on GitHub",
        newTab: "(opens in a new tab)",
        about: `${ORBIT_FULL_NAME} is a research project at the Tufts University Center for Engineering Education and Outreach (CEEO). Autistic middle school students, their IEP teams and researchers designed this app together.`,
        close: "Close",
    },
    es: {
        title: "App ORBIT",
        tagline: "Programa tu robot paso a paso",
        howTitle: "Cómo usarla",
        steps: [
            "Conecta tu robot con el botón de Bluetooth. ¿No tienes robot? Espera el botón “Try without robot” (probar sin robot).",
            "Elige un paso a la izquierda. Escoge lo que hace el robot: girar un motor o esperar.",
            "Pulsa Play para ejecutar tus pasos. El robot se detiene en el último paso.",
        ],
        adults: "Para maestros y familias: el botón del engranaje abre los ajustes de nivel de lectura, idioma, voz, número de pasos y colores.",
        linksTitle: "Más información",
        website: "Sitio web del proyecto ORBIT (en inglés)",
        sourceCode: "Código de la app en GitHub (en inglés)",
        newTab: "(se abre en una pestaña nueva)",
        about: `${ORBIT_FULL_NAME} es un proyecto de investigación del Center for Engineering Education and Outreach (CEEO) de la Universidad de Tufts. Estudiantes autistas de secundaria, sus equipos IEP e investigadores diseñaron esta app juntos.`,
        close: "Cerrar",
    },
};

/**
 * Link that opens in a new tab, with a new-tab note for screen readers
 */
const OutLink = ({ href, label, newTab }) => (
    <a
        className={styles.link}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
    >
        <span>{label}</span>
        <ExternalLink
            size={16}
            aria-hidden="true"
        />
        <span className={styles.visuallyHidden}>{newTab}</span>
    </a>
);

const HelpDialog = ({ close }) => {
    const { language } = useCustomization();
    const t = TEXT[language] || TEXT.en;
    const closeButtonRef = useRef(null);
    // Keep the latest close callback without re-running the effect below
    const closeRef = useRef(close);
    closeRef.current = close;

    // Focus the close button once when the dialog opens, and close on Escape
    useEffect(() => {
        if (closeButtonRef.current) closeButtonRef.current.focus();
        const handleKeyDown = (e) => {
            if (e.key === "Escape") closeRef.current();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    return (
        <Portal>
            <div
                className={styles.backdrop}
                onClick={close}
            >
                <div
                    className={styles.dialog}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="help-dialog-title"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        ref={closeButtonRef}
                        className={styles.closeButton}
                        onClick={close}
                        aria-label={t.close}
                    >
                        <X
                            size={24}
                            aria-hidden="true"
                        />
                    </button>

                    <header className={styles.header}>
                        <h2
                            id="help-dialog-title"
                            className={styles.dialogTitle}
                        >
                            {t.title}
                        </h2>
                        <p className={styles.tagline}>{t.tagline}</p>
                    </header>

                    <section className={styles.section}>
                        <h3 className={styles.sectionTitle}>{t.howTitle}</h3>
                        <ol className={styles.steps}>
                            {t.steps.map((step, i) => (
                                <li
                                    key={i}
                                    className={styles.step}
                                >
                                    <span
                                        className={styles.stepNumber}
                                        aria-hidden="true"
                                    >
                                        {i + 1}
                                    </span>
                                    <span>{step}</span>
                                </li>
                            ))}
                        </ol>
                        <p className={styles.note}>{t.adults}</p>
                    </section>

                    <section className={styles.section}>
                        <h3 className={styles.sectionTitle}>{t.linksTitle}</h3>
                        <ul className={styles.links}>
                            <li>
                                <OutLink
                                    href={ORBIT_WEBSITE_URL}
                                    label={t.website}
                                    newTab={t.newTab}
                                />
                            </li>
                            <li>
                                <OutLink
                                    href={SOURCE_CODE_URL}
                                    label={t.sourceCode}
                                    newTab={t.newTab}
                                />
                            </li>
                        </ul>
                    </section>

                    <footer className={styles.credits}>
                        <p>{t.about}</p>
                        <p
                            className={styles.funding}
                            lang="en"
                        >
                            {NSF_ACKNOWLEDGMENT}
                        </p>
                        <p
                            className={styles.funding}
                            lang="en"
                        >
                            {LEGO_TRADEMARK_NOTICE}
                        </p>
                    </footer>
                </div>
            </div>
        </Portal>
    );
};

export default HelpDialog;
