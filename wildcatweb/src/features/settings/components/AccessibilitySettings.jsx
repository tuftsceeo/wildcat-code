/**
 * @file AccessibilitySettings.jsx
 * @description The More tab: motion, undo, color choices and sound effects,
 * laid out as a grid of cards with switches (Group G).
 * @author Jennifer Cross with support from Claude
 */

import React, { useRef, useState } from "react";
import { 
    MousePointerClick,
    Sliders,
    CheckCircle2,
    AlertCircle,
    RotateCcw,
    CircleArrowLeft,
} from "lucide-react";
import Portal from "../../../common/components/Portal";
import modalStyles from "../../../common/styles/UnsavedChangesModal.module.css";
import { useCustomization } from "../../../context/CustomizationContext";
import styles from "../styles/AccessibilitySettings.module.css";
import rowStyles from "../styles/ActionSettings.module.css";
import { SwitchRow } from "./SenseSettings";
import { Segmented } from "./StepDisplayOptions";

// Import sound effects
import bubbleSound from "../../../assets/sounds/click.mp3";
import dialSound from "../../../assets/sounds/dial.mp3";
import popSound from "../../../assets/sounds/close.mp3";
import bloopSound from "../../../assets/sounds/success.mp3";
import voopSound from "../../../assets/sounds/error.mp3";

// Simplify colors (#33): one switch per merge
const COLOR_CHOICES = [
    { key: "blues", label: "Simplify Blues", description: "Light Blue and Teal count as Blue." },
    { key: "pinkRed", label: "Simplify Pink and Red", description: "Pink counts as Red." },
    { key: "orangeYellow", label: "Simplify Orange and Yellow", description: "Orange counts as Yellow." },
];

// Undo (#39) choices
const UNDO_CHOICES = [
    { value: "off", label: "Off" },
    { value: "undo", label: "Undo" },
    { value: "redo", label: "Undo and Redo" },
];

/**
 * Confirm step for "Reset all settings" (Group I), in the
 * UnsavedChangesModal style. Escape or Cancel closes it.
 */
const ResetSettingsModal = ({ onConfirm, onCancel }) => (
    <Portal>
        <div
            className={modalStyles.overlay}
            onKeyDown={(e) => {
                if (e.key === "Escape") onCancel();
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-settings-title"
            aria-describedby="reset-settings-message"
        >
            <div className={modalStyles.modalContainer}>
                <div className={modalStyles.header}>
                    <RotateCcw className={modalStyles.workIcon} aria-hidden="true" />
                    <h2 id="reset-settings-title" className={modalStyles.title}>
                        Reset all settings?
                    </h2>
                </div>
                <div className={modalStyles.content}>
                    <p id="reset-settings-message" className={modalStyles.message}>
                        This puts every setting back to the defaults. Reading level: Intermediate.
                    </p>
                    <p className={modalStyles.submessage}>
                        Your code steps stay the same.
                    </p>
                </div>
                <div className={modalStyles.actions}>
                    <button
                        className={`${modalStyles.actionButton} ${modalStyles.saveButton} ${modalStyles.primaryAction}`}
                        onClick={onConfirm}
                    >
                        <RotateCcw className={modalStyles.buttonIcon} aria-hidden="true" />
                        Reset settings
                    </button>
                    <div className={modalStyles.secondaryActions}>
                        <button
                            className={`${modalStyles.actionButton} ${modalStyles.cancelButton} ${modalStyles.secondaryAction}`}
                            onClick={onCancel}
                            autoFocus
                        >
                            <CircleArrowLeft className={modalStyles.buttonIcon} aria-hidden="true" />
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Portal>
);

const AccessibilitySettings = () => {
    const {
        volume,
        setVolume,
        reduceSound,
        setReduceSound,
        reduceMotion,
        setReduceMotion,
        littleAnimations,
        setLittleAnimations,
        simplifyColors,
        setSimplifyColors,
        undoMode,
        setUndoMode,
        resetSettings,
    } = useCustomization();

    // Reset all settings (Group I)
    const [confirmReset, setConfirmReset] = useState(false);
    const [resetDone, setResetDone] = useState(false);

    // State for sound playback
    const [playingSound, setPlayingSound] = React.useState(null);

    // Audio refs for sound effects
    const bubbleAudio = useRef(new Audio(bubbleSound));
    const dialAudio = useRef(new Audio(dialSound));
    const popAudio = useRef(new Audio(popSound));
    const bloopAudio = useRef(new Audio(bloopSound));
    const voopAudio = useRef(new Audio(voopSound));

    // Effect to update volume on all sound effects
    React.useEffect(() => {
        const sounds = [bubbleAudio, dialAudio, popAudio, bloopAudio, voopAudio];
        sounds.forEach(sound => {
            sound.current.volume = volume / 100;
        });
    }, [volume]);

    // Function to play sound effect
    const playSound = (soundRef, isLongSound = false) => {
        if (reduceSound) return;
        
        // If a sound is already playing, stop it
        if (playingSound) {
            playingSound.current.pause();
            playingSound.current.currentTime = 0;
        }
        
        // Reset the new sound to start
        soundRef.current.currentTime = 0;
        soundRef.current.play().catch(error => {
            console.warn("Error playing sound:", error);
        });
        
        // For longer sounds, automatically stop after 2 seconds
        if (isLongSound) {
            setTimeout(() => {
                soundRef.current.pause();
                soundRef.current.currentTime = 0;
            }, 2000);
        }
    };

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>More Settings</h2>

            <div className={styles.grid}>
                {/* Animation Controls */}
                <section className={styles.section}>
                    <h3 className={styles.sectionTitle}>Motion</h3>
                    <div className={rowStyles.optionList}>
                        <SwitchRow
                            id="reduce-motion"
                            name="Reduce motion"
                            hint="Turns off or tones down animations and transitions."
                            isOn={reduceMotion}
                            onToggle={() => setReduceMotion(!reduceMotion)}
                        />
                        <SwitchRow
                            id="little-animations"
                            name="Little animations"
                            hint={
                                reduceMotion
                                    ? "Off while Reduce motion is on."
                                    : "A short animation plays once when a choice is tapped, like the button dipping or the motor spinning."
                            }
                            isOn={littleAnimations && !reduceMotion}
                            lockText={reduceMotion ? "Off while Reduce motion is on." : undefined}
                            onToggle={() => {
                                if (!reduceMotion) setLittleAnimations(!littleAnimations);
                            }}
                        />
                    </div>
                </section>

                {/* Undo (#39) */}
                <section className={styles.section}>
                    <h3 className={styles.sectionTitle}>Undo</h3>
                    <Segmented
                        name="undoMode"
                        legend="Students can undo their last 5 changes to the program."
                        choices={UNDO_CHOICES}
                        value={undoMode}
                        onChange={setUndoMode}
                    />
                </section>

                {/* Color Choices (#33) */}
                <section className={styles.section}>
                    <h3 className={styles.sectionTitle}>Color Choices</h3>
                    <div className={rowStyles.optionList}>
                        {COLOR_CHOICES.map(({ key, label, description }) => (
                            <SwitchRow
                                key={key}
                                id={`simplify-${key}`}
                                name={label}
                                hint={description}
                                isOn={!!simplifyColors[key]}
                                onToggle={() =>
                                    setSimplifyColors({
                                        ...simplifyColors,
                                        [key]: !simplifyColors[key],
                                    })
                                }
                            />
                        ))}
                    </div>
                </section>

                {/* Sound Controls */}
                <section className={styles.section}>
                    <h3 className={styles.sectionTitle}>Sound Effects</h3>
                    <div className={rowStyles.optionList}>
                        <SwitchRow
                            id="reduce-sound"
                            name="Reduce sound effects"
                            hint="Turns off or tones down the sound effects."
                            isOn={reduceSound}
                            onToggle={() => setReduceSound(!reduceSound)}
                        />
                    </div>

                    <label className={styles.volumeLabel}>
                        Sound effects volume
                        <div className={styles.volumeControl}>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={volume}
                                onChange={(e) => setVolume(Number(e.target.value))}
                                className={styles.range}
                                disabled={reduceSound}
                            />
                            <span className={styles.volumeValue}>{volume}%</span>
                        </div>
                    </label>

                    {/* Sound Preview */}
                    <div className={styles.soundPreview}>
                        <h4 className={styles.previewTitle}>Preview sound effects</h4>

                        <div className={styles.previewButtons}>
                            <button
                                className={styles.previewButton}
                                onClick={() => playSound(bubbleAudio)}
                                disabled={reduceSound}
                                aria-label="Play high-pitched click sound"
                            >
                                <MousePointerClick size={20} />
                            </button>
                            <button
                                className={styles.previewButton}
                                onClick={() => playSound(popAudio)}
                                disabled={reduceSound}
                                aria-label="Play low-pitched click sound"
                            >
                                <MousePointerClick size={20} className={styles.lowPitch} />
                            </button>
                            <button
                                className={styles.previewButton}
                                onClick={() => playSound(dialAudio, true)}
                                disabled={reduceSound}
                                aria-label="Play dial/slider sound"
                            >
                                <Sliders size={20} />
                            </button>
                            <button
                                className={styles.previewButton}
                                onClick={() => playSound(bloopAudio)}
                                disabled={reduceSound}
                                aria-label="Play success sound"
                            >
                                <CheckCircle2 size={20} />
                            </button>
                            <button
                                className={styles.previewButton}
                                onClick={() => playSound(voopAudio, true)}
                                disabled={reduceSound}
                                aria-label="Play error sound"
                            >
                                <AlertCircle size={20} />
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            {/* Reset all settings (Group I): settings only, code steps stay */}
            <div className={styles.resetRow}>
                <button
                    type="button"
                    className={styles.resetButton}
                    onClick={() => {
                        setResetDone(false);
                        setConfirmReset(true);
                    }}
                >
                    <RotateCcw size={18} aria-hidden="true" />
                    Reset all settings
                </button>
                <p className={styles.resetStatus} role="status">
                    {resetDone ? "Settings are back to the defaults." : ""}
                </p>
            </div>

            {confirmReset && (
                <ResetSettingsModal
                    onConfirm={() => {
                        resetSettings();
                        setConfirmReset(false);
                        setResetDone(true);
                    }}
                    onCancel={() => setConfirmReset(false)}
                />
            )}
        </div>
    );
};

export default AccessibilitySettings; 