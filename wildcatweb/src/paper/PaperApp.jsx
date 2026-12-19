/**
 * @file PaperApp.jsx
 * @description Paper mode (Orbit planning board): a parallel beta of
 * wildcatweb, opened with ?paper in the URL. Shares the robot backend
 * (BLE, code generator, simulator) and settings storage with wildcatweb.
 */

import React, { useEffect, useRef, useState } from "react";
import { emptySteps, fitSteps, incompleteIndexes } from "./model";
import Board from "./board/Board";
import {
    BLEProvider,
    useBLE,
} from "../features/bluetooth/context/BLEContext";
import BluetoothUI from "../features/bluetooth/components/BluetoothUI";
import usePaperRun from "./run/usePaperRun";
import { runPhaseFor } from "./run/runPhase";
import TimerStepper from "./stepper/TimerStepper";
import { CustomizationProvider, useCustomization } from "../context/CustomizationContext";
import CustomizationPage from "../features/settings/components/CustomizationPage";
import { prefersReducedMotion } from "./settings/paperSettings";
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

    // Polite announcement of each newly finished step, and of a sensor step
    // that is now the child's turn (run-state option A)
    const [announcement, setAnnouncement] = useState("");
    const announced = useRef([]);
    const turnAnnounced = useRef(null);
    useEffect(() => {
        const done = completedStepIndexes || [];
        const fresh = done.filter((i) => !announced.current.includes(i));
        announced.current = done.slice();
        const parts = [];
        if (fresh.length) parts.push(`Step ${fresh[fresh.length - 1] + 1} done`);
        const waiting =
            activeStepIndex !== null &&
            activeStepIndex !== undefined &&
            runPhaseFor((steps || [])[activeStepIndex]) === "waiting";
        if (waiting && turnAnnounced.current !== activeStepIndex) {
            parts.push(`Step ${activeStepIndex + 1}: your turn`);
        }
        turnAnnounced.current = waiting ? activeStepIndex : null;
        if (parts.length) setAnnouncement(parts.join(". "));
    }, [completedStepIndexes, activeStepIndex, steps]);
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

    // Go stays ready while a sensor step is incomplete: its spot breathes once instead (spec 6b)
    const [nudgeIncomplete, setNudgeIncomplete] = useState(0);
    const onGo = () => {
        if (isRunning) return;
        if (!(steps || []).some(Boolean)) return;
        if (incompleteIndexes(steps).length) {
            setNudgeIncomplete((n) => n + 1);
            setAnnouncement(`Step ${incompleteIndexes(steps)[0] + 1} needs a card`);
            return;
        }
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
                nudgeIncomplete,
            })}
            <LiveRegion message={announcement} testId="paper-run-status" />
            <BluetoothUI hideMenu controlRef={bluetoothRef} />
        </>
    );
};

const PaperLayout = ({ steps: stepsProp, onChange, level: levelProp, boardProps = {} }) => {
    const [localSteps, setLocalSteps] = useState(emptySteps);
    const [localLevel] = useState("paper");
    const level = levelProp || localLevel;

    // The app's settings (gear opens its menu with a Cards tab): paper levels,
    // hidden trays, Component icons; motion, contrast, simplify colors, undo
    const { paperOptions, setPaperOptions, reduceMotion, simplifyColors, undoMode, stepCount } = useCustomization();
    // The board has as many steps as the app's step count setting (Steps tab)
    const steps = stepsProp || fitSteps(localSteps, stepCount);
    const { levels, hidden, componentIcons } = paperOptions;
    const [settingsOpen, setSettingsOpen] = useState(false);
    const motion = reduceMotion || prefersReducedMotion() ? "still" : "calm";

    // Exposed for later tracks (drag) via boardProps / onChange
    const setSteps = (next) => {
        if (!stepsProp) setLocalSteps(next);
        if (onChange) onChange(next);
    };

    // Undo (handoff 6.11), shown per the app's undoMode: earlier steps arrays
    // and Hide-toggle changes (paperOptions.hidden), up to useSlotHistory's
    // limit (5). A stepper open/close session is one entry.
    const history = useSlotHistory();
    const stepperRecorded = useRef(false);
    const changeSteps = (next) => {
        history.record({ steps });
        setSteps(next);
    };
    // Hide toggles changed in the Cards tab (settings open) become undo
    // entries; loading saved settings or restoring one does not
    const sameHidden = (a, b) => Object.keys({ ...a, ...b }).every((k) => !!a[k] === !!b[k]);
    const lastHidden = useRef(hidden);
    const restoredHidden = useRef(null);
    useEffect(() => {
        const prev = lastHidden.current;
        const restored = restoredHidden.current;
        lastHidden.current = hidden;
        restoredHidden.current = null;
        if (restored && sameHidden(restored, hidden)) return;
        if (settingsOpen && !sameHidden(prev, hidden)) history.record({ steps, hidden: prev });
    }, [hidden]); // eslint-disable-line react-hooks/exhaustive-deps
    const restore = (entry) => {
        if (!entry) return;
        if (entry.steps) setSteps(entry.steps);
        if (entry.hidden && !sameHidden(entry.hidden, hidden)) {
            restoredHidden.current = entry.hidden;
            setPaperOptions({ ...paperOptions, hidden: entry.hidden });
        }
    };
    const onUndo = () => restore(history.undo({ steps, hidden }));
    const onRedo = () => restore(history.redo({ steps, hidden }));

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

    return (
        <BLEProvider>
        <div data-testid="paper-app" className={`motion-${motion}`} data-motion={motion}>
            <PaperRun steps={steps} simplifyColors={simplifyColors}>
            {(run) => (
            <Board
                steps={steps}
                level={level}
                levels={levelProp ? undefined : levels}
                componentIcons={levelProp ? undefined : componentIcons}
                hidden={hidden}
                onOpenSettings={() => setSettingsOpen(true)}
                onStepsChange={run.running ? () => {} : changeSteps}
                onUndo={run.running || stepperOpen ? undefined : onUndo}
                canUndo={history.canUndo}
                undoMode={undoMode}
                onRedo={run.running || stepperOpen ? undefined : onRedo}
                canRedo={history.canRedo}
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
            {settingsOpen && <CustomizationPage layout="paper" slotData={steps.map((s) => (s ? { type: "paper", subtype: s.kind } : null))} close={() => setSettingsOpen(false)} />}
        </div>
        </BLEProvider>
    );
};

/** Paper mode is a layout of the app: same settings (storage "customizationSettings"), paper theme */
const PaperApp = (props) => (
    <CustomizationProvider themeOverride="paper">
        <PaperLayout {...props} />
    </CustomizationProvider>
);

export default PaperApp;
