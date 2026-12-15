/**
 * @file StepDisplayOptions.jsx
 * @description Sub-options under a step's switch in Settings > Actions and
 * Settings > Sense: the dial steps and the longest wait (math and motor
 * choices). The word settings are in Settings > Reading (READING_WORD_CARDS),
 * set by the reading level's preset. The controls are shared by both tabs.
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

/** Actions and Sense tabs: the controls under each step's switch */
export const STEP_DISPLAY_CONTROLS = {
    position: [
        {
            type: "segmented",
            key: "steps",
            legend: "Dial steps",
            choices: [
                { value: "quarter", label: "Quarter turns" },
                { value: "eighth", label: "Eighth turns" },
            ],
        },
    ],
    time: [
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
};

/**
 * Reading tab: the word settings the reading level presets, one card per
 * step (readingPresets.js). Each control names its own group.
 */
export const READING_WORD_CARDS = [
    {
        title: "Wait",
        controls: [
            {
                type: "segmented",
                group: "time",
                key: "display",
                legend: "Show the seconds as",
                choices: [
                    { value: "dots", label: "Dots", sample: <><SampleDots /> 3</> },
                    { value: "number", label: "Number", sample: "3" },
                    { value: "words", label: "Words", sample: "3 seconds" },
                ],
            },
        ],
    },
    {
        title: "Position",
        controls: [
            {
                type: "segmented",
                group: "position",
                key: "angle",
                legend: "Show the angle",
                choices: [
                    { value: "hidden", label: "Hidden" },
                    { value: "fraction", label: "Fractions", sample: "¼" },
                    { value: "degrees", label: "Degrees", sample: "90°" },
                ],
            },
            { type: "switch", group: "position", key: "statusText", label: "Show “Turn the dial” and “No change”" },
        ],
    },
    {
        title: "Lights",
        controls: [{ type: "switch", group: "lights", key: "labels", label: "Show the color name and headings" }],
    },
    {
        title: "Color",
        controls: [{ type: "switch", group: "color", key: "names", label: "Show color names and the heading" }],
    },
    {
        title: "Labels",
        controls: [
            {
                type: "segmented",
                group: "labels",
                key: "portNames",
                legend: "Port names",
                choices: [
                    { value: "port", label: "PORT and letter", sample: "PORT A" },
                    { value: "full", label: "Full names", sample: "MOTOR A" },
                ],
            },
            { type: "switch", group: "labels", key: "captions", label: "Show captions: “WAIT FOR”, “TO”, “HUB LIGHT”" },
        ],
    },
];

/**
 * A row of radio buttons drawn as a segmented control
 */
export const Segmented = ({ name, legend, choices, value, onChange }) => (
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
export const SubSwitch = ({ label, checked, onChange }) => (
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
 * A list of display controls. Each control's group is control.group, or
 * the group given here.
 *
 * @component
 * @param {Object} props
 * @param {Array} props.controls - Controls, as in STEP_DISPLAY_CONTROLS
 * @param {string} [props.group] - Group for controls that don't name one
 * @param {string} props.label - Accessible name of the group of controls
 * @param {boolean} [props.plain] - No indent line (inside a card)
 */
export const DisplayControls = ({ controls, group, label, plain = false }) => {
    const { displayOptions, setDisplayOptions } = useCustomization();
    const update = (controlGroup, key) => (value) =>
        setDisplayOptions(setDisplayOption(displayOptions, controlGroup, key, value));

    return (
        <div
            className={`${styles.subOptions} ${plain ? styles.subOptionsPlain : ""}`}
            role="group"
            aria-label={label}
        >
            {controls.map((control) => {
                const controlGroup = control.group || group;
                const value = displayGroup(displayOptions, controlGroup)[control.key];
                return control.type === "segmented" ? (
                    <Segmented
                        key={`${controlGroup}-${control.key}`}
                        name={`${controlGroup}-${control.key}`}
                        legend={control.legend}
                        choices={control.choices}
                        value={value}
                        onChange={update(controlGroup, control.key)}
                    />
                ) : (
                    <SubSwitch
                        key={`${controlGroup}-${control.key}`}
                        label={control.label}
                        checked={value}
                        onChange={update(controlGroup, control.key)}
                    />
                );
            })}
        </div>
    );
};

/**
 * @component
 * @param {Object} props
 * @param {string} props.group - Display options group, e.g. "position"
 * @param {string} props.name - Step name for the group's label, e.g. "Motor Position"
 */
const StepDisplayOptions = ({ group, name }) => (
    <DisplayControls
        controls={STEP_DISPLAY_CONTROLS[group] || []}
        group={group}
        label={`${name} display`}
    />
);

export default StepDisplayOptions;
