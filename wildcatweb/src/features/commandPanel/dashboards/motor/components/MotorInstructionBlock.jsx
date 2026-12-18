/**
 * @file MotorInstructionBlock.jsx
 * @description Block for visualizing motor instructions in the code track,
 * supporting both single and multiple motor configurations.
 */

import React from "react";
import PortLabel from "../../../../settings/components/PortLabel";
import BaseInstructionBlock from "../../../../codeTrack/components/BaseInstructionBlock";
import MotorAnimation from "./MotorAnimation";
import styles from "../../../../codeTrack/styles/CodingTrack.module.css";

/**
 * Block for visualizing motor instructions
 *
 * @component
 * @param {Object} props - Component props
 * @param {Object|Array} props.configuration - Motor configuration
 * @returns {JSX.Element} Visualization of motor instruction
 */
const MotorInstructionBlock = ({ configuration }) => {
    // Port name under each motor (Settings > More > Labels); the block's
    // screen-reader label always says "Motor A"
    const name = (port) => (
        <PortLabel
            kind="Motor"
            port={port}
        />
    );
    const ports = (Array.isArray(configuration) ? configuration : configuration ? [configuration] : []).map((config) => config.port || "A");
    const label = ports.map((port) => `Motor ${port}`).join(", ");
    // Handle empty configuration
    if (!configuration) {
        return (
            <BaseInstructionBlock>
                <div className={styles.emptyInstruction}>
                    <p className={styles.emptyText}>No motor configured</p>
                </div>
            </BaseInstructionBlock>
        );
    }

    // Handle multiple motors if present
    if (Array.isArray(configuration) && configuration.length > 0) {
        // If there are multiple motors, render them together
        if (configuration.length > 1) {
            // Sort motors by port letter
            const sortedConfiguration = [...configuration].sort((a, b) => {
                const portA = (a.port || "A").toUpperCase();
                const portB = (b.port || "A").toUpperCase();
                return portA.localeCompare(portB);
            });

            return (
                <BaseInstructionBlock label={label}>
                    <div className={styles.multiMotorContainer}>
                        {sortedConfiguration.map((config, index) => (
                            <div
                                key={`motor-${config.port || index}`}
                                className={styles.motorContainer}
                            >
                                <MotorAnimation
                                    speed={config.speed || 0}
                                    active={true}
                                    port={config.port || "A"}
                                />
                                <div className={styles.motorLabel}>{name(config.port || "A")}</div>
                            </div>
                        ))}
                    </div>
                </BaseInstructionBlock>
            );
        }

        // If there's just one motor in the array
        const config = configuration[0];
        return (
            <BaseInstructionBlock label={label}>
                <MotorAnimation
                    speed={config.speed || 0}
                    active={true}
                    port={config.port || "A"}
                />
                <div className={styles.motorLabel}>{name(config.port || "A")}</div>
            </BaseInstructionBlock>
        );
    }

    // Single motor configuration (not in an array)
    return (
        <BaseInstructionBlock label={label}>
            <MotorAnimation
                speed={configuration.speed || 0}
                active={true}
                port={configuration.port || "A"}
            />
            <div className={styles.motorLabel}>{name(configuration.port || "A")}</div>
        </BaseInstructionBlock>
    );
};

export default MotorInstructionBlock;
