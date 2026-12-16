/**
 * @file GoStop.jsx
 * @description Go and Stop controls (handoff 5.5). Stop is inactive (opacity .4) when nothing runs.
 */

import React from "react";
import { STANDALONE } from "../artwork/assets";
import { G } from "./layout";
import { box } from "./Tile";
import styles from "./GoStop.module.css";

const GoStop = ({ running = false, onGo, onStop }) => (
    <>
        <button
            type="button"
            className={`${styles.control} ${running ? styles.goRunning : ""}`}
            style={box(G.GO.x, G.GO.y, G.GO.w, G.GO.h)}
            aria-label="Go"
            disabled={running}
            onClick={onGo}
        >
            <span className={styles.art} dangerouslySetInnerHTML={{ __html: STANDALONE.go.svg }} />
        </button>
        <button
            type="button"
            className={`${styles.control} ${running ? "" : styles.stopInactive}`}
            style={box(G.STOP.x, G.STOP.y, G.STOP.w, G.STOP.h)}
            aria-label="Stop"
            disabled={!running}
            onClick={onStop}
        >
            <span className={styles.art} dangerouslySetInnerHTML={{ __html: STANDALONE.stop.svg }} />
        </button>
    </>
);

export default GoStop;
