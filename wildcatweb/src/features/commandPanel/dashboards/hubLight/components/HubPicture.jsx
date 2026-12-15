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
 */
const HubPicture = ({ color, large = false }) => {
    const option = getLightOption(color);
    const isOff = !option.hex;
    return (
        <div
            className={`${styles.hubBody} ${large ? styles.hubLarge : ""}`}
            aria-hidden="true"
        >
            <div className={styles.matrix}>
                {MATRIX_DOTS.map((i) => (
                    <span
                        key={i}
                        className={styles.matrixDot}
                    />
                ))}
            </div>
            <div
                className={`${styles.hubButton} ${isOff ? styles.hubButtonOff : ""}`}
                style={isOff ? undefined : { backgroundColor: option.hex }}
                data-light={option.value}
            />
        </div>
    );
};

export default HubPicture;
