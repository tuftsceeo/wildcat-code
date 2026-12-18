/**
 * @file HubLightDash.jsx
 * @description Hub light step (#37): light the hub button in a color, or turn
 * it off. Laid out like the color sensor dashboard. The headings and the
 * color name show only if Settings > Actions > Hub Lights turns them on: the
 * hub picture already shows the color.
 */

import React, { memo, useState } from "react";
import usePlayOnce from "../../../../../common/hooks/usePlayOnce";
import HubPicture from "./HubPicture";
import { LIGHT_OPTIONS, getLightOption } from "../utils/lightColors";
import { useCustomization } from "../../../../../context/CustomizationContext";
import { displayGroup } from "../../../../settings/utils/displayOptions";
import styles from "../styles/HubLight.module.css";

/** Off circle: a slashed ring */
const OffIcon = () => (
    <svg
        className={styles.offIcon}
        viewBox="0 0 24 24"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        aria-hidden="true"
    >
        <circle
            cx="12"
            cy="12"
            r="9"
        />
        <line
            x1="5.6"
            y1="5.6"
            x2="18.4"
            y2="18.4"
        />
    </svg>
);

/**
 * @component
 * @param {Object} props
 * @param {Function} props.onUpdate - Called with {color}
 * @param {Object|null} props.configuration - Current configuration
 */
export const HubLightDash = ({ onUpdate, configuration }) => {
    const selected = configuration?.color;
    const shown = getLightOption(selected);
    const { displayOptions } = useCustomization();
    const showLabels = displayGroup(displayOptions, "lights").labels;

    // Micro-animation: rainbow sweep then the color glows on; Off fades the old color
    const [animKey, playAnim] = usePlayOnce();
    const [fadeFrom, setFadeFrom] = useState(null);
    const choose = (value) => {
        setFadeFrom(shown.hex || null);
        playAnim();
        if (onUpdate) onUpdate({ color: value });
    };

    return (
        <div className={styles.hubLightDash}>
            {showLabels && <div className={styles.dashLabel}>Hub Light</div>}
            <div className={`${styles.preview} ${showLabels ? "" : styles.previewCompact}`}>
                <HubPicture
                    color={selected || "off"}
                    playKey={animKey}
                    fadeFrom={fadeFrom}
                />
                {showLabels && (
                    <div className={styles.previewText}>
                        <span>Hub Light:</span>
                        <span className={styles.previewValue}>{selected ? shown.label : "Pick a color"}</span>
                    </div>
                )}
            </div>

            {showLabels && <div className={styles.paletteLabel}>Light Color</div>}
            <div className={styles.colorCircles}>
                {LIGHT_OPTIONS.map((option) => {
                    const isOn = selected === option.value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            className={`${styles.colorCircle} ${option.hex ? "" : styles.offCircle} ${isOn ? styles.selected : ""}`}
                            style={option.hex ? { backgroundColor: option.hex } : undefined}
                            onClick={() => choose(option.value)}
                            aria-label={option.hex ? `Light ${option.label}` : "Light off"}
                            aria-pressed={isOn}
                        >
                            {!option.hex && <OffIcon />}
                            {isOn && <span className={styles.selectedIndicator} />}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default memo(HubLightDash);
