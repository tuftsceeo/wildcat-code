/**
 * @file StepDisplayOptions.jsx
 * @description Sub-options under a step's switch in Settings > Actions and
 * Settings > Sense: what text and numbers students see on that step. Less is
 * the default (see displayOptions.js).
 */

import React from "react";
import { useCustomization } from "../../../context/CustomizationContext";
import { displayGroup, setDisplayOption } from "../utils/displayOptions";
import styles from "../styles/ActionSettings.module.css";

/** Three small dots, drawn (a "•••" character is missing in some fonts) */
const SampleDots = () => (
    <span className={styles.sampleDots}>
        <span />
        <span />
        <span />
    </span>
);

/** The controls for each step, in the order they show */
export const STEP_DISPLAY_CONTROLS = {
    position: [
        {
            type: "segmented",
            key: "angle",
            legend: "Show the angle",
            choices: [
                { value: "hidden", label: "Hidden" },
                { value: "fraction", label: "Fractions", sample: "¼" },
                { value: "degrees", label: "Degrees", sample: "90°" },
            ],
        },
        {
            type: "segmented",
            key: "steps",
            legend: "Dial steps",
            choices: [
                { value: "quarter", label: "Quarter turns" },
                { value: "eighth", label: "Eighth turns" },
            ],
        },
        { type: "switch", key: "statusText", label: "Show “Turn the dial” and “No change”" },
        { type: "switch", key: "leaveOut", label: "Show ✕ to leave a motor out" },
    ],
    stop: [{ type: "switch", key: "words", label: "Show “Stop” and “Keep going” on the bars" }],
    lights: [{ type: "switch", key: "labels", label: "Show the color name and headings" }],
    time: [
        {
            type: "segmented",
            key: "display",
            legend: "Show the seconds as",
            choices: [
                { value: "dots", label: "Dots", sample: <><SampleDots /> 3</> },
                { value: "number", label: "Number", sample: "3" },
                { value: "words", label: "Words", sample: "3 seconds" },
            ],
        },
        {
            type: "segmented",
            key: "max",
            legend: "Longest wait",
            choices: [
                { value: 10, label: "10 seconds" },
                { value: 60, label: "60 seconds" },
            ],
        },
    ],
    button: [{ type: "switch", key: "words", label: "Show “Pressed” and “Released”" }],
    color: [{ type: "switch", key: "names", label: "Show color names and the heading" }],
};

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

/**
 * @component
 * @param {Object} props
 * @param {string} props.group - Display options group, e.g. "position"
 * @param {string} props.name - Step name for the group's label, e.g. "Motor Position"
 */
const StepDisplayOptions = ({ group, name }) => {
    const { displayOptions, setDisplayOptions } = useCustomization();
    const values = displayGroup(displayOptions, group);
    const controls = STEP_DISPLAY_CONTROLS[group] || [];
    const update = (key) => (value) => setDisplayOptions(setDisplayOption(displayOptions, group, key, value));

    return (
        <div
            className={styles.subOptions}
            role="group"
            aria-label={`${name} display`}
        >
            {controls.map((control) =>
                control.type === "segmented" ? (
                    <Segmented
                        key={control.key}
                        name={`${group}-${control.key}`}
                        legend={control.legend}
                        choices={control.choices}
                        value={values[control.key]}
                        onChange={update(control.key)}
                    />
                ) : (
                    <SubSwitch
                        key={control.key}
                        label={control.label}
                        checked={values[control.key]}
                        onChange={update(control.key)}
                    />
                ),
            )}
        </div>
    );
};

export default StepDisplayOptions;
