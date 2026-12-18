/**
 * @file DirectionDash.jsx
 * @description Clockwise and Counterclockwise steps (#36). Each motor row has
 * a picture of the motor and three speed bars, slow to fast left to right for
 * both directions; a taller bar is a faster speed. The reset mark (or tapping
 * the selected bar again) leaves that motor out of the step.
 */

import React, { memo, useState } from "react";
import { BluetoothSearching, Cable, Rabbit, Turtle, Snail, Undo2 } from "lucide-react";
import DashMotorAnimation from "./DashMotorAnimation";
import { useMotorPorts } from "./useMotorPorts";
import { DIRECTION_LEVELS, directionSpeed, directionPictureSpeed, speedLevel } from "../utils/directionUtils";
import PortLabel from "../../../../settings/components/PortLabel";
import styles from "../styles/DirectionDash.module.css";
import usePlayOnce from "../../../../../common/hooks/usePlayOnce";

const LEVEL_ICONS = { slow: Snail, medium: Turtle, fast: Rabbit };

/**
 * Reset mark: leaves the motor out of this step. Pass show only when the
 * motor has a setting in this step.
 */
export const MotorResetButton = ({ port, show, onReset }) =>
    show ? (
        <button
            type="button"
            className={styles.resetButton}
            onClick={() => onReset(port, null)}
            aria-label={`Reset Motor ${port}: leave it out of this step`}
        >
            <Undo2 aria-hidden="true" />
        </button>
    ) : null;

/** Header with the port name, and Dismiss for an unplugged motor. children
 * (such as the reset mark) go at the right end. */
export const MotorRowHeader = ({ port, disconnected, onDismiss, children }) => (
    <div className={styles.rowHeader}>
        <PortLabel
            kind="Motor"
            port={port}
            className={styles.portLabel}
        />
        {disconnected && (
            <>
                <span className={styles.disconnectedLabel}>Disconnected</span>
                <button
                    type="button"
                    className={styles.dismissButton}
                    onClick={() => onDismiss(port)}
                    aria-label={`Dismiss disconnected Motor ${port}`}
                >
                    ✕
                </button>
            </>
        )}
        {children && <span className={styles.rowHeaderEnd}>{children}</span>}
    </div>
);

/**
 * Picture of a motor. tone sets its color: "cw", "ccw" or "stopped".
 */
export const MotorFace = ({ port, tone, pictureSpeed = 0, active = true, playKey = 0 }) => (
    <div
        className={`${styles.motorFace} ${styles[`tone_${tone}`] || ""}`}
        aria-hidden="true"
    >
        <DashMotorAnimation
            speed={pictureSpeed}
            active={active}
            port={port}
            playKey={playKey}
        />
    </div>
);

/** Message shown when there is nothing to configure */
export const MotorDashMessage = ({ isConnected }) =>
    !isConnected ? (
        <div className={styles.noConnection}>
            <BluetoothSearching size={24} />
            <span>Connect robot</span>
        </div>
    ) : (
        <div className={styles.noMotors}>
            <Cable />
            <span>Connect motor</span>
        </div>
    );

const DIRECTION_TEXT = { cw: "clockwise", ccw: "counterclockwise" };

/**
 * @component
 * @param {Object} props
 * @param {string} props.direction - "cw" or "ccw"
 * @param {Function} props.onUpdate - Called with [{port, speed}] or null
 * @param {Array|Object|null} props.configuration - Current configuration
 */
export const DirectionDash = ({ direction, onUpdate, configuration }) => {
    const { isConnected, rows, setPortConfig, dismiss } = useMotorPorts(configuration, onUpdate);
    const isCw = direction === "cw";
    // Micro-animation: the tapped motor's face makes a short spin that way
    const [animKey, playAnim] = usePlayOnce();
    const [animPort, setAnimPort] = useState(null);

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
                const selected = config ? speedLevel(config.speed) : null;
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
                        >
                            <MotorResetButton
                                port={port}
                                show={!!config && !disconnected}
                                onReset={setPortConfig}
                            />
                        </MotorRowHeader>
                        <div className={styles.rowBody}>
                            <MotorFace
                                port={port}
                                tone={selected ? direction : "stopped"}
                                pictureSpeed={selected ? directionPictureSpeed(direction, config.speed) : 0}
                                active={!disconnected}
                                playKey={animPort === port ? animKey : 0}
                            />
                            <div className={styles.bars}>
                                {DIRECTION_LEVELS.map((level) => {
                                    const Icon = LEVEL_ICONS[level];
                                    const isOn = selected === level;
                                    return (
                                        <button
                                            key={level}
                                            type="button"
                                            className={`${styles.bar} ${styles[`bar_${level}`]} ${isCw ? styles.cwBar : styles.ccwBar} ${isOn ? styles.active : ""}`}
                                            onClick={() => {
                                                if (!isOn) {
                                                    setAnimPort(port);
                                                    playAnim();
                                                }
                                                setPortConfig(port, isOn ? null : { port, speed: directionSpeed(direction, level) });
                                            }}
                                            disabled={disconnected}
                                            aria-pressed={isOn}
                                            aria-label={`Motor ${port} ${level} ${DIRECTION_TEXT[direction]}`}
                                        >
                                            <Icon
                                                className={styles.barIcon}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export const ClockwiseDash = memo((props) => (
    <DirectionDash
        direction="cw"
        {...props}
    />
));

export const CounterclockwiseDash = memo((props) => (
    <DirectionDash
        direction="ccw"
        {...props}
    />
));

export default DirectionDash;
