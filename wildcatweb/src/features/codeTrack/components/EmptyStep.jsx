/**
 * @file EmptyStep.jsx
 * @description What the Code Track shows before a step is chosen: CHOOSE
 * with the ACTION and SENSE buttons, and an arrow toward the real ones in the
 * Command Panel. Tapping a button here chooses it there. The chosen type
 * turns green in both places. When the buttons are not offered (not editing,
 * or a mission hides them), the pictures show without button frames.
 */

import React, { useEffect, useState } from "react";
import { Zap, Eye, ArrowRight } from "lucide-react";
import {
    getStepTypeState,
    subscribeStepTypeState,
    requestStepType,
} from "../../../common/utils/stepTypeChannel";
import styles from "../styles/CodingTrack.module.css";

const TYPES = [
    { type: "action", word: "ACTION", label: "Action", Icon: Zap },
    { type: "input", word: "SENSE", label: "Sense", Icon: Eye },
];

/**
 * @component
 * @returns {JSX.Element} The empty step
 */
const EmptyStep = () => {
    const [typeState, setTypeState] = useState(getStepTypeState);
    useEffect(() => subscribeStepTypeState(setTypeState), []);
    const { type: chosen, available } = typeState;

    return (
        <div className={styles.emptyInstruction}>
            <div className={styles.emptyStep}>
                <p className={styles.emptyChoose}>CHOOSE</p>
                <div className={styles.emptyChoices}>
                    {TYPES.map(({ type, word, label, Icon }) =>
                        available ? (
                            <button
                                key={type}
                                type="button"
                                className={`${styles.emptyChoice} ${chosen === type ? styles.emptyChoiceActive : ""}`}
                                onClick={() => requestStepType(type)}
                                aria-pressed={chosen === type}
                                aria-label={`Choose ${label}`}
                            >
                                <Icon className={styles.emptyChoiceIcon} aria-hidden="true" />
                                {word}
                            </button>
                        ) : (
                            <span key={type} className={styles.emptyChoicePlain}>
                                <Icon className={styles.emptyChoiceIcon} aria-hidden="true" />
                                {word}
                            </span>
                        ),
                    )}
                </div>
                <ArrowRight className={styles.emptyArrow} aria-hidden="true" />
            </div>
        </div>
    );
};

export default EmptyStep;
