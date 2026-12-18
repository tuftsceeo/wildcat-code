/**
 * @file ReadingLevelSettings.jsx
 * @description Reading level, and the words on the steps. Each level is a
 * preset for the word settings below it (readingPresets.js). Choosing a level
 * applies its preset; if the teacher changed any of them, a warning bar asks
 * first. A changed setting marks the level "(custom)".
 * @author Jennifer Cross with support from Claude
 */

import React, { useEffect, useRef, useState } from "react";
import { useCustomization } from "../../../context/CustomizationContext";
import { applyReadingPreset, presetDifferences } from "../utils/readingPresets";
import { DisplayControls, READING_WORD_CARDS } from "./StepDisplayOptions";
import { COMPLEXITY_LEVELS } from "../../../translations/loader";
import { generateDescription } from "../../../code-generation/InstructionDescriptionGenerator";
import styles from "../styles/ReadingLevelSettings.module.css";

/**
 * Reading level configuration options with live preview
 *
 * @component
 * @returns {JSX.Element} Reading level settings panel
 */
const ReadingLevelSettings = () => {
    // Get current settings from context
    const { readingLevel, setReadingLevel, language, displayOptions, setDisplayOptions } = useCustomization();
    // A level waiting for the teacher to confirm (it would replace custom choices)
    const [pendingLevel, setPendingLevel] = useState(null);
    const confirmRef = useRef(null);
    const customCount = presetDifferences(displayOptions, readingLevel).length;
    const levelName = (id) => COMPLEXITY_LEVELS[id]?.name[language] || COMPLEXITY_LEVELS[id]?.name.en || id;

    useEffect(() => {
        if (pendingLevel) confirmRef.current?.focus();
    }, [pendingLevel]);

    // Sample instructions for preview
    const sampleMotorInstruction = {
        type: "action",
        subtype: "motor",
        configuration: {
            port: "A",
            speed: 1000, // Fast clockwise
        },
    };

    const sampleTimerInstruction = {
        type: "input",
        subtype: "time",
        configuration: {
            seconds: 3,
        },
    };

    /** Set the level and its preset */
    const applyLevel = (level) => {
        setReadingLevel(level);
        setDisplayOptions(applyReadingPreset(displayOptions, level));
        setPendingLevel(null);
    };

    /**
     * Tap on a level: apply it, or ask first if that would replace custom
     * choices (also when tapping the current level to reset it)
     *
     * @param {string} level - The selected reading level ID
     */
    const handleLevelSelect = (level) => {
        if (customCount > 0) setPendingLevel(level);
        else applyLevel(level);
    };

    // Extract complexity levels into array for rendering
    const complexityLevelsArray = Object.values(COMPLEXITY_LEVELS);

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>
                {language === "es" ? "Nivel de Lectura" : "Reading Level"}
            </h2>

            <div className={styles.optionsContainer}>
                {complexityLevelsArray.map((level) => (
                    <button
                        key={level.id}
                        className={`${styles.optionButton} ${
                            readingLevel === level.id ? styles.activeOption : ""
                        }`}
                        onClick={() => handleLevelSelect(level.id)}
                        aria-pressed={readingLevel === level.id}
                        aria-label={
                            language === "es"
                                ? `Nivel de lectura: ${level.name.es || level.name.en}`
                                : `${level.name.en} reading level`
                        }
                    >
                        <div className={styles.optionIcon}>
                            {React.createElement(level.icon, {
                                className: styles.complexityIcon,
                                'aria-hidden': 'true'
                            })}
                        </div>
                        <span className={styles.optionLabel}>
                            {level.name[language] || level.name.en}
                        </span>
                    </button>
                ))}
            </div>

            {pendingLevel && (
                <div
                    className={styles.warningBar}
                    role="alert"
                >
                    <span className={styles.warningText}>
                        {levelName(pendingLevel)} will replace {customCount} custom{" "}
                        {customCount === 1 ? "choice" : "choices"}.
                    </span>
                    <span className={styles.warningButtons}>
                        <button
                            ref={confirmRef}
                            type="button"
                            className={`${styles.warningButton} ${styles.warningConfirm}`}
                            onClick={() => applyLevel(pendingLevel)}
                        >
                            Change
                        </button>
                        <button
                            type="button"
                            className={styles.warningButton}
                            onClick={() => setPendingLevel(null)}
                        >
                            Cancel
                        </button>
                    </span>
                </div>
            )}

            <div className={styles.description}>
                {COMPLEXITY_LEVELS[readingLevel]?.description[language] ||
                    COMPLEXITY_LEVELS[readingLevel]?.description.en}
            </div>

            <section
                className={styles.wordSection}
                aria-labelledby="reading-words-title"
            >
                <h3
                    id="reading-words-title"
                    className={styles.wordTitle}
                >
                    Words on the steps:{" "}
                    <span className={styles.wordLevel}>
                        {levelName(readingLevel)}
                        {customCount > 0 && " (custom)"}
                    </span>
                </h3>
                <div className={styles.wordGrid}>
                    {READING_WORD_CARDS.map(({ title, controls }) => (
                        <div
                            key={title}
                            className={styles.wordCard}
                        >
                            <h4 className={styles.wordCardTitle}>{title}</h4>
                            <DisplayControls
                                controls={controls}
                                label={`${title} words`}
                                plain
                            />
                        </div>
                    ))}
                </div>
            </section>

            {/* <div className={styles.previewContainer}>
                <div className={styles.previewTitle}>
                    {language === "es" ? "Vista Previa:" : "Preview:"}
                </div>
                <div className={styles.previewContent}>
                    <div className={styles.previewInstruction}>
                        {generateDescription(
                            sampleMotorInstruction,
                            language,
                            readingLevel,
                        )}
                    </div>
                    <div className={styles.previewInstruction}>
                        {generateDescription(
                            sampleTimerInstruction,
                            language,
                            readingLevel,
                        )}
                    </div>
                </div> 
                <div className={styles.previewNote}>
                    {language === "es"
                        ? "Así es como aparecerán las instrucciones en la aplicación"
                        : "This is how instructions will appear in the app"}
                </div>
            </div> */}
        </div>
    );
};

export default ReadingLevelSettings;
