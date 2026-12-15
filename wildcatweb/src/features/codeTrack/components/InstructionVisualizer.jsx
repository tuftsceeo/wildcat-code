/**
 * @file InstructionVisualizer.jsx
 * @description Component that determines and renders the appropriate instruction block
 * based on the type and configuration of the instruction.
 * @author Jennifer Cross with support from Claude
 */

import React from "react";
import styles from "../styles/CodingTrack.module.css";
import MotorInstructionBlock from "../../commandPanel/dashboards/motor/components/MotorInstructionBlock";
import TimerInstructionBlock from "../../commandPanel/dashboards/timer/components/TimerInstructionBlock";
import ButtonInstructionBlock from "../../commandPanel/dashboards/button/components/ButtonInstructionBlock";
import ColorSensorInstructionBlock from "../../commandPanel/dashboards/colorSensor/components/ColorSensorInstructionBlock";
import PositionInstructionBlock from "../../commandPanel/dashboards/motor/components/PositionInstructionBlock";
import HubLightInstructionBlock from "../../commandPanel/dashboards/hubLight/components/HubLightInstructionBlock";
import { directionPictureSpeed } from "../../commandPanel/dashboards/motor/utils/directionUtils";
import { toConfigArray } from "../../../common/utils/actionSubtypes";

/**
 * Component that determines and renders the appropriate instruction block
 *
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.instruction - Instruction configuration
 * @returns {JSX.Element} The appropriate instruction block
 */
const InstructionVisualizer = ({ instruction }) => {
    if (!instruction || !instruction.type) {
        return (
            <div className={styles.emptyInstruction}>
                <p className={styles.emptyText}>No instruction configured</p>
            </div>
        );
    }

    if (instruction.type === "action" && instruction.subtype === "motor") {
        return <MotorInstructionBlock configuration={instruction.configuration} />;
    }

    // Clockwise / Counterclockwise: the motor picture turns the way the step says
    if (instruction.type === "action" && (instruction.subtype === "cw" || instruction.subtype === "ccw")) {
        const configs = toConfigArray(instruction.configuration).map((config) => ({
            ...config,
            speed: directionPictureSpeed(instruction.subtype, config.speed),
        }));
        return <MotorInstructionBlock configuration={configs} />;
    }

    // Stop: each stopped motor, still
    if (instruction.type === "action" && instruction.subtype === "motorStop") {
        const configs = toConfigArray(instruction.configuration)
            .filter((config) => config.stop)
            .map((config) => ({ port: config.port, speed: 0 }));
        return <MotorInstructionBlock configuration={configs} />;
    }

    if (instruction.type === "action" && instruction.subtype === "position") {
        return <PositionInstructionBlock configuration={instruction.configuration} />;
    }

    if (instruction.type === "action" && instruction.subtype === "lights") {
        return <HubLightInstructionBlock configuration={instruction.configuration} />;
    }

    if (instruction.type === "input" && instruction.subtype === "time") {
        return <TimerInstructionBlock configuration={instruction.configuration} />;
    }

    if (instruction.type === "input" && instruction.subtype === "button") {
        return <ButtonInstructionBlock configuration={instruction.configuration} />;
    }

    if (instruction.type === "input" && instruction.subtype === "color") {
        return <ColorSensorInstructionBlock configuration={instruction.configuration} />;
    }

    // Default case for unknown instruction types
    return (
        <div className={styles.unknownInstruction}>
            <p className={styles.unknownText}>
                Unknown instruction type: {instruction.type} - {instruction.subtype}
            </p>
        </div>
    );
};

export default InstructionVisualizer;
