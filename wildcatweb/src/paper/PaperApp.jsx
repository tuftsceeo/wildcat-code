/**
 * @file PaperApp.jsx
 * @description Paper mode (Orbit planning board): a parallel beta of
 * wildcatweb, opened with ?paper in the URL. Shares the robot backend
 * (BLE, code generator, simulator) and settings storage with wildcatweb.
 */

import React, { useEffect, useRef, useState } from "react";
import { emptySteps } from "./model";
import Board from "./board/Board";
import {
    BLEProvider,
    useBLE,
} from "../features/bluetooth/context/BLEContext";
import BluetoothUI from "../features/bluetooth/components/BluetoothUI";
import usePaperRun from "./run/usePaperRun";
import TimerStepper from "./stepper/TimerStepper";
import PaperSettings from "./settings/PaperSettings";
import usePaperSettings, { levelsFromSettings, hiddenFromSettings, effectiveMotion } from "./settings/usePaperSettings";
import { getSimplifyColors } from "./settings/paperSettings";
import "./fonts/fonts.css";
import useSlotHistory from "../common/hooks/useSlotHistory";
import LiveRegion from "./a11y/LiveRegion";

export const VISUALLY_HIDDEN = {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    whiteSpace: "nowrap",
};
const isHiddenKey = (k) => k.startsWith("hidden.");

/**
 * @param {Object} props
 * @param {Array} [props.steps] - Controlled steps; local state is used when omitted
 * @param {Function} [props.onChange] - Called with new steps
 * @param {string} [props.level] - Controlled level; local state ("paper") when omitted
 * @param {Object} [props.boardProps] - Extra props passed to Board
 */
/**
 * Go/Stop and Bluetooth wiring for the board (needs BLEProvider above it).
 * Calls children with the run props for Board.
 */
const PaperRun = ({ steps, simplifyColors, children }) => {
    const { isConnected } = useBLE();
    const { run, stop, isRunning, activeStepIndex, completedStepIndexes } =
        usePaperRun({ simplifyColors });
    const bluetoothRef = useRef(null);

    // Polite announcement of each newly finished step
    const [announcement, setAnnouncement] = useState("");
    const announced = useRef([]);
    useEffect(() => {
        const done = completedStepIndexes || [];
        const fresh = done.filter((i) => !announced.current.includes(i));
        announced.current = done.slice();
        if (fresh.length) setAnnouncement(`Step ${fresh[fresh.length - 1] + 1} done`);
    }, [completedStepIndexes]);
    // Program end: "Program finished", or "Stopped" after Stop
    const stoppedByUser = useRef(false);
    const wasRunning = useRef(false);
    useEffect(() => {
        if (isRunning) {
            wasRunning.current = true;
            return;
        }
        if (!wasRunning.current) return;
        wasRunning.current = false;
        setAnnouncement(stoppedByUser.current ? "Stopped" : "Program finished");
        stoppedByUser.current = false;
    }, [isRunning]);
    const onStop = () => {
        stoppedByUser.current = true;
        stop();
    };

    const onGo = () => {
        if (isRunning) return;
        if (!(steps || []).some(Boolean)) return;
        run(steps);
    };
    const onBluetooth = () => {
        const control = bluetoothRef.current;
        if (!control) return;
        if (isConnected) control.toggle();
        else control.openOverlay();
    };

    return (
        <>
            {children({
                running: isRunning,
                runningStepIndex: activeStepIndex,
                doneStepIndexes: completedStepIndexes,
                onGo,
                onStop,
                onBluetooth,
                bluetoothConnected: isConnected,
            })}
            <LiveRegion message={announcement} testId="paper-run-status" />
            <BluetoothUI hideMenu controlRef={bluetoothRef} />
        </>
    );
};

const PaperApp = ({ steps: stepsProp, onChange, level: levelProp, boardProps = {} }) => {
    const [localSteps, setLocalSteps] = useState(emptySteps);
    const [localLevel] = useState("paper");
    const steps = stepsProp || localSteps;
    const level = levelProp || localLevel;

    // Paper settings (gear): live levels, hidden trays, motion, contrast
    const [settings, setSettings] = usePaperSettings();
    const [settingsOpen, setSettingsOpen] = useState(false);
    const motion = effectiveMotion(settings);

    // Exposed for later tracks (drag) via boardProps / onChange
    const setSteps = (next) => {
        if (!stepsProp) setLocalSteps(next);
        if (onChange) onChange(next);
    };

    // Undo (handoff 6.11): earlier steps arrays and hidden-tray changes,
    // up to useSlotHistory's limit (5). A stepper open/close session is one entry.
    const history = useSlotHistory();
    const stepperRecorded = useRef(false);
    const changeSteps = (next) => {
        history.record({ steps });
        setSteps(next);
    };
    const changeSettings = (next) => {
        const hiddenKeys = Object.keys({ ...settings, ...next }).filter(isHiddenKey);
        if (hiddenKeys.some((k) => !!settings[k] !== !!next[k])) {
            const hidden = {};
            hiddenKeys.forEach((k) => {
                hidden[k] = !!settings[k];
            });
            history.record({ hidden });
        }
        setSettings(next);
    };
    const onUndo = () => {
        const last = history.undo({ steps });
        if (!last) return;
        if (last.steps) setSteps(last.steps);
        if (last.hidden) setSettings({ ...settings, ...last.hidden });
    };

    // Timer stepper: index of the TIME step being edited, or null
    const [stepperIndex, setStepperIndex] = useState(null);
    const stepperStep = stepperIndex !== null ? steps[stepperIndex] : null;
    const stepperOpen = !!(stepperStep && stepperStep.kind === "time");
    const onTapStep = (i) => {
        if (steps[i] && steps[i].kind === "time") {
            stepperRecorded.current = false;
            setStepperIndex(i);
        }
    };
    const setSeconds = (seconds) => {
        const next = steps.slice();
        next[stepperIndex] = { ...steps[stepperIndex], seconds };
        if (!stepperRecorded.current) history.record({ steps });
        stepperRecorded.current = true;
        setSteps(next);
    };

    useEffect(() => {
        const previous = document.body.dataset.theme;
        document.body.dataset.theme = "paper";
        return () => {
            if (previous === undefined) delete document.body.dataset.theme;
            else document.body.dataset.theme = previous;
        };
    }, []);

    return (
        <BLEProvider>
        <div data-testid="paper-app" className={`motion-${motion}`} data-motion={motion}>
            <PaperRun steps={steps} simplifyColors={getSimplifyColors(settings)}>
            {(run) => (
            <Board
                steps={steps}
                level={level}
                levels={levelProp ? undefined : levelsFromSettings(settings)}
                hidden={hiddenFromSettings(settings)}
                onOpenSettings={() => setSettingsOpen(true)}
                onStepsChange={run.running ? () => {} : changeSteps}
                onUndo={run.running || stepperOpen ? undefined : onUndo}
                canUndo={history.canUndo}
                onTapStep={run.running ? () => {} : onTapStep}
                {...run}
                locked={stepperOpen || run.running}
                {...boardProps}>
                {stepperOpen && (
                    <TimerStepper
                        index={stepperIndex}
                        value={stepperStep.seconds}
                        onChange={setSeconds}
                        onClose={() => setStepperIndex(null)} />
                )}
            </Board>
            )}
            </PaperRun>
            <PaperSettings
                open={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                settings={settings}
                onChange={changeSettings} />
        </div>
        </BLEProvider>
    );
};

export default PaperApp;
