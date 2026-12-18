/**
 * @file ColorSensorInstructionBlock.jsx
 * @description Component that visualizes a color sensor instruction in the coding track.
 * Updated with a realistic sensor appearance.
 */

import React from "react";
import { useBLE } from "../../../../bluetooth/context/BLEContext";
import BaseInstructionBlock from "../../../../codeTrack/components/BaseInstructionBlock";
import styles from "../styles/ColorSensorInstructionBlock.module.css";
import { COLOR_OPTIONS } from "./ColorSensorDash";
import { useCustomization } from "../../../../../context/CustomizationContext";
import { getDisplayColor } from "../utils/colorGroups";
import { displayGroup, showCaptions } from "../../../../settings/utils/displayOptions";
import PortLabel from "../../../../settings/components/PortLabel";

// Color mapping for visualization - matching the dashboard colors
const COLOR_MAP = {
    red: "#EB3327",
    green: "#4BA551",
    blue: "#3C90EE",
    yellow: "#FBE376",
    white: "#FFFFFF",
    black: "#000000",
    pink: "#D432A3",
    orange: "#FFA500",
    azure: "#93E6FC",
    purple: "#8A2BE2",
    teal: "#40E0D0",
    unknown: "#FFFFFF",
};

// Unknown icon component
const UnknownIcon = () => (
    <svg
        width="var(--font-size-lg)"
        height="var(--font-size-lg)"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <circle
            cx="20"
            cy="20"
            r="18"
            stroke="#FF0000"
            strokeWidth="3"
            fill="none"
        />
        <line
            x1="10"
            y1="10"
            x2="30"
            y2="30"
            stroke="#FF0000"
            strokeWidth="3"
        />
    </svg>
);

/**
 * Component that visualizes a color sensor instruction
 *
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.configuration - Color sensor configuration
 * @returns {JSX.Element} Color sensor instruction block
 */
const ColorSensorInstructionBlock = ({ configuration }) => {
    const { portStates, DEVICE_TYPES } = useBLE();
    const { port, color: savedColor } = configuration || {};

    // Simplify colors (#33): a folded color shows as its group's color
    const { simplifyColors, displayOptions } = useCustomization();
    const color = getDisplayColor(savedColor, simplifyColors);

    // Check if sensor is connected
    const isConnected = port && portStates?.[port]?.deviceType === DEVICE_TYPES.COLOR_SENSOR;

    // Check if the color is "unknown"
    const isUnknown = color === "unknown";

    // Display the human-readable label (e.g. "Light Blue" for "azure")
    const colorLabel =
        COLOR_OPTIONS.find((option) => option.value === color)?.label || color;

    // "WAIT FOR" shows with captions (Settings > More > Labels); the color
    // name with Color names (Settings > Sense > Color)
    const captions = showCaptions(displayOptions);
    const names = displayGroup(displayOptions, "color").names;
    const fullText = isUnknown ? "WAIT TO SEE NOTHING" : `WAIT FOR ${colorLabel?.toUpperCase() || "COLOR"}`;
    const waitText = isUnknown
        ? [captions && "WAIT TO SEE", names && "NOTHING"].filter(Boolean).join(" ")
        : [captions && "WAIT FOR", names && (colorLabel?.toUpperCase() || "COLOR")].filter(Boolean).join(" ");

    return (
        <BaseInstructionBlock label={`Color sensor ${port}: ${fullText.toLowerCase()}`}>
            <div className={styles.colorSensorVisualization}>
                <div className={styles.sensorContainer}>
                    {/* Realistic sensor visualization with nested structure */}
                    <div className={styles.sensorBody}>
                        <div className={styles.sensorFrame}>
                            <div className={styles.sensorLens}>
                                {isUnknown ? (
                                    <div className={styles.unknownIndicator}>
                                        <UnknownIcon />
                                    </div>
                                ) : (
                                    <div
                                        className={styles.sensorColor}
                                        style={{ backgroundColor: COLOR_MAP[color] || "#CCCCCC" }}
                                    ></div>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className={styles.sensorLabel}><PortLabel
                            kind="Color Sensor"
                            port={port}
                        /></div>
                </div>
                {waitText && <div className={styles.waitLabel}>{waitText}</div>}
            </div>
        </BaseInstructionBlock>
    );
};

export default ColorSensorInstructionBlock;
