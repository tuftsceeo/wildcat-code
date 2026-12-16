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
import { paperToSlots } from "./paperToSlots";

/** Colour merges pinned for paper mode */
export const PINNED_SIMPLIFY_COLORS = {
    blues: true,
    pinkRed: false,
    orangeYellow: true,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
        portStates,
        isRunning,
        setSimulatedHub,
        currentlyExecutingStep,
        stopRunningProgram,
    } = useBLE();
    const [stepIndexBySlot, setStepIndexBySlot] = useState([]);

    // Latest port states, read after connecting the simulated hub
    const portStatesRef = useRef(portStates);
    useEffect(() => {
        portStatesRef.current = portStates;
    }, [portStates]);

    const run = useCallback(
        async (steps) => {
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

    const stop = useCallback(() => stopRunningProgram(0), [stopRunningProgram]);

    const activeSlot = isRunning ? currentlyExecutingStep : null;
    const activeStepIndex =
        activeSlot === null || activeSlot === undefined
            ? null
            : stepIndexBySlot[activeSlot] ?? null;
    const completedStepIndexes =
        activeStepIndex === null ? [] : stepIndexBySlot.slice(0, activeSlot);

    return { run, stop, isRunning, activeStepIndex, completedStepIndexes };
};

export default usePaperRun;
