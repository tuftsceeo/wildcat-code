/**
 * @file HubPicture.jsx
 * @description A small drawing of the hub: the light matrix and the button,
 * lit in the step's color.
 */

import React from "react";
import { getLightOption } from "../utils/lightColors";
import styles from "../styles/HubLight.module.css";

const MATRIX_DOTS = Array.from({ length: 25 }, (_, i) => i);

/**
 * @component
 * @param {Object} props
 * @param {string} props.color - Light color value, or "off"
 * @param {boolean} props.large - Draw it larger (step panel)
 * @param {number} [props.playKey] - Micro-animation (Group H): from usePlayOnce;
 *   when above 0, a rainbow sweeps through the hub and the color glows on
 * @param {string|null} [props.fadeFrom] - Color the light had before it was
 *   turned off; it fades out over the button
 */
const HubPicture = ({ color, large = false, playKey = 0, fadeFrom = null }) => {
    const option = getLightOption(color);
    const isOff = !option.hex;
    const playing = playKey > 0;
    return (
        <div
            className={`${styles.hubBody} ${large ? styles.hubLarge : ""}`}
            aria-hidden="true"
        >
            {playing && !isOff && (
                <span
                    key={`sweep-${playKey}`}
                    className={styles.hubSweep}
                />
            )}
            <div className={styles.matrix}>
                {MATRIX_DOTS.map((i) => (
                    <span
                        key={i}
                        className={styles.matrixDot}
                    />
                ))}
            </div>
            <div
                key={`button-${playing ? playKey : 0}`}
                className={`${styles.hubButton} ${isOff ? styles.hubButtonOff : ""} ${
                    playing && !isOff ? styles.playGlow : ""
                }`}
                style={isOff ? undefined : { backgroundColor: option.hex, "--glow-color": option.hex }}
                data-light={option.value}
            >
                {playing && isOff && fadeFrom && (
                    <span
                        className={styles.hubFade}
                        style={{ "--fade-color": fadeFrom }}
                    />
                )}
            </div>
        </div>
    );
};

export default HubPicture;
