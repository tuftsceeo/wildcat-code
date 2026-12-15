/**
 * @file NavigationControls.jsx
 * @description Navigation controls for moving between slots in the coding track.
 * Updated to support mission validation and flat task structure.
 */

import React from "react";
import styles from "../styles/CodingTrack.module.css";

/**
 * Navigation controls for moving between slots
 *
 * @component
 * @param {Object} props - Component props
 * @param {number} props.currSlotNumber - Current slot number
 * @param {number} props.missionSteps - Total number of mission steps
 * @param {Function} props.onPrevious - Callback for previous button
 * @param {Function} props.onNext - Callback for next button
 * @param {Object} props.currentInstruction - Current instruction data
 * @param {boolean} props.validInMission - Whether current configuration meets mission requirements
 * @param {boolean} props.isMissionMode - Whether we're currently in a mission
 * @param {boolean} props.canSaveCurrentStep - Unsaved edits are complete, so Next can save them
 * @returns {JSX.Element} Navigation controls
 */
const NavigationControls = ({
    currSlotNumber,
    missionSteps,
    onPrevious,
    onNext,
    currentInstruction,
    validInMission = true,
    isMissionMode = false,
    canSaveCurrentStep = false,
}) => {
    // Current step counts as completed if it is saved, or if its unsaved edits
    // are complete (the Next arrow saves them automatically)
    const isCurrentStepCompleted =
        !!(currentInstruction?.type && currentInstruction?.subtype) ||
        canSaveCurrentStep;

    const isLastStep = currSlotNumber >= missionSteps - 1;

    // missionSteps is the COUNT, so max index is missionSteps-1
    const isPrevButtonDisabled = currSlotNumber <= 0;

    // Disable Next button if:
    // 1. We're at the last step OR
    // 2. Current step isn't completed OR
    // 3. In mission mode and configuration doesn't meet requirements
    const isNextButtonDisabled =
        isLastStep ||
        !isCurrentStepCompleted ||
        (isMissionMode && !validInMission);

    return (
        <div className={styles.navigationControls}>
            <button
                className={`${styles.navButton} ${styles.prevButton}`}
                disabled={isPrevButtonDisabled}
                onClick={onPrevious}
                aria-label={
                    isPrevButtonDisabled
                        ? "Start"
                        : `Previous Go to Step ${currSlotNumber}`
                }
            />
            <button
                className={`${styles.navButton} ${styles.nextButton} ${
                    isMissionMode && validInMission ? styles.validInMission : ""
                }`}
                disabled={isNextButtonDisabled}
                onClick={onNext}
                aria-label={
                    isLastStep
                        ? "End"
                        : isNextButtonDisabled
                          ? "Next (finish this step first)"
                          : `Next Go to Step ${currSlotNumber + 2}`
                }
            />
        </div>
    );
};

export default NavigationControls;
