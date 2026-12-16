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
 */
const Tray = ({ level, hidden = {} }) => (
    <div className={styles.tray} data-tray-level={levelFor(level, "default")}>
        {trayTiles(level, hidden).map((t) =>
            t.cardType === "sensor-identity" ? (
                <div key={`${t.cardType}-${t.value}`} className={styles.identity} style={box(t.x, t.y, t.w, t.h)}>
                    <GlyphLayer cardType={t.cardType} value={t.value} level={level} cw={t.w} ch={t.h} />
                </div>
            ) : (
                <Tile key={`${t.cardType}-${t.value}`} {...t} level={level} drag="tray" />
            ),
        )}
    </div>
);

export default Tray;
