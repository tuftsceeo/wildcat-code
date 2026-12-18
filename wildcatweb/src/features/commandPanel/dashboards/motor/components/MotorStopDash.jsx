/**
 * @file MotorStopDash.jsx
 * @description Stop step (#36). One bar per motor, drawn as a switch: on
 * (stop-sign red, knob at the right) stops that motor; off (gray, knob at the
 * left) leaves it running. The word STOP always shows on every bar: it is a
 * critical sight word. Screen readers hear "Stop motor A, switch, on/off".
 */

import React, { memo } from "react";
import { CircleStop } from "lucide-react";
import { useMotorPorts } from "./useMotorPorts";
import { MotorRowHeader, MotorFace, MotorDashMessage } from "./DirectionDash";
import styles from "../styles/DirectionDash.module.css";

/**
 * @component
 * @param {Object} props
 * @param {Function} props.onUpdate - Called with [{port, stop: true}] or null
 * @param {Array|Object|null} props.configuration - Current configuration
 */
export const MotorStopDash = ({ onUpdate, configuration }) => {
    const { isConnected, rows, setPortConfig, dismiss } = useMotorPorts(configuration, onUpdate);

    if (!isConnected || rows.length === 0) {
        return (
            <div className={styles.dashContainer}>
                <MotorDashMessage isConnected={isConnected} />
            </div>
        );
    }

    return (
        <div className={styles.dashContainer}>
            {rows.map(({ port, config, disconnected }) => {
                const isStop = !!config?.stop;
                return (
                    <div
                        key={port}
                        className={`${styles.motorRow} ${disconnected ? styles.disconnected : ""}`}
                        data-port={port}
                    >
                        <MotorRowHeader
                            port={port}
                            disconnected={disconnected}
                            onDismiss={dismiss}
                        />
                        <div className={styles.rowBody}>
                            <MotorFace
                                port={port}
                                tone="stopped"
                            />
                            <div className={styles.bars}>
                                {/* A switch: off is gray with the knob at the left,
                                    on is stop-sign red with the knob at the right.
                                    The word STOP always shows. */}
                                <button
                                    type="button"
                                    role="switch"
                                    className={`${styles.bar} ${styles.stopBar} ${isStop ? styles.active : ""}`}
                                    onClick={() => setPortConfig(port, isStop ? null : { port, stop: true })}
                                    disabled={disconnected}
                                    aria-checked={isStop}
                                    aria-label={`Stop motor ${port}`}
                                >
                                    <span
                                        className={styles.stopKnob}
                                        aria-hidden="true"
                                    />
                                    <CircleStop
                                        className={styles.barIcon}
                                        aria-hidden="true"
                                    />
                                    <span
                                        className={styles.stopText}
                                        aria-hidden="true"
                                    >
                                        Stop
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default memo(MotorStopDash);
