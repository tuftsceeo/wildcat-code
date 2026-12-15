/**
 * @file PositionDash.jsx
 * @description Motor position step (#38). Each motor gets a dial: drag it, or
 * use the arrow keys, to pick an angle from the motor's 0 mark (snaps to 45
 * degrees). A motor joins the step once its dial is set; ✕ leaves it out.
 * "No change" means the motor is already there after an earlier Position step.
 */

import React, { memo, useRef } from "react";
import { X } from "lucide-react";
import { useMotorPorts } from "./useMotorPorts";
import { MotorRowHeader, MotorDashMessage } from "./DirectionDash";
import { PositionDial } from "./PositionDial";
import { POSITION_STEP, toSignedPosition, formatPosition, priorPosition } from "../utils/positionUtils";
import styles from "../styles/PositionDash.module.css";
import directionStyles from "../styles/DirectionDash.module.css";

/** Words for a screen reader, e.g. "90 degrees clockwise" */
const angleWords = (signed) =>
    signed === 0 ? "0 degrees" : `${Math.abs(signed)} degrees ${signed > 0 ? "clockwise" : "counterclockwise"}`;

/** Angle under the pointer, measured from the top of the dial */
const pointerAngle = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (box.left + box.width / 2);
    const dy = event.clientY - (box.top + box.height / 2);
    return (Math.atan2(dx, -dy) * 180) / Math.PI;
};

const PositionRow = ({ port, config, disconnected, prior, setPortConfig, dismiss }) => {
    const dragging = useRef(false);
    const included = !!config && typeof config.position === "number";
    const shown = included ? toSignedPosition(config.position) : prior ?? 0;
    const changed = included && shown !== prior;

    const setAngle = (degrees) => {
        if (disconnected) return;
        setPortConfig(port, { port, position: toSignedPosition(degrees) });
    };

    const onPointerDown = (event) => {
        if (disconnected) return;
        dragging.current = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        setAngle(pointerAngle(event));
    };
    const onPointerMove = (event) => {
        if (dragging.current) setAngle(pointerAngle(event));
    };
    const onPointerUp = () => {
        dragging.current = false;
    };
    const onKeyDown = (event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            event.preventDefault();
            setAngle(shown + POSITION_STEP);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            event.preventDefault();
            setAngle(shown - POSITION_STEP);
        } else if (event.key === "Home") {
            event.preventDefault();
            setAngle(0);
        }
    };

    const valueText = !included
        ? `Not moved by this step${prior !== null ? `, stays at ${angleWords(prior)}` : ""}`
        : `${changed ? "" : "No change, "}${angleWords(shown)}`;

    let status = "Turn the dial";
    if (included) status = changed ? formatPosition(shown) : "No change";

    return (
        <div
            className={`${directionStyles.motorRow} ${styles.positionRow} ${disconnected ? directionStyles.disconnected : ""}`}
            data-port={port}
        >
            <div className={styles.headerLine}>
                <MotorRowHeader
                    port={port}
                    disconnected={disconnected}
                    onDismiss={dismiss}
                />
                {included && !disconnected && (
                    <button
                        type="button"
                        className={styles.leaveOutButton}
                        onClick={() => setPortConfig(port, null)}
                        aria-label={`Leave Motor ${port} out of this step`}
                        title="Leave out"
                    >
                        <X aria-hidden="true" />
                    </button>
                )}
            </div>
            <div
                role="slider"
                tabIndex={disconnected ? -1 : 0}
                aria-label={`Motor ${port} position`}
                aria-valuemin={-135}
                aria-valuemax={180}
                aria-valuenow={shown}
                aria-valuetext={valueText}
                aria-disabled={disconnected || undefined}
                className={`${styles.dial} ${disconnected ? styles.dialDisabled : ""}`}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onKeyDown={onKeyDown}
            >
                <PositionDial
                    position={shown}
                    changed={changed}
                    wiggle={!included && !disconnected}
                />
            </div>
            <div className={`${styles.status} ${changed ? (shown < 0 ? styles.statusCcw : styles.statusCw) : ""}`}>
                {status}
            </div>
        </div>
    );
};

/**
 * @component
 * @param {Object} props
 * @param {Function} props.onUpdate - Called with [{port, position}] or null
 * @param {Array|Object|null} props.configuration - Current configuration
 * @param {Array} props.slotData - All steps (to find earlier positions)
 * @param {number} props.currSlotNumber - This step's index
 */
export const PositionDash = memo(({ onUpdate, configuration, slotData, currSlotNumber }) => {
    const { isConnected, rows, setPortConfig, dismiss } = useMotorPorts(configuration, onUpdate);

    if (!isConnected || rows.length === 0) {
        return (
            <div className={directionStyles.dashContainer}>
                <MotorDashMessage isConnected={isConnected} />
            </div>
        );
    }

    return (
        <div className={`${directionStyles.dashContainer} ${styles.positionGrid}`}>
            {rows.map(({ port, config, disconnected }) => (
                <PositionRow
                    key={port}
                    port={port}
                    config={config}
                    disconnected={disconnected}
                    prior={priorPosition(slotData, currSlotNumber, port)}
                    setPortConfig={setPortConfig}
                    dismiss={dismiss}
                />
            ))}
        </div>
    );
});

export default PositionDash;
