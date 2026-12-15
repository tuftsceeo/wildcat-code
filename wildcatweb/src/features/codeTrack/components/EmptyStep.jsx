/**
 * @file EmptyStep.jsx
 * @description What the Code Track shows for a step that is not saved yet.
 * It shows only the current state, never an old instruction:
 * - nothing chosen: CHOOSE with the ACTION and SENSE buttons, and an arrow
 *   toward the real ones in the Command Panel. Tapping a button here chooses
 *   it there. When the buttons are not offered (not editing, or a mission
 *   hides them), the pictures show without button frames;
 * - ACTION or SENSE chosen: only that word and its icon, as a state;
 * - a step chosen: the type, then the step's icon and word (SENSE › BUTTON).
 * A saved step shows its own block instead (InstructionVisualizer).
 */

import React, { useEffect, useState } from "react";
import {
    Zap,
    Eye,
    ArrowRight,
    ChevronRight,
    RotateCw,
    RotateCcw,
    CircleStop,
    Lightbulb,
    Timer,
    ArchiveRestore,
    Droplet,
} from "lucide-react";
import { ClockHandIcon } from "../../commandPanel/dashboards/motor/components/ClockHandIcon";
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

/** Step icons, the same as on the Command Panel's step buttons */
const SUBTYPE_ICONS = {
    motor: { Icon: RotateCw },
    cw: { Icon: RotateCw },
    ccw: { Icon: RotateCcw },
    motorStop: { Icon: CircleStop },
    position: { Icon: ClockHandIcon },
    lights: { Icon: Lightbulb },
    time: { Icon: Timer },
    button: { Icon: ArchiveRestore, flip: true },
    color: { Icon: Droplet },
};

/**
 * @component
 * @returns {JSX.Element} The empty step
 */
const EmptyStep = () => {
    const [typeState, setTypeState] = useState(getStepTypeState);
    useEffect(() => subscribeStepTypeState(setTypeState), []);
    const { type: chosen, subtype, subtypeName, available } = typeState;
    const chosenType = TYPES.find(({ type }) => type === chosen);

    // A type is chosen: show where the student is, not what to do
    if (chosenType) {
        const { word, Icon } = chosenType;
        const sub = subtype && subtypeName ? SUBTYPE_ICONS[subtype] : null;
        const SubIcon = sub?.Icon;
        return (
            <div className={styles.emptyInstruction}>
                <p className={styles.emptyState}>
                    <span className={styles.emptyStatePart}>
                        <Icon className={styles.emptyChoiceIcon} aria-hidden="true" />
                        {word}
                    </span>
                    {subtypeName && (
                        <>
                            <ChevronRight className={styles.emptyStateSeparator} aria-hidden="true" />
                            <span className={`${styles.emptyStatePart} ${styles.emptyStateStep}`}>
                                {SubIcon && (
                                    <SubIcon
                                        className={`${styles.emptyChoiceIcon} ${sub.flip ? styles.emptyIconFlipped : ""}`}
                                        aria-hidden="true"
                                    />
                                )}
                                {subtypeName}
                            </span>
                        </>
                    )}
                </p>
            </div>
        );
    }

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
                                className={styles.emptyChoice}
                                onClick={() => requestStepType(type)}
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
