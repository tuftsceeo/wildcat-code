/**
 * @file LiveRegion.jsx
 * @description Visually hidden polite live region (handoff 10) for drag and run
 * announcements. A counter key re-announces identical messages.
 */

import React from "react";

const VISUALLY_HIDDEN = {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    whiteSpace: "nowrap",
};

/**
 * @param {Object} props
 * @param {string|{text:string,n:number}} props.message
 * @param {string} [props.testId]
 */
const LiveRegion = ({ message, testId }) => {
    const text = message && typeof message === "object" ? message.text : message;
    const n = message && typeof message === "object" ? message.n : 0;
    return (
        <div aria-live="polite" role="status" style={VISUALLY_HIDDEN} data-testid={testId}>
            <span key={n}>{text}</span>
        </div>
    );
};

export default LiveRegion;
