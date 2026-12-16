/**
 * @file PaperCardSettings.jsx
 * @description Cards tab of the settings menu in the paper layout (handoff 5.11):
 * per card type a picture level and a Hide toggle, the Controls level and
 * Component icons. Reads and writes paperOptions in CustomizationContext.
 */
import React, { useEffect, useRef, useState } from "react";
import { CARD_TYPES, LEVELS, AVAILABLE_LEVELS } from "../model";
import { useCustomization } from "../../context/CustomizationContext";
import { STANDALONE } from "../artwork/assets";
import { G } from "../board/layout";
import Tile, { box, Svg, CardLayer, GlyphLayer } from "../board/Tile";
import styles from "./PaperCardSettings.module.css";

const isLevelAvailable = (level) => AVAILABLE_LEVELS.includes(level);

const LEVEL_LABELS = { photo: "Photo", aac: "AAC", paper: "Paper", "paper-color": "Paper+Color", app: "App" };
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
    controls: "Controls",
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

const PaperCardSettings = () => {
    const { paperOptions, setPaperOptions, reduceMotion } = useCustomization();
    const { levels, hidden, componentIcons } = paperOptions;
    const still = reduceMotion;
    const levelRow = (key, hideable) => (
        <div className={styles.row} key={key}>
            <div className={styles.label}>{ROW_LABELS[key]}</div>
            <Preview rowKey={key} level={levels[key]} still={still} />
            <Segmented
                label={`${ROW_LABELS[key]} pictures`}
                options={LEVELS}
                labels={LEVEL_LABELS}
                value={levels[key]}
                isAvailable={isLevelAvailable}
                onSelect={(v) => setPaperOptions({ ...paperOptions, levels: { ...levels, [key]: v } })}
                note="Photo, AAC, App: no pictures yet"
            />
            <div className={styles.toggle}>
                {hideable && (
                    <label className={styles.toggleLabel}>
                        <input
                            type="checkbox"
                            aria-label={`Hide ${ROW_LABELS[key]}`}
                            checked={!!hidden[key]}
                            onChange={(e) => setPaperOptions({ ...paperOptions, hidden: { ...hidden, [key]: e.target.checked } })}
                        />
                        Hide
                    </label>
                )}
            </div>
        </div>
    );
    return (
        <div className={styles.rows} data-testid="paper-card-settings">
            {CARD_TYPES.map((t) => levelRow(t, true))}
            {levelRow("controls", false)}
            <div className={styles.row}>
                <div className={styles.label}>Component icons</div>
                <div className={styles.preview} aria-hidden="true" />
                <div className={styles.note}>Show the color sensor and button icons.</div>
                <div className={styles.toggle}>
                    <label className={styles.toggleLabel}>
                        <input
                            type="checkbox"
                            role="switch"
                            aria-label="Component icons"
                            checked={componentIcons}
                            onChange={(e) => setPaperOptions({ ...paperOptions, componentIcons: e.target.checked })}
                        />
                        On
                    </label>
                </div>
            </div>
        </div>
    );
};

export default PaperCardSettings;
