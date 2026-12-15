/**
 * @file PositionInstructionBlock.jsx
 * @description Middle panel picture for a Motor position step (#38): each
 * motor's dial at the angle the step turns it to.
 */

import React from "react";
import BaseInstructionBlock from "../../../../codeTrack/components/BaseInstructionBlock";
import { PositionDial } from "./PositionDial";
import { PositionAngle } from "./PositionAngle";
import { useCustomization } from "../../../../../context/CustomizationContext";
import { toConfigArray } from "../../../../../common/utils/actionSubtypes";
import styles from "../styles/PositionDash.module.css";

const PositionInstructionBlock = ({ configuration }) => {
    const { displayOptions } = useCustomization();
    const angleMode = displayOptions?.position?.angle || "hidden";
    const configs = toConfigArray(configuration).filter((config) => config.port && typeof config.position === "number");
    return (
        <BaseInstructionBlock>
            <div className={styles.blockContainer}>
                {configs.map(({ port, position }) => (
                    <div
                        key={port}
                        className={styles.blockMotor}
                    >
                        <div className={styles.blockDial}>
                            <PositionDial
                                position={position}
                                changed
                            />
                        </div>
                        <div className={styles.blockLabel}>
                            MOTOR {port}
                            {angleMode !== "hidden" && (
                                <>
                                    <br />
                                    TO <PositionAngle position={position} mode={angleMode} />
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </BaseInstructionBlock>
    );
};

export default PositionInstructionBlock;
