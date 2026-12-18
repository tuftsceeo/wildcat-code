/**
 * @file BaseInstructionBlock.jsx
 * @description Base component for all instruction visualizations that provides
 * common layout, styling, and behavior for instruction blocks.
 * @author Jennifer Cross with support from Claude
 */

import React from "react";
import styles from "../styles/CodingTrack.module.css";

/**
 * Base component for all instruction visualizations
 * Provides common layout, styling, and behavior
 *
 * @component
 * @param {Object} props - Component props
 * @param {string} props.title - Block title
 * @param {string} [props.label] - What the step does, in words, for screen
 *   readers (the captions under the picture can be hidden)
 * @param {React.ReactNode} props.children - Block content
 * @returns {JSX.Element} Instruction block with standardized layout
 */
const BaseInstructionBlock = ({ title, label, children }) => {
    return (
        <div
            className={styles.instructionBlock}
            role={label ? "group" : undefined}
            aria-label={label}
        >
            {children}
        </div>
    );
};

export default BaseInstructionBlock;
