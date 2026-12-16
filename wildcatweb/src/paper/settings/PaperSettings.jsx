/**
 * @file PaperSettings.jsx
 * @description Paper mode settings screen (handoff 5.11): per card type a
 * picture level and a Hide toggle, plus Sensor identity, Controls and Motion.
 */
import React from "react";
import { CARD_TYPES, LEVELS } from "../model";
import { EXTRA_LEVEL_KEYS, MOTIONS, getSetting, setSetting, isLevelAvailable } from "./paperSettings";
import styles from "./PaperSettings.module.css";

const LEVEL_LABELS = { photo: "Photo", aac: "AAC", paper: "Paper", "paper-color": "Paper+Color", app: "App" };
const MOTION_LABELS = { calm: "Calm", still: "Still" };
const ROW_LABELS = {
    direction: "Direction", speed: "Speed", color: "Color", button: "Button", time: "Time",
    sensorIdentity: "Sensor identity", controls: "Controls",
};

const Segmented = ({ label, options, labels, value, isAvailable, onSelect, note }) => {
    const enabled = options.filter(isAvailable);
    const onKeyDown = (e) => {
        const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!dir || !enabled.length) return;
        e.preventDefault();
        const i = enabled.indexOf(value);
        const next = enabled[(i + dir + enabled.length) % enabled.length];
        onSelect(next);
        const btn = e.currentTarget.querySelector(`[data-value="${next}"]`);
        if (btn) btn.focus();
    };
    return (
        <div>
            <div role="radiogroup" aria-label={label} className={styles.segmented} onKeyDown={onKeyDown}>
                {options.map((opt) => {
                    const available = isAvailable(opt);
                    const selected = opt === value;
                    return (
                        <button
                            key={opt}
                            type="button"
                            role="radio"
                            data-value={opt}
                            aria-checked={selected}
                            aria-disabled={available ? undefined : "true"}
                            tabIndex={selected || (!enabled.includes(value) && opt === enabled[0]) ? 0 : -1}
                            className={`${styles.option} ${selected ? styles.selected : ""} ${available ? "" : styles.unavailable}`}
                            onClick={() => available && onSelect(opt)}
                        >
                            {labels[opt]}
                        </button>
                    );
                })}
            </div>
            {note && <div className={styles.note}>{note}</div>}
        </div>
    );
};

const PaperSettings = ({ open, onClose, settings, onChange }) => {
    if (!open) return null;
    const update = (key, value) => {
        const next = setSetting(settings, key, value);
        if (next !== settings && onChange) onChange(next);
    };
    const levelRow = (key, hideable) => (
        <div className={styles.row} key={key}>
            <div className={styles.label}>{ROW_LABELS[key]}</div>
            <div className={styles.preview} aria-hidden="true" />
            <Segmented
                label={`${ROW_LABELS[key]} pictures`}
                options={LEVELS}
                labels={LEVEL_LABELS}
                value={getSetting(settings, `level.${key}`)}
                isAvailable={isLevelAvailable}
                onSelect={(v) => update(`level.${key}`, v)}
                note="Photo, AAC, App: no pictures yet"
            />
            <div className={styles.toggle}>
                {hideable && (
                    <label className={styles.toggleLabel}>
                        <input
                            type="checkbox"
                            checked={!!getSetting(settings, `hidden.${key}`)}
                            onChange={(e) => update(`hidden.${key}`, e.target.checked)}
                        />
                        Hide
                    </label>
                )}
            </div>
        </div>
    );
    return (
        <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="paper-settings-title">
            <div className={styles.header}>
                <h2 id="paper-settings-title" className={styles.title}>SETTINGS</h2>
                <button type="button" className={styles.done} onClick={onClose}>Done</button>
            </div>
            <div className={styles.rows}>
                {CARD_TYPES.map((t) => levelRow(t, true))}
                {EXTRA_LEVEL_KEYS.map((k) => levelRow(k, false))}
                <div className={styles.row}>
                    <div className={styles.label}>Motion</div>
                    <div className={styles.preview} aria-hidden="true" />
                    <Segmented
                        label="Motion"
                        options={MOTIONS}
                        labels={MOTION_LABELS}
                        value={getSetting(settings, "motion")}
                        isAvailable={() => true}
                        onSelect={(v) => update("motion", v)}
                    />
                    <div className={styles.toggle} />
                </div>
            </div>
        </div>
    );
};

export default PaperSettings;
