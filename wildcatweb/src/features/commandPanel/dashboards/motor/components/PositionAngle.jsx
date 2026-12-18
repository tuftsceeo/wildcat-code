/**
 * @file PositionAngle.jsx
 * @description A Position step's angle, shown the way the teacher chose in
 * Settings > Actions: hidden, a fraction of a turn (¼) or degrees (+90°),
 * each with a clock-hand picture pointing where the motor stops. Not the
 * circular arrows: those mean "keep turning" (Speed, Clockwise). The picture
 * is aria-hidden; screen readers get words.
 */

import React from "react";
import { ClockHandIcon } from "./ClockHandIcon";
import { formatPosition, positionFraction, toSignedPosition } from "../utils/positionUtils";
import styles from "../styles/PositionDash.module.css";

/**
 * @component
 * @param {Object} props
 * @param {number} props.position - Saved angle
 * @param {"hidden"|"fraction"|"degrees"} props.mode - How to show it
 * @returns {JSX.Element|null} The angle, or null when hidden
 */
export const PositionAngle = ({ position, mode }) => {
    if (mode !== "fraction" && mode !== "degrees") return null;
    const text = mode === "fraction" ? positionFraction(position).fraction : formatPosition(position);
    return (
        <span className={styles.angle}>
            <span className={styles.fraction}>{text}</span>
            <ClockHandIcon
                className={styles.angleHand}
                degrees={toSignedPosition(position)}
            />
        </span>
    );
    return null;
};

export default PositionAngle;
