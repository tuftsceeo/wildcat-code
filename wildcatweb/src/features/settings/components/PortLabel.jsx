/**
 * @file PortLabel.jsx
 * @description A port's name, as Settings > More > Labels chooses:
 * - "port" (default): the word PORT above the letter in a chip, like the
 *   letter printed beside the port on the hub. PORT is a sight word and
 *   always shows with the chip.
 * - "full": the full name in words ("MOTOR A")
 * Screen readers always hear the full name ("Motor A").
 */

import React from "react";
import { useCustomization } from "../../../context/CustomizationContext";
import { displayGroup } from "../utils/displayOptions";
import styles from "../styles/PortLabel.module.css";

/**
 * @component
 * @param {Object} props
 * @param {string} props.kind - Device words, e.g. "Motor", "Button", "Color Sensor"
 * @param {string} props.port - Port letter
 * @param {string} [props.className] - Class for the label
 */
const PortLabel = ({ kind, port, className }) => {
    const { displayOptions } = useCustomization();
    const mode = displayGroup(displayOptions, "labels").portNames;
    const full = `${kind} ${port}`;

    if (mode === "full") {
        return <span className={className}>{full.toUpperCase()}</span>;
    }

    return (
        <span className={`${className || ""} ${styles.portLabel}`}>
            <span className={styles.srOnly}>{full}</span>
            <span className={styles.stack} aria-hidden="true">
                <span className={styles.portWord}>PORT</span>
                <span className={styles.chip}>{port}</span>
            </span>
        </span>
    );
};

export default PortLabel;
