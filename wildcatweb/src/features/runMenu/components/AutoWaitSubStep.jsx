/**
 * @file AutoWaitSubStep.jsx
 * @description The pause after an action step when Settings > Actions > "Wait
 * after each action" is on. Drawn in the Run Menu as a small indented WAIT
 * row joined to its step. Tapping it opens − / + to change that one pause,
 * and ✕ to delete it (0 seconds: no pause). A deleted pause leaves a faint
 * "+ WAIT" that brings back the default. It is not a step: NEXT and the step
 * arrows go past it.
 */

import React, { useEffect, useRef, useState } from "react";
import { Timer, Minus, Plus, Check, X } from "lucide-react";
import { useCustomization } from "../../../context/CustomizationContext";
import { displayGroup } from "../../settings/utils/displayOptions";
import styles from "../styles/AutoWaitSubStep.module.css";
import useDotAnimation from "../../../common/hooks/useDotAnimation";

const MAX_DOTS = 10;

/**
 * @component
 * @param {Object} props
 * @param {number} props.stepNumber - The action step's number (1-based)
 * @param {number} props.seconds - Length of this pause; 0 = deleted
 * @param {Function} props.onChange - Called with the new number of seconds,
 *   0 to delete the pause, or null to bring back the default
 * @param {boolean} [props.disabled] - No changes (running, or a mission)
 */
const AutoWaitSubStep = ({ stepNumber, seconds, onChange, disabled = false }) => {
    const [open, setOpen] = useState(false);
    // After delete or add, keep the keyboard focus on what replaced the button
    const focusAfter = useRef(null);
    const toggleRef = useRef(null);
    const addRef = useRef(null);
    useEffect(() => {
        if (focusAfter.current === "add") addRef.current?.focus();
        if (focusAfter.current === "toggle") toggleRef.current?.focus();
        focusAfter.current = null;
    }, [seconds]);
    const { displayOptions } = useCustomization();
    const { display, max } = displayGroup(displayOptions, "time");
    const unit = seconds === 1 ? "second" : "seconds";
    const showDots = display === "dots" && seconds <= MAX_DOTS;
    const isOpen = open && !disabled;

    // Micro-animation: dots fill in when the box opens, + pops one in, - shrinks one away
    const dotAnim = useDotAnimation(seconds, isOpen && showDots);
    const leavingDot = dotAnim.leaving && seconds + 1 <= MAX_DOTS;
    const dotClass = (index) => {
        if (dotAnim.kind === "fill") return styles.playFill;
        if (dotAnim.kind === "add" && index === seconds - 1) return styles.playPop;
        return "";
    };

    if (seconds === 0) {
        // Deleted: a faint spot to add it back (nothing at all while running)
        if (disabled) return null;
        return (
            <div className={styles.subStep}>
                <span className={`${styles.connector} ${styles.connectorFaint}`} aria-hidden="true" />
                <button
                    ref={addRef}
                    type="button"
                    className={styles.addButton}
                    onClick={() => {
                        focusAfter.current = "toggle";
                        setOpen(false);
                        onChange(null);
                    }}
                    aria-label={`Add a pause after step ${stepNumber}`}
                >
                    <Plus className={styles.icon} aria-hidden="true" />
                    <span className={styles.word}>WAIT</span>
                </button>
            </div>
        );
    }

    return (
        <div className={styles.subStep}>
            <span className={styles.connector} aria-hidden="true" />
            <div className={`${styles.box} ${isOpen ? styles.boxOpen : ""}`}>
                <div className={styles.header}>
                <button
                    ref={toggleRef}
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
                    <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => {
                            focusAfter.current = "add";
                            setOpen(false);
                            onChange(0);
                        }}
                        aria-label={`Delete the pause after step ${stepNumber}`}
                    >
                        <X className={styles.icon} aria-hidden="true" />
                    </button>
                )}
                </div>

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
                                        <span
                                            key={`${index}-${dotAnim.key}`}
                                            className={`${styles.dot} ${dotClass(index)}`}
                                            style={
                                                dotAnim.kind === "fill"
                                                    ? { animationDelay: `${dotAnim.delay(index)}ms` }
                                                    : undefined
                                            }
                                        />
                                    ))}
                                    {leavingDot && (
                                        <span
                                            key={`leaving-${dotAnim.key}`}
                                            className={`${styles.dot} ${styles.playShrink}`}
                                        />
                                    )}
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
