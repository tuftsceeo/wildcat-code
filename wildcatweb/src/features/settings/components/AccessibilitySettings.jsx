/**
 * @file AccessibilitySettings.jsx
 * @description Settings panel for accessibility controls including animation and sound preferences.
 * @author Jennifer Cross with support from Claude
 */

import React, { useRef } from "react";
import { 
    MousePointerClick,
    Sliders,
    CheckCircle2,
    AlertCircle
} from "lucide-react";
import { useCustomization } from "../../../context/CustomizationContext";
import { displayGroup, setDisplayOption } from "../utils/displayOptions";
import styles from "../styles/AccessibilitySettings.module.css";

// Import sound effects
import bubbleSound from "../../../assets/sounds/click.mp3";
import dialSound from "../../../assets/sounds/dial.mp3";
import popSound from "../../../assets/sounds/close.mp3";
import bloopSound from "../../../assets/sounds/success.mp3";
import voopSound from "../../../assets/sounds/error.mp3";

// Simplify colors (#33): one checkbox per merge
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

const AccessibilitySettings = () => {
    const {
        volume,
        setVolume,
        reduceSound,
        setReduceSound,
        reduceMotion,
        setReduceMotion,
        simplifyColors,
        setSimplifyColors,
        undoMode,
        setUndoMode,
        displayOptions,
        setDisplayOptions,
    } = useCustomization();
    const labels = displayGroup(displayOptions, "labels");
    const setLabel = (key, value) => setDisplayOptions(setDisplayOption(displayOptions, "labels", key, value));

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
            <h2 className={styles.title}>Accessibility Settings</h2>
            
            {/* Animation Controls */}
            <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Animation Controls</h3>
                
                <div className={styles.setting}>
                    <label className={styles.label}>
                        <input
                            type="checkbox"
                            checked={reduceMotion}
                            onChange={(e) => setReduceMotion(e.target.checked)}
                            className={styles.checkbox}
                        />
                        Reduce Motion
                    </label>
                    <p className={styles.description}>
                        Disables or reduces animations and transitions
                    </p>
                </div>
            </section>

            {/* Color Choices (#33) */}
            <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Color Choices</h3>
                {COLOR_CHOICES.map(({ key, label, description }) => (
                    <div className={styles.setting} key={key}>
                        <label className={styles.label}>
                            <input
                                type="checkbox"
                                checked={simplifyColors[key]}
                                onChange={(e) =>
                                    setSimplifyColors({
                                        ...simplifyColors,
                                        [key]: e.target.checked,
                                    })
                                }
                                className={styles.checkbox}
                            />
                            {label}
                        </label>
                        <p className={styles.description}>{description}</p>
                    </div>
                ))}
            </section>

            {/* Labels: less text by default */}
            <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Labels</h3>
                <div
                    role="radiogroup"
                    aria-label="Port names"
                >
                    {[
                        { value: "port", label: "PORT and the letter (PORT A)" },
                        { value: "full", label: "Full names (MOTOR A)" },
                    ].map(({ value, label }) => (
                        <div
                            className={styles.setting}
                            key={value}
                        >
                            <label className={styles.label}>
                                <input
                                    type="radio"
                                    name="portNames"
                                    value={value}
                                    checked={labels.portNames === value}
                                    onChange={() => setLabel("portNames", value)}
                                    className={styles.checkbox}
                                />
                                {label}
                            </label>
                        </div>
                    ))}
                </div>
                <p className={styles.description}>The letter matches the one printed beside each port on the hub.</p>
                <div className={styles.setting}>
                    <label className={styles.label}>
                        <input
                            type="checkbox"
                            checked={labels.captions}
                            onChange={(e) => setLabel("captions", e.target.checked)}
                            className={styles.checkbox}
                        />
                        Show captions
                    </label>
                    <p className={styles.description}>
                        Words such as “WAIT FOR”, “TO” and “HUB LIGHT” on the dashboards and in the step picture. Values such as angles and color
                        names have their own settings in the Actions and Sense tabs. Step names in the program list are set in the Steps tab
                        (Use Command Labels).
                    </p>
                </div>
            </section>

            {/* Undo (#39) */}
            <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Undo</h3>
                <div role="radiogroup" aria-label="Undo">
                    {UNDO_CHOICES.map(({ value, label }) => (
                        <div className={styles.setting} key={value}>
                            <label className={styles.label}>
                                <input
                                    type="radio"
                                    name="undoMode"
                                    value={value}
                                    checked={undoMode === value}
                                    onChange={() => setUndoMode(value)}
                                    className={styles.checkbox}
                                />
                                {label}
                            </label>
                        </div>
                    ))}
                </div>
                <p className={styles.description}>
                    Students can undo their last 5 changes to the program.
                </p>
            </section>

            {/* Sound Controls */}
            <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Sound Controls</h3>
                
                <div className={styles.setting}>
                    <label className={styles.label}>
                        <input
                            type="checkbox"
                            checked={reduceSound}
                            onChange={(e) => setReduceSound(e.target.checked)}
                            className={styles.checkbox}
                        />
                        Reduce Sound Effects
                    </label>
                    <p className={styles.description}>
                        Disables or reduces sound effects
                    </p>
                </div>

                <div className={styles.setting}>
                    <label className={styles.label}>
                        Sound Effects Volume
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
                </div>

                {/* Sound Preview */}
                <div className={styles.soundPreview}>
                    <h4 className={styles.previewTitle}>Preview Sound Effects</h4>
                    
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
    );
};

export default AccessibilitySettings; 