/**
 * @file GoStop.jsx
 * @description Play and Stop controls (handoff 5.5; called Go in the handoff).
 * Paper uses the same words as the regular app: PLAY and WAIT. Stop is inactive (opacity .4) when nothing runs.
 */

import React, { useEffect, useRef, useState } from "react";
import { STANDALONE } from "../artwork/assets";
import { G } from "./layout";
import { box } from "./Tile";
import styles from "./GoStop.module.css";

const GoStop = ({ running = false, onGo, onStop, dy = 0, dx = 0 }) => {
    // Back to ready after a run that ended by itself: Go pops (handoff 6.9); not after Stop (6.14)
    const [pop, setPop] = useState(0);
    const wasRunning = useRef(running);
    const stopped = useRef(false);
    useEffect(() => {
        if (wasRunning.current && !running && !stopped.current) setPop((n) => n + 1);
        if (running) stopped.current = false;
        wasRunning.current = running;
    }, [running]);
    const stop = (e) => {
        stopped.current = true;
        if (onStop) onStop(e);
    };
    return (
    <>
        <button
            type="button"
            className={`${styles.control} ${styles.go} ${running ? styles.goRunning : pop ? styles[`pop${pop % 2}`] : ""}`}
            style={box(G.GO.x + dx, G.GO.y + dy, G.GO.w, G.GO.h)}
            aria-label="Play"
            disabled={running}
            onClick={onGo}
        >
            <span className={styles.art} dangerouslySetInnerHTML={{ __html: STANDALONE.go.svg }} />
        </button>
        <button
            type="button"
            className={`${styles.control} ${styles.stop} ${running ? "" : styles.stopInactive}`}
            style={box(G.STOP.x + dx, G.STOP.y + dy, G.STOP.w, G.STOP.h)}
            aria-label="Stop"
            disabled={!running}
            onClick={stop}
        >
            <span className={styles.art} dangerouslySetInnerHTML={{ __html: STANDALONE.stop.svg }} />
        </button>
    </>
    );
};

export default GoStop;
