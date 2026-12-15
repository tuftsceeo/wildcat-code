/**
 * @file PositionAngle.jsx
 * @description A Position step's angle, shown the way the teacher chose in
 * Settings > Actions: hidden, a fraction of a turn with a turn arrow (¼ ↻),
 * or degrees (+90°). The picture is aria-hidden; screen readers get words.
 */

import React from "react";
import { RotateCw, RotateCcw } from "lucide-react";
import { formatPosition, positionFraction } from "../utils/positionUtils";
import styles from "../styles/PositionDash.module.css";

/**
 * @component
 * @param {Object} props
 * @param {number} props.position - Saved angle
 * @param {"hidden"|"fraction"|"degrees"} props.mode - How to show it
 * @returns {JSX.Element|null} The angle, or null when hidden
 */
export const PositionAngle = ({ position, mode }) => {
    if (mode === "fraction") {
        const { fraction, direction } = positionFraction(position);
        const Arrow = direction === "ccw" ? RotateCcw : RotateCw;
        return (
            <span className={styles.angle}>
                <span className={styles.fraction}>{fraction}</span>
                {direction && (
                    <Arrow
                        className={styles.angleArrow}
                        aria-hidden="true"
                    />
                )}
            </span>
        );
    }
    if (mode === "degrees") {
        return <span className={styles.angle}>{formatPosition(position)}</span>;
    }
    return null;
};

export default PositionAngle;
