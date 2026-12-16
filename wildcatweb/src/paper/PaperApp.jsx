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
import { PINNED_SIMPLIFY_COLORS } from "./settings/paperSettings";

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
const PaperRun = ({ steps, children }) => {
    const { isConnected } = useBLE();
    const { run, stop, isRunning, activeStepIndex, completedStepIndexes } =
        usePaperRun({ simplifyColors: PINNED_SIMPLIFY_COLORS });
    const bluetoothRef = useRef(null);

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
                onStop: stop,
                onBluetooth,
                bluetoothConnected: isConnected,
            })}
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

    // Timer stepper: index of the TIME step being edited, or null
    const [stepperIndex, setStepperIndex] = useState(null);
    const stepperStep = stepperIndex !== null ? steps[stepperIndex] : null;
    const stepperOpen = !!(stepperStep && stepperStep.kind === "time");
    const onTapStep = (i) => {
        if (steps[i] && steps[i].kind === "time") setStepperIndex(i);
    };
    const setSeconds = (seconds) => {
        const next = steps.slice();
        next[stepperIndex] = { ...steps[stepperIndex], seconds };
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
            <PaperRun steps={steps}>
            {(run) => (
            <Board
                steps={steps}
                level={level}
                levels={levelProp ? undefined : levelsFromSettings(settings)}
                hidden={hiddenFromSettings(settings)}
                onOpenSettings={() => setSettingsOpen(true)}
                onStepsChange={run.running ? () => {} : setSteps}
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
                onChange={setSettings} />
        </div>
        </BLEProvider>
    );
};

export default PaperApp;
