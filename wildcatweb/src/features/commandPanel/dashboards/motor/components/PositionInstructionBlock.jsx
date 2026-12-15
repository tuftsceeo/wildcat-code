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
import { formatPosition } from "../utils/positionUtils";
import { showCaptions } from "../../../../settings/utils/displayOptions";
import PortLabel from "../../../../settings/components/PortLabel";
import { toConfigArray } from "../../../../../common/utils/actionSubtypes";
import styles from "../styles/PositionDash.module.css";

const PositionInstructionBlock = ({ configuration }) => {
    const { displayOptions } = useCustomization();
    const angleMode = displayOptions?.position?.angle || "hidden";
    const captions = showCaptions(displayOptions);
    const configs = toConfigArray(configuration).filter((config) => config.port && typeof config.position === "number");
    return (
        <BaseInstructionBlock label={configs.map(({ port, position }) => `Motor ${port} to ${formatPosition(position)}`).join(", ")}>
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
                            <PortLabel
                                kind="Motor"
                                port={port}
                            />
                            {angleMode !== "hidden" && (
                                <>
                                    <br />
                                    {captions && "TO "}
                                    <PositionAngle position={position} mode={angleMode} />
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
