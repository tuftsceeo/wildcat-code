/**
 * @file PositionInstructionBlock.jsx
 * @description Middle panel picture for a Motor position step (#38): each
 * motor's dial at the angle the step turns it to.
 */

import React from "react";
import BaseInstructionBlock from "../../../../codeTrack/components/BaseInstructionBlock";
import { PositionDial } from "./PositionDial";
import { formatPosition } from "../utils/positionUtils";
import { toConfigArray } from "../../../../../common/utils/actionSubtypes";
import styles from "../styles/PositionDash.module.css";

const PositionInstructionBlock = ({ configuration }) => {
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
                            <br />
                            TO {formatPosition(position)}
                        </div>
                    </div>
                ))}
            </div>
        </BaseInstructionBlock>
    );
};

export default PositionInstructionBlock;
