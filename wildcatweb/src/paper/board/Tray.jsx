/**
 * @file Tray.jsx
 * @description Tray groups (handoff 5.4): one per card type; hidden types are not rendered.
 */

import React from "react";
import { trayTiles, levelFor } from "./layout";
import Tile, { GlyphLayer, box } from "./Tile";
import styles from "./Tray.module.css";

/**
 * @param {Object} props
 * @param {string} props.level - Picture level
 * @param {Object} [props.hidden] - cardType -> bool
 * @param {Object} [props.lift] - {cardType, value, rect} of a tray tile being dragged (handoff 6.8)
 */
const phaseFor = (t, lift) => {
    if (!lift || lift.cardType !== t.cardType || lift.value !== t.value) return undefined;
    const away = Math.abs(lift.rect.x - t.x) >= t.w || Math.abs(lift.rect.y - t.y) >= t.h;
    return away ? "refill" : "lifted";
};

/** Direction tray cards show their empty speed spot unless speed is hidden (spec 3) */
export const hasSpot = (t, hidden = {}) =>
    t.cardType === "direction" && t.value !== "stop-motor" && !hidden.speed;

const Tray = ({ level, hidden = {}, lift }) => (
    <div className={styles.tray} data-tray-level={levelFor(level, "default")}>
        {trayTiles(level, hidden).map((t) =>
            t.cardType === "sensor-identity" ? (
                <div key={`${t.cardType}-${t.value}`} className={styles.identity} style={box(t.x, t.y, t.w, t.h)}>
                    <GlyphLayer cardType={t.cardType} value={t.value} level={level} cw={t.w} ch={t.h} />
                </div>
            ) : (
                <Tile key={`${t.cardType}-${t.value}`} {...t} level={level} drag="tray" phase={phaseFor(t, lift)} spot={hasSpot(t, hidden)} />
            ),
        )}
    </div>
);

export default Tray;
