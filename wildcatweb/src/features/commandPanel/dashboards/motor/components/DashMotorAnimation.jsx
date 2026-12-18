/**
 * @file DashMotorAnimation.jsx
 * @description Specialized motor animation component for motor dashboard display.
 * Duplicated from MotorAnimation.jsx to maintain compatibility with existing code.
 * Only changes scaling and masking for dashboard context.
 * @author Jennifer Cross with support from Claude
 */

import React from "react";
import styles from "../styles/DashMotorAnimation.module.css";
import {
    validateSpeed,
    getSpeedDescription,
    getAnimationDuration,
    isClockwise
} from "../utils/motorSpeedUtils";

/** Micro-animation (Group H): the tap spin lasts this long, then the face rests */
const SPIN_MS = 560;

/**
 * Specialized motor animation for dashboard display
 *
 * @component
 * @param {Object} props - Component props
 * @param {number} props.speed - Speed value (-1000 to 1000)
 * @param {boolean} props.active - Whether the animation is active
 * @param {string} props.port - Motor port identifier
 * @param {number} [props.playKey] - Micro-animation (Group H). When given, the
 *   face no longer spins nonstop: it rests, and each play (key above 0) spins it
 *   once at the chosen speed and direction, then it coasts to a stop
 * @returns {JSX.Element} Motor animation visualization
 */
const DashMotorAnimation = ({ speed = 0, active = true, port = "A", playKey }) => {
    // Validate the speed value
    const validatedSpeed = validateSpeed(speed);

    // Get speed description
    const { level, direction } = getSpeedDescription(validatedSpeed);

    // Calculate animation duration based on speed
    const animationDuration = getAnimationDuration(validatedSpeed);
    
    // Determine direction
    const clockwise = isClockwise(validatedSpeed);

    // CSS classes for animation
    const playOnce = playKey !== undefined;
    const shouldAnimate = active && validatedSpeed !== 0;
    const spinning = playOnce && shouldAnimate && playKey > 0;

    // Tap spin: the turn the face would make in SPIN_MS at the chosen speed
    // (snail slow, rabbit fast), signed by direction; ease-out makes it coast
    const periodMs = parseFloat(animationDuration) * 1000 || 1;
    const spinTurn = Math.round((360 * SPIN_MS) / periodMs) * (clockwise ? 1 : -1);

    const rotorClasses = [
        styles.motorRotor,
        playOnce
            ? spinning
                ? styles.playSpin
                : ""
            : shouldAnimate
            ? clockwise
                ? styles.clockwise
                : styles.counterclockwise
            : "",
    ]
        .filter(Boolean)
        .join(" ");

    // Status overlay classes (showing speed with glow effect)
    const glowClasses = [
        styles.glowEffect,
        level === "fast"
            ? styles.fastGlow
            : level === "medium"
            ? styles.mediumGlow
            : level === "slow"
            ? styles.slowGlow
            : "",
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <div className={styles.motorAnimation}>
            {/* Static border */}
            <div className={styles.motorBorder}>
                {/* Rotating motor center */}
                <div
                    key={spinning ? `spin-${playKey}` : "rotor"}
                    className={rotorClasses}
                    style={
                        playOnce
                            ? { "--spin-turn": `${spinTurn}deg`, "--spin-ms": `${SPIN_MS}ms` }
                            : { animationDuration }
                    }
                >
                    {/* Motor pattern circles */}
                    <div className={styles.motorPattern}>
                        <div className={`${styles.patternDot} ${styles.top}`}></div>
                        <div className={`${styles.patternDot} ${styles.right}`}></div>
                        <div className={`${styles.patternDot} ${styles.bottom}`}></div>
                        <div className={`${styles.patternDot} ${styles.left}`}></div>
                        <div className={`${styles.patternDot} ${styles.center}`}></div>
                    </div>
                </div>
            </div>

            {/* Status overlay - shows speed with glow effect */}
            <div className={styles.statusOverlay}>
                <div className={glowClasses}></div>
            </div>
        </div>
    );
};

export default DashMotorAnimation;