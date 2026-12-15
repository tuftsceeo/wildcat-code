/**
 * @file HubLightInstructionBlock.jsx
 * @description Step panel picture for a Hub light step (#37).
 */

import React from "react";
import BaseInstructionBlock from "../../../../codeTrack/components/BaseInstructionBlock";
import HubPicture from "./HubPicture";
import { getLightOption } from "../utils/lightColors";
import styles from "../styles/HubLight.module.css";

const HubLightInstructionBlock = ({ configuration }) => {
    const option = getLightOption(configuration?.color);
    return (
        <BaseInstructionBlock>
            <div className={styles.blockVisualization}>
                <HubPicture
                    color={option.value}
                    large
                />
                <div className={styles.blockLabel}>{option.hex ? `HUB LIGHT ${option.label.toUpperCase()}` : "HUB LIGHT OFF"}</div>
            </div>
        </BaseInstructionBlock>
    );
};

export default HubLightInstructionBlock;
