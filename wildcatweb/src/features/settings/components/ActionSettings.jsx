/**
 * @file ActionSettings.jsx
 * @description Actions settings tab: teachers choose which action steps
 * students can add (#36, #37, #38), and the pause after each action.
 * Turning an option off doesn't change saved programs; it only hides the
 * option for new steps.
 */

import React from "react";
import { Lock } from "lucide-react";
import { useCustomization } from "../../../context/CustomizationContext";
import {
    ACTION_OPTION_KEYS,
    BUILT_ACTION_OPTIONS,
    getActionOptionLock,
    toggleActionOption,
} from "../utils/actionOptions";
import { AUTO_WAIT_DEFAULTS } from "../../../code-generation/codeGenerator";
import StepDisplayOptions, { STEP_DISPLAY_CONTROLS, Segmented } from "./StepDisplayOptions";
import { SwitchRow } from "./SenseSettings";
import styles from "../styles/ActionSettings.module.css";

// Name and description for each option, in tab order
const OPTION_TEXT = {
    speed: { name: "Speed", hint: "Pick a direction and speed for each motor." },
    cw: { name: "Clockwise", hint: "Turn motors clockwise. Students pick only the speed." },
    ccw: { name: "Counterclockwise", hint: "Turn motors counterclockwise. Students pick only the speed." },
    stop: { name: "Stop", hint: "Stop the motors students pick." },
    position: { name: "Motor Position", hint: "Turn a motor to a position." },
    lights: { name: "Hub Lights", hint: "Light the hub button in a color." },
};

/**
 * Text that explains why a switch is locked
 *
 * @param {Object} options - Current action options
 * @param {string} reason - Lock reason from getActionOptionLock
 * @returns {string} Reason text
 */
const getLockText = (options, reason) => {
    if (reason === "comingSoon") {
        return "Coming soon.";
    }
    if (reason === "needsStop") {
        const needs =
            options.cw && options.ccw
                ? "Clockwise and Counterclockwise are"
                : options.cw
                  ? "Clockwise is"
                  : "Counterclockwise is";
        return `Stays on while ${needs} on.`;
    }
    return "At least one action step must stay on.";
};

const ActionSettings = () => {
    const { actionOptions, setActionOptions, autoWait, setAutoWait, autoWaitDefault, setAutoWaitDefault } =
        useCustomization();

    return (
        <div className={styles.container}>
            <div className={styles.title}>Action Steps</div>
            <div className={styles.subtitle}>
                Choose the action steps students can add.
            </div>

            <div className={styles.optionList}>
                {ACTION_OPTION_KEYS.map((key) => {
                    const { name, hint } = OPTION_TEXT[key];
                    const isOn = actionOptions[key];
                    const lockReason = getActionOptionLock(
                        actionOptions,
                        key,
                        BUILT_ACTION_OPTIONS,
                    );
                    const hintId = `action-option-${key}-hint`;

                    return (
                        <div
                            key={key}
                            className={`${styles.option} ${lockReason ? styles.locked : ""}`}
                        >
                            <label className={styles.optionLabel}>
                                <span className={styles.optionName}>{name}</span>
                                <span className={styles.switch}>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        className={styles.switchInput}
                                        checked={isOn}
                                        aria-disabled={lockReason ? "true" : "false"}
                                        aria-describedby={hintId}
                                        onChange={() =>
                                            setActionOptions(
                                                toggleActionOption(
                                                    actionOptions,
                                                    key,
                                                    BUILT_ACTION_OPTIONS,
                                                ),
                                            )
                                        }
                                    />
                                    <span className={styles.switchSlider}></span>
                                </span>
                            </label>
                            {lockReason ? (
                                <div id={hintId} className={styles.lockReason}>
                                    <Lock size={12} aria-hidden="true" />
                                    {getLockText(actionOptions, lockReason)}
                                </div>
                            ) : (
                                <div id={hintId} className={styles.optionHint}>
                                    {hint}
                                </div>
                            )}
                            {isOn && STEP_DISPLAY_CONTROLS[key] && (
                                <StepDisplayOptions
                                    group={key}
                                    name={name}
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            <div className={styles.sectionTitle}>Pacing</div>
            <div className={styles.optionList}>
                <SwitchRow
                    id="auto-wait"
                    name="Wait after each action"
                    hint="The robot pauses after every action step, so students can see each one happen. Not added when the next step is already a Wait. Students can change or delete one pause in the Run Menu."
                    isOn={autoWait}
                    onToggle={() => setAutoWait(!autoWait)}
                >
                    {autoWait && (
                        <div className={styles.subOptions}>
                            <Segmented
                                name="auto-wait-default"
                                legend="Pause length"
                                choices={AUTO_WAIT_DEFAULTS.map((seconds) => ({
                                    value: seconds,
                                    label: `${seconds} ${seconds === 1 ? "second" : "seconds"}`,
                                }))}
                                value={autoWaitDefault}
                                onChange={setAutoWaitDefault}
                            />
                        </div>
                    )}
                </SwitchRow>
            </div>
        </div>
    );
};

export default ActionSettings;
