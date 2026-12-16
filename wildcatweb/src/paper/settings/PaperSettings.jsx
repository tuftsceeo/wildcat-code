/**
 * @file PaperSettings.jsx
 * @description Paper mode settings screen (handoff 5.11): per card type a
 * picture level and a Hide toggle, plus Sensor identity, Controls and Motion.
 */
import React, { useEffect, useRef, useState } from "react";
import { CARD_TYPES, LEVELS } from "../model";
import { STANDALONE } from "../artwork/assets";
import { G } from "../board/layout";
import Tile, { box, Svg, CardLayer, GlyphLayer, glyphFor } from "../board/Tile";
import { EXTRA_LEVEL_KEYS, SIMPLIFY_KEYS, MOTIONS, CONTRASTS, getSetting, setSetting, isLevelAvailable } from "./paperSettings";
import styles from "./PaperSettings.module.css";

const LEVEL_LABELS = { photo: "Photo", aac: "AAC", paper: "Paper", "paper-color": "Paper+Color", app: "App" };
const MOTION_LABELS = { calm: "Calm", still: "Still" };
const CONTRAST_LABELS = { standard: "Standard", high: "High" };
// Simplify colors (same three switches as wildcatweb, colorGroups.js COLOR_MERGES)
const SIMPLIFY_CHOICES = {
    blues: { label: "Simplify Blues", description: "Light Blue and Teal count as Blue." },
    pinkRed: { label: "Simplify Pink and Red", description: "Pink counts as Red." },
    orangeYellow: { label: "Simplify Orange and Yellow", description: "Orange counts as Yellow." },
};
const TILE_PREVIEW = { direction: ["forward", "wide"], speed: ["fast"], color: ["red"], button: ["press"] };

/** Preview artwork at board scale 1: { w, h, node } */
const previewArt = (key, level) => {
    if (TILE_PREVIEW[key]) {
        const [value, shape = "square"] = TILE_PREVIEW[key];
        const w = shape === "wide" ? G.WIDE_W : G.SQ_W;
        const h = shape === "wide" ? G.WIDE_H : G.SQ_H;
        return { w, h, node: <Tile cardType={key} value={value} level={level} x={0} y={0} shape={shape} /> };
    }
    if (key === "time") {
        const gap = G.VALUE_INSET;
        return {
            w: G.SQ_W * 2 + gap,
            h: G.SQ_H,
            node: (
                <>
                    <GlyphLayer cardType="time" value="timer" level={level} cw={G.SQ_W} ch={G.SQ_H} />
                    <CardLayer shape="square" dx={G.SQ_W + gap} />
                    <div className={styles.timerValue} style={box(G.SQ_W + gap, 0, G.SQ_W, G.SQ_H)}>3</div>
                </>
            ),
        };
    }
    if (key === "sensorIdentity") {
        const g = glyphFor("sensor-identity", "colorSensor", level);
        if (level === "paper") {
            return { w: g.w, h: g.h, node: <div className={styles.notShown} style={box(0, 0, g.w, g.h)}>Not shown at this level</div> };
        }
        return { w: g.w, h: g.h, node: <GlyphLayer cardType="sensor-identity" value="colorSensor" level={level} cw={g.w} ch={g.h} /> };
    }
    if (key === "controls") {
        const go = STANDALONE.go;
        return { w: go.w, h: go.h, node: <Svg svg={go.svg} style={box(0, 0, go.w, go.h)} /> };
    }
    return null;
};

/** Live preview (handoff 5.11): plays the press (6.3) once when the level changes */
const Preview = ({ rowKey, level, still }) => {
    const [pressKey, setPressKey] = useState(0);
    const prev = useRef(level);
    useEffect(() => {
        if (prev.current !== level) {
            prev.current = level;
            setPressKey((k) => k + 1);
        }
    }, [level]);
    const art = previewArt(rowKey, level);
    return (
        <div className={styles.preview} aria-hidden="true" data-preview={rowKey} data-level={level}>
            {art && (
                <div
                    key={pressKey}
                    className={`${styles.previewArt} ${pressKey && !still ? styles.press : ""}`}
                    style={{ width: art.w, height: art.h }}
                >
                    {art.node}
                </div>
            )}
        </div>
    );
};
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
            <Preview rowKey={key} level={getSetting(settings, `level.${key}`)} still={getSetting(settings, "motion") === "still"} />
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
                            aria-label={`Hide ${ROW_LABELS[key]}`}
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
                <div className={styles.row}>
                    <div className={styles.label}>Contrast</div>
                    <div className={styles.preview} aria-hidden="true" />
                    <Segmented
                        label="Contrast"
                        options={CONTRASTS}
                        labels={CONTRAST_LABELS}
                        value={getSetting(settings, "contrast")}
                        isAvailable={() => true}
                        onSelect={(v) => update("contrast", v)}
                    />
                    <div className={styles.toggle} />
                </div>
                <h3 className={styles.sectionTitle}>Simplify colors</h3>
                {SIMPLIFY_KEYS.map((k) => (
                    <div className={styles.row} key={`simplify.${k}`}>
                        <div className={styles.label}>{SIMPLIFY_CHOICES[k].label}</div>
                        <div className={styles.preview} aria-hidden="true" />
                        <div className={styles.note}>{SIMPLIFY_CHOICES[k].description}</div>
                        <div className={styles.toggle}>
                            <label className={styles.toggleLabel}>
                                <input
                                    type="checkbox"
                                    role="switch"
                                    aria-label={SIMPLIFY_CHOICES[k].label}
                                    checked={!!getSetting(settings, `simplify.${k}`)}
                                    onChange={(e) => update(`simplify.${k}`, e.target.checked)}
                                />
                                On
                            </label>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PaperSettings;
