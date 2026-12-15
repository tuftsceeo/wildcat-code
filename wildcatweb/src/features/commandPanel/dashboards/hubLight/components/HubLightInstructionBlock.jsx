/**
 * @file HubLightInstructionBlock.jsx
 * @description Step panel picture for a Hub light step (#37).
 */

import React from "react";
import BaseInstructionBlock from "../../../../codeTrack/components/BaseInstructionBlock";
import HubPicture from "./HubPicture";
import { getLightOption } from "../utils/lightColors";
import { useCustomization } from "../../../../../context/CustomizationContext";
import { displayGroup, showCaptions } from "../../../../settings/utils/displayOptions";
import styles from "../styles/HubLight.module.css";

const HubLightInstructionBlock = ({ configuration }) => {
    const option = getLightOption(configuration?.color);
    const { displayOptions } = useCustomization();
    const full = option.hex ? `HUB LIGHT ${option.label.toUpperCase()}` : "HUB LIGHT OFF";
    // "HUB LIGHT" shows with captions; the color name with Hub Lights labels
    const words = [showCaptions(displayOptions) && "HUB LIGHT", displayGroup(displayOptions, "lights").labels && (option.hex ? option.label.toUpperCase() : "OFF")]
        .filter(Boolean)
        .join(" ");
    return (
        <BaseInstructionBlock label={full}>
            <div className={styles.blockVisualization}>
                <HubPicture
                    color={option.value}
                    large
                />
                {words && <div className={styles.blockLabel}>{words}</div>}
            </div>
        </BaseInstructionBlock>
    );
};

export default HubLightInstructionBlock;
