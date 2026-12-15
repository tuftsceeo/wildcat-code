/**
 * @file CodeTrack.jsx
 * @description Main component for displaying the coding track with instructions,
 * including navigation controls and instruction visualization.
 * Updated to dispatch events for Task Registry Mission System.
 */

import React, { useEffect, useRef } from "react";
import styles from "../styles/CodingTrack.module.css";
import NavigationControls from "./NavigationControls";
import InstructionVisualizer from "./InstructionVisualizer";
import { generateDescription } from "../../../code-generation/InstructionDescriptionGenerator";
import { useBLE } from "../../bluetooth/context/BLEContext";
import { useMission } from "../../../context/MissionContext.js";
import {
    ClearSlotRequest,
    ClearSlotResponse,
} from "../../bluetooth/ble_resources/messages";
import { generateSlotCode } from "../../../code-generation/codeGenerator";
import { useCustomization } from "../../../context/CustomizationContext";
import { Buffer } from "buffer";
import { CircleStop } from "lucide-react";
import usePlayOnce from "../../../common/hooks/usePlayOnce";

/**
 * Main component for displaying the coding track with instructions
 *
 * @component
 * @param {Object} props - Component props
 * @param {number} props.currSlotNumber - Current slot number
 * @param {Function} props.setCurrSlotNumber - Function to update current slot
 * @param {boolean} [props.canSaveEdits] - Unsaved edits are complete and can be auto-saved by the arrows
 * @param {Function} [props.onNavigateToStep] - Optional navigation handler
 *   (e.g. App's handleStepClick) used by the Previous/Next arrows so they get
 *   the same running-state and unsaved-changes checks as the Run Menu. Falls
 *   back to setCurrSlotNumber when not provided.
 * @param {number} props.missionSteps - Total number of mission steps
 * @param {Array} props.slotData - Array of instruction configurations
 * @param {Function} props.setPyCode - Function to update Python code
 * @param {Function} props.setCanRun - Function to update run status
 * @returns {JSX.Element} Complete coding track interface
 */
const CodeTrack = ({
    currSlotNumber,
    setCurrSlotNumber,
    onNavigateToStep,
    canSaveEdits = false,
    missionSteps,
    slotData,
    setPyCode,
    setCanRun,
}) => {
    // Get mission context
    const {
        isMissionMode,
        dispatchTaskEvent,
        validateStepConfiguration,
        getCurrentTask,
        currentMission,
    } = useMission();

    // Get current task if we're in mission mode
    const currentTask = getCurrentTask();

    const FilledCircleStop = (props) => {
        return React.cloneElement(<CircleStop />, {
            fill: "currentColor",
            ...props,
        });
    };

    // Get the current instruction from slotData
    const currentInstruction = slotData?.[currSlotNumber];

    // Micro-animation: when a step is saved (its instruction changes while the
    // track stays on it), the block snaps into place. Moving to another step
    // does not play it.
    const [snapKey, playSnap] = usePlayOnce();
    const savedSnapshot = useRef({ slot: currSlotNumber, json: JSON.stringify(currentInstruction ?? null) });
    useEffect(() => {
        const json = JSON.stringify(currentInstruction ?? null);
        const before = savedSnapshot.current;
        savedSnapshot.current = { slot: currSlotNumber, json };
        if (before.slot === currSlotNumber && before.json !== json && currentInstruction?.type) {
            playSnap();
        }
    }, [currSlotNumber, currentInstruction, playSnap]);

    // Check if current slot is the stop step
    const isStopStep = slotData[currSlotNumber]?.type === "special";

    const { ble, isConnected, portStates } = useBLE();
    const { simplifyColors, autoWait, autoWaitDefault } = useCustomization();

    /**
     * Navigate to a target slot, routing through onNavigateToStep when provided
     * so unsaved edits trigger the "Save edits?" modal.
     * @param {number} targetSlot - Slot index to navigate to
     */
    const navigateToSlot = (targetSlot) => {
        if (onNavigateToStep) {
            onNavigateToStep(targetSlot);
        } else {
            setCurrSlotNumber(targetSlot);
        }
    };

    /**
     * Handle navigation to previous slot
     */
    const handlePrevious = () => {
        const prevSlot = Math.max(0, currSlotNumber - 1);
        if (prevSlot === currSlotNumber) return;
        navigateToSlot(prevSlot);

        // Dispatch navigation event for mission tracking
        if (isMissionMode) {
            dispatchTaskEvent("NAVIGATION", {
                fromSlot: currSlotNumber,
                toSlot: prevSlot,
                direction: "previous",
                currentSlot: prevSlot,
            });
        }
    };

    /**
     * Handle navigation to next slot
     */
    const handleNext = () => {
        // missionSteps is the COUNT, so max index is missionSteps-1
        const nextSlot = Math.min(currSlotNumber + 1, missionSteps - 1);
        if (nextSlot === currSlotNumber) return;
        navigateToSlot(nextSlot);

        // Dispatch navigation event for mission tracking
        if (isMissionMode) {
            dispatchTaskEvent("NAVIGATION", {
                fromSlot: currSlotNumber,
                toSlot: nextSlot,
                direction: "next",
                currentSlot: nextSlot,
            });
        }
    };

    /**
     * Check if the current instruction matches mission requirements
     *
     * @returns {Object} Validation result
     */
    const validateCurrentInstruction = () => {
        // Only validate in mission mode and for the current task's target slot
        if (!isMissionMode || !currentMission || !currentTask) {
            return { isValid: true };
        }

        // If task is for a different slot, don't validate
        if (currentTask.targetSlot !== currSlotNumber) {
            return { isValid: true };
        }

        // If no instruction, it's not valid
        if (!currentInstruction || !currentInstruction.type) {
            return {
                isValid: false,
                message:
                    "Please configure this step according to the mission instructions.",
            };
        }

        // Validate against mission requirements
        return validateStepConfiguration(currentInstruction);
    };

    /**
     * Handle test button click to run current instruction
     */
    const handleTest = async () => {
        console.log(
            "Testing current instruction:",
            generateDescription(currentInstruction),
        );

        try {
            // Check if the robot is connected
            if (!isConnected) {
                console.warn(
                    "Robot not connected. Please connect via Bluetooth first.",
                );
                return;
            }

            // Make sure we have a valid instruction to test
            if (!currentInstruction || !currentInstruction.type) {
                console.warn("No valid instruction in current slot to test");
                return;
            }

            // In mission mode, validate the instruction against mission requirements
            if (isMissionMode && currentTask?.targetSlot === currSlotNumber) {
                const validation = validateCurrentInstruction();
                if (!validation.isValid) {
                    console.warn(
                        "Instruction doesn't meet mission requirements:",
                        validation.message,
                    );
                    return;
                }
            }

            // Generate code specifically for this single instruction
            const code = generateSlotCode(currentInstruction, portStates, {
                simplifyColors,
                autoWait,
                autoWaitDefault,
            });
            console.log("Generated Python Code for current slot:", code);

            // Clear the program slot on the robot
            const clearResponse = await ble.sendRequest(
                new ClearSlotRequest(0),
                ClearSlotResponse,
            );

            if (!clearResponse.success) {
                console.warn("Failed to clear program slot");
                return;
            }

            // Upload and transfer the program
            await ble.uploadProgramFile(
                "program.py",
                0,
                Buffer.from(code, "utf-8"),
            );

            // Start the program on the robot
            await ble.startProgram(0);

            // Only complete the test execution task after successful BLE communication
            if (isMissionMode && currentTask?.type === "TEST_EXECUTION") {
                console.log(
                    "CodeTrack: Test execution successful, completing task",
                );
                dispatchTaskEvent("TEST_EXECUTION", {
                    slotIndex: currSlotNumber,
                    instruction: currentInstruction,
                    currentSlot: currSlotNumber,
                });
            }
        } catch (error) {
            console.error("Error running test program:", error);
        }
    };

    return (
        <div className={styles.trackContainer}>
            <div className={styles.slotDisplay}>
                {/* Main visualization area */}
                <div
                    key={`snap-${snapKey}`}
                    className={snapKey > 0 ? styles.playSnap : ""}
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        flexGrow: 1,
                    }}
                >
                    {isStopStep ? (
                        <div className={styles.stopVisualization}>
                            <CircleStop
                                size={100}
                                className={styles.stopIcon}
                            />
                            <div className={styles.stopLabel}>STOP</div>
                        </div>
                    ) : (
                        <InstructionVisualizer
                            instruction={currentInstruction}
                        />
                    )}
                </div>

                {/* Test button - only show for non-stop steps */}
                {!isStopStep && (
                    <button
                        className={styles.testButton}
                        onClick={handleTest}
                        disabled={!isConnected || !currentInstruction?.type}
                        aria-label="Test current instruction"
                    >
                        Test
                    </button>
                )}

                {/* Navigation controls */}
                <NavigationControls
                    currSlotNumber={currSlotNumber}
                    missionSteps={missionSteps}
                    onPrevious={handlePrevious}
                    onNext={handleNext}
                    currentInstruction={currentInstruction}
                    canSaveCurrentStep={canSaveEdits}
                    // Pass mission validation for button state
                    validInMission={validateCurrentInstruction().isValid}
                    isMissionMode={
                        isMissionMode &&
                        currentTask?.targetSlot === currSlotNumber
                    }
                />
            </div>
        </div>
    );
};

export default CodeTrack;
