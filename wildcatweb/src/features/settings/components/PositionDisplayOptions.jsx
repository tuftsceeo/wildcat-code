/**
 * @file PositionDisplayOptions.jsx
 * @description Sub-options under the Motor Position switch in Settings >
 * Actions: what text and numbers students see on a Position step. Less is
 * the default (no angle, quarter turns, no status line, no ✕ button).
 */

import React from "react";
import { useCustomization } from "../../../context/CustomizationContext";
import { setDisplayOption } from "../utils/displayOptions";
import styles from "../styles/ActionSettings.module.css";

const ANGLE_CHOICES = [
    { value: "hidden", label: "Hidden" },
    { value: "fraction", label: "Fractions", sample: "¼" },
    { value: "degrees", label: "Degrees", sample: "90°" },
];

const STEP_CHOICES = [
    { value: "quarter", label: "Quarter turns" },
    { value: "eighth", label: "Eighth turns" },
];

/**
 * A row of radio buttons drawn as a segmented control
 */
const Segmented = ({ name, legend, choices, value, onChange }) => (
    <fieldset className={styles.subOption}>
        <legend className={styles.subLegend}>{legend}</legend>
        <div className={styles.segmented}>
            {choices.map((choice) => (
                <label
                    key={choice.value}
                    className={`${styles.segment} ${value === choice.value ? styles.segmentSelected : ""}`}
                >
                    <input
                        type="radio"
                        name={name}
                        value={choice.value}
                        checked={value === choice.value}
                        onChange={() => onChange(choice.value)}
                        className={styles.segmentInput}
                    />
                    {choice.label}
                    {choice.sample && (
                        <span
                            className={styles.segmentSample}
                            aria-hidden="true"
                        >
                            {choice.sample}
                        </span>
                    )}
                </label>
            ))}
        </div>
    </fieldset>
);

/**
 * A small on/off switch with a label
 */
const SubSwitch = ({ label, checked, onChange }) => (
    <label className={`${styles.subOption} ${styles.subSwitchRow}`}>
        <span className={styles.subLegend}>{label}</span>
        <span className={`${styles.switch} ${styles.switchSmall}`}>
            <input
                type="checkbox"
                role="switch"
                className={styles.switchInput}
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
            />
            <span className={styles.switchSlider}></span>
        </span>
    </label>
);

const PositionDisplayOptions = () => {
    const { displayOptions, setDisplayOptions } = useCustomization();
    const position = displayOptions.position;
    const update = (key) => (value) => setDisplayOptions(setDisplayOption(displayOptions, "position", key, value));

    return (
        <div
            className={styles.subOptions}
            role="group"
            aria-label="Motor Position display"
        >
            <Segmented
                name="position-angle"
                legend="Show the angle"
                choices={ANGLE_CHOICES}
                value={position.angle}
                onChange={update("angle")}
            />
            <Segmented
                name="position-steps"
                legend="Dial steps"
                choices={STEP_CHOICES}
                value={position.steps}
                onChange={update("steps")}
            />
            <SubSwitch
                label={"Show “Turn the dial” and “No change”"}
                checked={position.statusText}
                onChange={update("statusText")}
            />
            <SubSwitch
                label="Show ✕ to leave a motor out"
                checked={position.leaveOut}
                onChange={update("leaveOut")}
            />
        </div>
    );
};

export default PositionDisplayOptions;
