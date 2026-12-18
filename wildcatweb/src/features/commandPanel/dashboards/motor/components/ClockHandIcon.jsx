/**
 * @file ClockHandIcon.jsx
 * @description The symbol for a motor position: a circle with a 0 mark at the
 * top and one clock hand pointing at the angle. It says "turn to here and
 * stop", unlike the circular arrows (↻), which say "keep turning" and belong
 * to the Speed, Clockwise and Counterclockwise steps. Drawn like the lucide
 * icons around it (24 by 24, stroke in the text color).
 */

import React from "react";

/**
 * @component
 * @param {Object} props
 * @param {number} [props.degrees=90] - Where the hand points (0 at the top, clockwise positive)
 * @param {string} [props.className] - Class for size and color
 * @param {number|string} [props.size=24] - Width and height, as for lucide icons
 * @param {string} [props.color] - Stroke color (default: the text color)
 * @returns {JSX.Element} The icon (aria-hidden; give the words elsewhere)
 */
export const ClockHandIcon = ({ degrees = 90, className, size = 24, color = "currentColor", strokeWidth = 2, ...rest }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...rest}
    >
        <circle cx="12" cy="12" r="10" />
        {/* 0 mark */}
        <line x1="12" y1="2" x2="12" y2="5" />
        {/* the hand */}
        <line
            x1="12"
            y1="12"
            x2="12"
            y2="5.5"
            strokeWidth="2.5"
            transform={`rotate(${degrees} 12 12)`}
        />
        <circle cx="12" cy="12" r="1.5" fill={color} />
    </svg>
);

export default ClockHandIcon;
