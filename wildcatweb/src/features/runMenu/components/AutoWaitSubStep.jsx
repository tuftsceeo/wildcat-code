/**
 * @file AutoWaitSubStep.jsx
 * @description The pause after an action step when Settings > Sense > "Wait
 * after each action" is on. Drawn in the Run Menu as a small indented WAIT
 * row joined to its step. Tapping it opens − / + to change that one pause.
 * It is not a step: NEXT and the step arrows go past it.
 */

import React, { useState } from "react";
import { Timer, Minus, Plus, Check } from "lucide-react";
import { useCustomization } from "../../../context/CustomizationContext";
import { displayGroup } from "../../settings/utils/displayOptions";
import styles from "../styles/AutoWaitSubStep.module.css";

const MAX_DOTS = 10;

/**
 * @component
 * @param {Object} props
 * @param {number} props.stepNumber - The action step's number (1-based)
 * @param {number} props.seconds - Length of this pause
 * @param {Function} props.onChange - Called with the new number of seconds
 * @param {boolean} [props.disabled] - No changes (running, or a mission)
 */
const AutoWaitSubStep = ({ stepNumber, seconds, onChange, disabled = false }) => {
    const [open, setOpen] = useState(false);
    const { displayOptions } = useCustomization();
    const { display, max } = displayGroup(displayOptions, "time");
    const unit = seconds === 1 ? "second" : "seconds";
    const showDots = display === "dots" && seconds <= MAX_DOTS;
    const isOpen = open && !disabled;

    return (
        <div className={styles.subStep}>
            <span className={styles.connector} aria-hidden="true" />
            <div className={`${styles.box} ${isOpen ? styles.boxOpen : ""}`}>
                <button
                    type="button"
                    className={styles.toggle}
                    onClick={() => setOpen(!open)}
                    disabled={disabled}
                    aria-expanded={isOpen}
                    aria-label={`Pause after step ${stepNumber}: ${seconds} ${unit}. ${isOpen ? "Close" : "Change"}`}
                >
                    <Timer className={styles.icon} aria-hidden="true" />
                    <span className={styles.word}>WAIT</span>
                    <span className={styles.number}>{seconds}</span>
                    {isOpen && <Check className={styles.icon} aria-hidden="true" />}
                </button>

                {isOpen && (
                    <div className={styles.adjust}>
                        <button
                            type="button"
                            className={styles.adjustButton}
                            onClick={() => onChange(seconds - 1)}
                            disabled={seconds <= 1}
                            aria-label="Shorter pause"
                        >
                            <Minus className={styles.icon} aria-hidden="true" />
                        </button>
                        <span
                            className={styles.value}
                            role="status"
                            aria-label={`${seconds} ${unit}`}
                        >
                            {showDots && (
                                <span className={styles.dots} aria-hidden="true">
                                    {Array.from({ length: seconds }).map((_, index) => (
                                        <span key={index} className={styles.dot} />
                                    ))}
                                </span>
                            )}
                            <span aria-hidden="true">{seconds}</span>
                        </span>
                        <button
                            type="button"
                            className={styles.adjustButton}
                            onClick={() => onChange(seconds + 1)}
                            disabled={seconds >= max}
                            aria-label="Longer pause"
                        >
                            <Plus className={styles.icon} aria-hidden="true" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AutoWaitSubStep;
