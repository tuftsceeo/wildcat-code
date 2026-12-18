/**
 * @file PositionDial.jsx
 * @description Picture of a motor turned to an angle (#38): tick marks every
 * 45 degrees, an arc from the 0 mark to the angle, and the motor face with
 * its 0 marker. Used by the Position dashboard (where it can be turned) and
 * by the middle panel (where it can't).
 */

import React from "react";
import { toSignedPosition } from "../utils/positionUtils";
import styles from "../styles/PositionDash.module.css";

const SIZE = 132;
const CENTER = SIZE / 2;
const TRACK_RADIUS = 59;

/** Point on the track at an angle (0 at the top, clockwise positive) */
const trackPoint = (degrees) => {
    const radians = (degrees * Math.PI) / 180;
    return `${(CENTER + TRACK_RADIUS * Math.sin(radians)).toFixed(2)} ${(CENTER - TRACK_RADIUS * Math.cos(radians)).toFixed(2)}`;
};

/** SVG path of the arc from the 0 mark to an angle */
const arcPath = (signed) =>
    signed === 0
        ? ""
        : `M ${trackPoint(0)} A ${TRACK_RADIUS} ${TRACK_RADIUS} 0 0 ${signed > 0 ? 1 : 0} ${trackPoint(signed)}`;

const TICKS = [0, 45, 90, 135, 180, 225, 270, 315];
const SPOTS = [
    [0, -28],
    [28, 0],
    [0, 28],
    [-28, 0],
];

/**
 * @component
 * @param {Object} props
 * @param {number} props.position - Angle the motor turns to
 * @param {boolean} props.changed - True when this step moves the motor there
 * @param {boolean} props.wiggle - Wiggle once to show it can be turned
 * @param {number} [props.step=45] - Dial step: tick marks every 45 or 90 degrees
 * @param {boolean} [props.swing] - Swing to the angle with a slight overshoot (tap, keys)
 */
export const PositionDial = ({ position, changed, wiggle = false, step = 45, swing = false }) => {
    const signed = toSignedPosition(position);
    const tone = !changed ? styles.toneSame : signed < 0 ? styles.toneCcw : styles.toneCw;

    return (
        <svg
            className={`${styles.dialSvg} ${tone}`}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            aria-hidden="true"
        >
            {TICKS.filter((tick) => tick % step === 0).map((tick) => (
                <line
                    key={tick}
                    className={styles.tick}
                    x1={CENTER}
                    y1={2}
                    x2={CENTER}
                    y2={tick % 90 === 0 ? 10 : 6}
                    transform={`rotate(${tick} ${CENTER} ${CENTER})`}
                />
            ))}
            <circle
                className={styles.track}
                cx={CENTER}
                cy={CENTER}
                r={TRACK_RADIUS}
            />
            {signed !== 0 && (
                <path
                    className={styles.arc}
                    d={arcPath(signed)}
                />
            )}
            <g className={wiggle ? styles.wiggle : ""}>
                <g
                    className={`${styles.face} ${swing ? styles.faceSwing : ""}`}
                    style={{ transform: `rotate(${signed}deg)` }}
                >
                    <circle
                        className={styles.faceBack}
                        cx={CENTER}
                        cy={CENTER}
                        r={51}
                    />
                    <circle
                        className={styles.faceRing}
                        cx={CENTER}
                        cy={CENTER}
                        r={45.7}
                    />
                    {SPOTS.map(([dx, dy]) => (
                        <circle
                            key={`${dx},${dy}`}
                            className={styles.faceSpot}
                            cx={CENTER + dx}
                            cy={CENTER + dy}
                            r={7}
                        />
                    ))}
                    <circle
                        className={styles.faceSpot}
                        cx={CENTER}
                        cy={CENTER}
                        r={9}
                    />
                    {/* The 0 marker on the motor's face */}
                    <circle
                        className={styles.zeroMarker}
                        cx={CENTER}
                        cy={CENTER - 47}
                        r={5}
                    />
                </g>
            </g>
        </svg>
    );
};

export default PositionDial;
