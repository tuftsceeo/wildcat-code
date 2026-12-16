/**
 * @file TopBar.jsx
 * @description Fixed chrome above the scaled board (handoff Q4): 56 CSS px tall,
 * as wide as the rendered board. Undo (and Redo) on the left; Bluetooth and Settings on the right.
 * Icons are drawn at their artwork size (scale 1), centred in 48 x 48 hit areas.
 */

import React from "react";
import { STANDALONE, UNDO } from "../artwork/assets";
import styles from "./TopBar.module.css";

const IconButton = ({ art, label, onClick, disabled, className = "", children }) => (
    <button
        type="button"
        className={`${styles.icon} ${className}`}
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
    >
        <span
            className={styles.art}
            style={{ width: art.w, height: art.h }}
            dangerouslySetInnerHTML={{ __html: art.svg }}
        />
        {children}
    </button>
);

const TopBar = ({ width, onUndo, canUndo = false, undoMode = "undo", onRedo, canRedo = false, onBluetooth, bluetoothConnected = false, onOpenSettings }) => (
    <div className={styles.bar} style={{ width }}>
        {/* Undo follows the app's undoMode: "off" none, "undo", "redo" Undo + Redo */}
        <div className={styles.left}>
            {undoMode !== "off" && (
                <IconButton art={UNDO} label="Undo" onClick={onUndo} disabled={!canUndo || !onUndo} />
            )}
            {undoMode === "redo" && (
                <IconButton art={UNDO} label="Redo" onClick={onRedo} disabled={!canRedo || !onRedo} className={styles.redo} />
            )}
        </div>
        <div className={styles.right}>
            <IconButton
                art={STANDALONE.bluetooth}
                label={bluetoothConnected ? "Bluetooth: connected" : "Bluetooth: not connected"}
                onClick={onBluetooth}
                className={`${styles.bluetooth} ${bluetoothConnected ? styles.connected : styles.off}`}
            >
                {bluetoothConnected && <span className={styles.dot} aria-hidden="true" />}
            </IconButton>
            <IconButton art={STANDALONE.settings} label="Settings" onClick={onOpenSettings} />
        </div>
    </div>
);

export default TopBar;
