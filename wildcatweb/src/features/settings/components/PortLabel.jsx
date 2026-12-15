/**
 * @file PortLabel.jsx
 * @description A port's name on a dashboard row, as Settings > More > Labels
 * chooses: the letter alone ("A", the default, matching the hub) or the full
 * name ("MOTOR A"). Screen readers always hear the full name.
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
    const full = `${kind} ${port}`;
    const letterOnly = displayGroup(displayOptions, "labels").portNames !== "full";
    return (
        <span
            className={`${className || ""} ${letterOnly ? styles.letter : ""}`}
            aria-label={full}
        >
            {letterOnly ? port : full.toUpperCase()}
        </span>
    );
};

export default PortLabel;
