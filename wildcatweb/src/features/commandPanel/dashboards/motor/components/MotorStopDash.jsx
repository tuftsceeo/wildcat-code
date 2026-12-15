/**
 * @file MotorStopDash.jsx
 * @description Stop step (#36). One bar per motor: STOP stops that motor,
 * KEEP GOING leaves it running. The words show only if Settings > Actions >
 * Stop turns them on: a solid red bar and a dashed outline already say it.
 */

import React, { memo } from "react";
import { CircleStop } from "lucide-react";
import { useMotorPorts } from "./useMotorPorts";
import { MotorRowHeader, MotorFace, MotorDashMessage } from "./DirectionDash";
import { useCustomization } from "../../../../../context/CustomizationContext";
import { displayGroup } from "../../../../settings/utils/displayOptions";
import styles from "../styles/DirectionDash.module.css";

/**
 * @component
 * @param {Object} props
 * @param {Function} props.onUpdate - Called with [{port, stop: true}] or null
 * @param {Array|Object|null} props.configuration - Current configuration
 */
export const MotorStopDash = ({ onUpdate, configuration }) => {
    const { isConnected, rows, setPortConfig, dismiss } = useMotorPorts(configuration, onUpdate);
    const { displayOptions } = useCustomization();
    const showWords = displayGroup(displayOptions, "stop").words;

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
                                <button
                                    type="button"
                                    className={`${styles.bar} ${styles.stopBar} ${isStop ? styles.active : ""}`}
                                    onClick={() => setPortConfig(port, isStop ? null : { port, stop: true })}
                                    disabled={disconnected}
                                    aria-pressed={isStop}
                                    aria-label={`Stop motor ${port}`}
                                    title={isStop ? "Stop" : "Keep going"}
                                >
                                    <CircleStop
                                        className={styles.barIcon}
                                        aria-hidden="true"
                                    />
                                    {showWords && <span className={styles.stopText}>{isStop ? "Stop" : "Keep going"}</span>}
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
