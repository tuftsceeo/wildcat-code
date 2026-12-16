/**
 * @file TopBar.jsx
 * @description Top bar with Undo (left), Bluetooth and Settings (right). Undo is inert for now.
 */

import React from "react";
import { STANDALONE, UNDO } from "../artwork/assets";
import { G, CANVAS, TOP_BAR_H } from "./layout";
import { box } from "./Tile";
import styles from "./TopBar.module.css";

const IconButton = ({ rect, svg, label, onClick, disabled }) => (
    <button
        type="button"
        className={styles.icon}
        style={box(rect.x, rect.y, rect.w, rect.h)}
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
    >
        <span className={styles.art} dangerouslySetInnerHTML={{ __html: svg }} />
    </button>
);

const TopBar = ({ onUndo, canUndo = false, onBluetooth, onOpenSettings }) => (
    <div className={styles.bar} style={box(0, 0, CANVAS.w, TOP_BAR_H)}>
        <IconButton rect={G.UNDO} svg={UNDO.svg} label="Undo" onClick={onUndo} disabled={!canUndo || !onUndo} />
        <IconButton rect={G.BT} svg={STANDALONE.bluetooth.svg} label="Bluetooth" onClick={onBluetooth} />
        <IconButton rect={G.GEAR} svg={STANDALONE.settings.svg} label="Settings" onClick={onOpenSettings} />
    </div>
);

export default TopBar;
