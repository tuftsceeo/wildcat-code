/**
 * @file SenseSettings.jsx
 * @description Sense settings tab: teachers choose which sense steps students
 * can add (Wait, Button, Color), what text each shows, and whether the robot
 * waits 1 second after each action. Turning a step off doesn't change saved
 * programs; it only hides the option for new steps. Laid out like the
 * Actions tab.
 */

import React from "react";
import { Lock } from "lucide-react";
import { useCustomization } from "../../../context/CustomizationContext";
import { SENSE_OPTION_KEYS, isLastSenseOption, toggleSenseOption } from "../utils/senseOptions";
import StepDisplayOptions, { STEP_DISPLAY_CONTROLS } from "./StepDisplayOptions";
import styles from "../styles/ActionSettings.module.css";

const OPTION_TEXT = {
    time: { name: "Wait", hint: "Wait for a number of seconds." },
    button: { name: "Button", hint: "Wait until a button is pressed or released." },
    color: { name: "Color", hint: "Wait until the color sensor sees a color." },
};

/**
 * One switch row (shared look with the Actions tab)
 */
export const SwitchRow = ({ id, name, hint, isOn, lockText, onToggle, children }) => {
    const hintId = `sense-option-${id}-hint`;
    return (
        <div className={`${styles.option} ${lockText ? styles.locked : ""}`}>
            <label className={styles.optionLabel}>
                <span className={styles.optionName}>{name}</span>
                <span className={styles.switch}>
                    <input
                        type="checkbox"
                        role="switch"
                        className={styles.switchInput}
                        checked={isOn}
                        aria-disabled={lockText ? "true" : "false"}
                        aria-describedby={hintId}
                        onChange={onToggle}
                    />
                    <span className={styles.switchSlider}></span>
                </span>
            </label>
            {lockText ? (
                <div
                    id={hintId}
                    className={styles.lockReason}
                >
                    <Lock
                        size={12}
                        aria-hidden="true"
                    />
                    {lockText}
                </div>
            ) : (
                <div
                    id={hintId}
                    className={styles.optionHint}
                >
                    {hint}
                </div>
            )}
            {children}
        </div>
    );
};

const SenseSettings = () => {
    const { senseOptions, setSenseOptions, autoWait, setAutoWait } = useCustomization();

    return (
        <div className={styles.container}>
            <div className={styles.title}>Sense Steps</div>
            <div className={styles.subtitle}>Choose the sense steps students can add.</div>

            <div className={styles.optionList}>
                {SENSE_OPTION_KEYS.map((key) => {
                    const { name, hint } = OPTION_TEXT[key];
                    const isOn = senseOptions[key];
                    return (
                        <SwitchRow
                            key={key}
                            id={key}
                            name={name}
                            hint={hint}
                            isOn={isOn}
                            lockText={isLastSenseOption(senseOptions, key) ? "At least one sense step must stay on." : null}
                            onToggle={() => setSenseOptions(toggleSenseOption(senseOptions, key))}
                        >
                            {isOn && STEP_DISPLAY_CONTROLS[key] && (
                                <StepDisplayOptions
                                    group={key}
                                    name={name}
                                />
                            )}
                        </SwitchRow>
                    );
                })}
            </div>

            <div className={styles.sectionTitle}>Pacing</div>
            <div className={styles.optionList}>
                <SwitchRow
                    id="auto-wait"
                    name="Wait 1 second after each action"
                    hint="The robot pauses after every action step, so students can see each one happen. Not added when the next step is already a Wait."
                    isOn={autoWait}
                    onToggle={() => setAutoWait(!autoWait)}
                />
            </div>
        </div>
    );
};

export default SenseSettings;
