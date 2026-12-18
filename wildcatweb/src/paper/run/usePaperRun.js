/**
 * @file usePaperRun.js
 * @description Runs a paper-mode board on the hub (or the simulated hub),
 * using the same sequence as RunMenu.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Buffer } from "buffer";
import { useBLE } from "../../features/bluetooth/context/BLEContext";
import { generatePythonCode } from "../../code-generation/codeGenerator";
import {
    ClearSlotRequest,
    ClearSlotResponse,
} from "../../features/bluetooth/ble_resources/messages";
import { paperToSlots, runCheck } from "./paperToSlots";

/** Colour merges pinned for paper mode */
export const PINNED_SIMPLIFY_COLORS = {
    blues: true,
    pinkRed: false,
    orangeYellow: true,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** How long all checks stay after a program ends by itself (handoff 6.9) */
export const FINISH_MS = 1200;

/**
 * Board progress for the slot the hub is running.
 *
 * @param {number[]} stepIndexBySlot - Board step index for each slot
 * @param {number|null} activeSlot - Running slot, or null
 * @returns {{activeStepIndex: number|null, completedStepIndexes: number[]}}
 */
export const progressForSlot = (stepIndexBySlot, activeSlot) => {
    if (activeSlot === null || activeSlot === undefined) {
        return { activeStepIndex: null, completedStepIndexes: [] };
    }
    const activeStepIndex = stepIndexBySlot[activeSlot] ?? null;
    const completedStepIndexes = stepIndexBySlot.slice(0, activeSlot);
    return { activeStepIndex, completedStepIndexes };
};

/**
 * @param {Object} [options]
 * @param {Object} [options.simplifyColors] - Override for the pinned colour merges
 * @returns {{run: Function, stop: Function, isRunning: boolean,
 *   activeStepIndex: number|null, completedStepIndexes: number[]}}
 */
const usePaperRun = ({ simplifyColors = PINNED_SIMPLIFY_COLORS } = {}) => {
    const {
        ble,
        isConnected,
        setIsConnected,
        isReconnecting,
        portStates,
        isRunning,
        setSimulatedHub,
        currentlyExecutingStep,
        stopRunningProgram,
    } = useBLE();
    const [stepIndexBySlot, setStepIndexBySlot] = useState([]);
    // Go pressed, program not reported running yet
    const [starting, setStarting] = useState(false);
    // Program ended by itself: all checks shown for FINISH_MS
    const [finished, setFinished] = useState(false);
    const stoppedRef = useRef(false);
    const wasRunningRef = useRef(false);

    useEffect(() => {
        if (isRunning) {
            wasRunningRef.current = true;
            setStarting(false);
            return undefined;
        }
        if (!wasRunningRef.current) return undefined;
        wasRunningRef.current = false;
        if (stoppedRef.current) return undefined;
        setFinished(true);
        const timer = setTimeout(() => setFinished(false), FINISH_MS);
        return () => clearTimeout(timer);
    }, [isRunning]);

    // Latest port states, read after connecting the simulated hub
    const portStatesRef = useRef(portStates);
    useEffect(() => {
        portStatesRef.current = portStates;
    }, [portStates]);

    const run = useCallback(
        async (steps) => {
            // A real hub is on its way back: don't switch to the simulated one
            if (isReconnecting) return false;
            stoppedRef.current = false;
            setFinished(false);
            setStarting(true);
            try {
                return await start(steps);
            } catch (error) {
                console.error("usePaperRun: run failed", error);
                return false;
            } finally {
                // isRunning takes over once the hub reports the program
                setTimeout(() => setStarting(false), 3000);
            }
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [ble, isConnected, isReconnecting, setIsConnected, setSimulatedHub, simplifyColors],
    );

    const start = useCallback(
        async (steps) => {
            if (!runCheck(steps).ok) return false; // incomplete steps never run
            let activeBle = ble;
            if (!isConnected) {
                activeBle = setSimulatedHub(true);
                const ok = await activeBle.connect();
                if (!ok) return false;
                if (setIsConnected) setIsConnected(true);
                // Give the simulated hub a moment to report its devices
                for (let i = 0; i < 20; i++) {
                    if (Object.values(portStatesRef.current || {}).some(Boolean)) break;
                    await sleep(100);
                }
            }
            const { slots, stepIndexBySlot: map } = paperToSlots(
                steps,
                portStatesRef.current,
            );
            setStepIndexBySlot(map);
            const code = generatePythonCode(slots, portStatesRef.current, {
                simplifyColors,
            });
            const clearResponse = await activeBle.sendRequest(
                new ClearSlotRequest(0),
                ClearSlotResponse,
            );
            if (!clearResponse?.success) {
                console.warn("usePaperRun: Failed to clear program slot");
            }
            await activeBle.uploadProgramFile(
                "program.py",
                0,
                Buffer.from(code, "utf-8"),
            );
            await activeBle.startProgram(0);
            return true;
        },
        [ble, isConnected, setIsConnected, setSimulatedHub, simplifyColors],
    );

    // Stop clears everything at once (handoff 6.14)
    const stop = useCallback(() => {
        stoppedRef.current = true;
        setStarting(false);
        setFinished(false);
        return stopRunningProgram(0);
    }, [stopRunningProgram]);

    const activeSlot = isRunning && !stoppedRef.current ? currentlyExecutingStep : null;
    let { activeStepIndex, completedStepIndexes } = progressForSlot(
        stepIndexBySlot,
        activeSlot,
    );
    if (finished) {
        activeStepIndex = null;
        completedStepIndexes = stepIndexBySlot;
    }
    const running =
        !stoppedRef.current && (starting || isRunning || finished);

    return {
        run,
        stop,
        isRunning: running,
        activeStepIndex,
        completedStepIndexes,
    };
};

export default usePaperRun;
