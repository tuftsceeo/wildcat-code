/**
 * @file simulated_ble.js
 * @description Simulated SPIKE Prime hub for trying the app without a robot.
 * Implements the same methods the app calls on the real SpikeBLE object
 * (ask, connect, disconnect, sendRequest, uploadProgramFile, startProgram,
 * stopProgram) and dispatches the same window events the real hub produces
 * (spikeDeviceNotification, spikeProgramFlowNotification,
 * spikeConsoleNotification, spikeDisconnected).
 *
 * Enabled by adding ?simulate to the page URL (see BLEContext.js).
 *
 * Simulated devices: medium motor on A, large motor on B, force sensor on C,
 * color sensor on D. Sensor waits in a running program complete after a short
 * delay instead of waiting for real input.
 */

import { Buffer } from "buffer";

const DEVICE_NOTIFICATION_INTERVAL_MS = 500;

// Timing used when "running" a program (milliseconds)
const STEP_TIMING = {
    motor: 600, // motor steps don't block on the hub, but pause so the highlight is visible
    sensorWait: 1500, // button and color waits complete on their own
    other: 600,
    secondsPerTimerTick: 1000,
};

// Color the simulated sensor cycles through so the live readout changes
const SIMULATED_COLORS = [9, 3, 6, 7, -1]; // red, blue, green, yellow, unknown
const COLOR_CHANGE_EVERY_N_NOTIFICATIONS = 6; // about every 3 seconds

const dispatch = (name, detail) => {
    window.dispatchEvent(new CustomEvent(name, { detail }));
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Split generated Python into per-step segments using the ORBITSlot markers
 * and estimate how long each step would take on a hub.
 * @param {string} programText - Generated Python code
 * @returns {Array<{marker: string|null, durationMs: number}>}
 */
export const planSimulatedRun = (programText) => {
    const lines = programText.split("\n");
    const segments = [];
    let current = null;

    lines.forEach((line) => {
        const match = line.match(/print\("(ORBITSlot_\d+)"\)/);
        if (match) {
            current = { marker: match[1], lines: [] };
            segments.push(current);
        } else if (current) {
            current.lines.push(line);
        }
    });

    // Single-step Test programs have no markers: treat the whole body as one step
    if (segments.length === 0) {
        segments.push({ marker: null, lines });
    }

    return segments.map(({ marker, lines: segmentLines }) => {
        const body = segmentLines.join("\n");
        const timerMatch = body.match(/for i in range\((\d+)\)/);
        let durationMs = STEP_TIMING.other;
        if (timerMatch) {
            durationMs =
                parseInt(timerMatch[1], 10) * STEP_TIMING.secondsPerTimerTick;
        } else if (/while .*(force_sensor|color_sensor)/.test(body)) {
            durationMs = STEP_TIMING.sensorWait;
        } else if (/motor\./.test(body)) {
            durationMs = STEP_TIMING.motor;
        }
        return { marker, durationMs };
    });
};

class SimulatedSpikeBLE {
    constructor() {
        this.isSimulated = true;
        this.connected = false;
        this.program = "";
        this.notificationTimer = null;
        this.notificationCount = 0;
        this.runId = 0; // increments to cancel an in-progress run
    }

    ask = async () => true;

    connect = async () => {
        this.connected = true;
        this.notificationCount = 0;
        this.sendDeviceNotification();
        this.notificationTimer = setInterval(
            this.sendDeviceNotification,
            DEVICE_NOTIFICATION_INTERVAL_MS,
        );
        console.log("SimulatedBLE: connected to simulated hub");
        return true;
    };

    disconnect = async () => {
        this.connected = false;
        this.runId += 1;
        clearInterval(this.notificationTimer);
        this.notificationTimer = null;
        console.log("SimulatedBLE: disconnected");
    };

    sendDeviceNotification = () => {
        if (!this.connected) return;
        this.notificationCount += 1;
        const colorIndex =
            Math.floor(
                this.notificationCount / COLOR_CHANGE_EVERY_N_NOTIFICATIONS,
            ) % SIMULATED_COLORS.length;

        dispatch("spikeDeviceNotification", {
            messages: [
                {
                    name: "Motor",
                    values: {
                        port: 0,
                        deviceType: 0x30,
                        absolutePos: 0,
                        power: 0,
                        speed: 0,
                        position: 0,
                    },
                },
                {
                    name: "Motor",
                    values: {
                        port: 1,
                        deviceType: 0x31,
                        absolutePos: 0,
                        power: 0,
                        speed: 0,
                        position: 0,
                    },
                },
                {
                    name: "Force",
                    values: { port: 2, measuredValue: 0, pressureDetected: 0 },
                },
                {
                    name: "Color",
                    values: {
                        port: 3,
                        color: SIMULATED_COLORS[colorIndex],
                        rawRed: 512,
                        rawGreen: 512,
                        rawBlue: 512,
                        extraField: 0,
                    },
                },
            ],
        });
    };

    // The app only uses sendRequest for ClearSlotRequest and checks .success
    sendRequest = async () => ({ success: true });

    uploadProgramFile = async (fileName, slot, program) => {
        this.program = Buffer.isBuffer(program)
            ? program.toString("utf-8")
            : String(program);
        await sleep(150);
    };

    startProgram = async () => {
        const runId = ++this.runId;
        const plan = planSimulatedRun(this.program);

        // Let the caller finish its own start-up before events arrive
        setTimeout(async () => {
            if (runId !== this.runId) return;
            dispatch("spikeProgramFlowNotification", { stop: false });

            for (const step of plan) {
                if (runId !== this.runId) return;
                if (step.marker) {
                    dispatch("spikeConsoleNotification", { text: step.marker });
                }
                await sleep(step.durationMs);
            }

            if (runId !== this.runId) return;
            dispatch("spikeProgramFlowNotification", { stop: true });
        }, 100);
    };

    stopProgram = async () => {
        this.runId += 1;
        dispatch("spikeProgramFlowNotification", { stop: true });
    };
}

export function newSimulatedBLE() {
    return new SimulatedSpikeBLE();
}

/**
 * True when the page URL contains ?simulate (or &simulate)
 */
export const isSimulationRequested = () =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("simulate");

/**
 * Add or remove ?simulate in the address bar without reloading the page,
 * so a refresh keeps the current choice (simulated hub or real robot).
 * Other query parameters and the #hash are kept.
 * @param {boolean} on - true to add ?simulate, false to remove it
 */
export const setSimulationInUrl = (on) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (on) {
        url.searchParams.set("simulate", "");
    } else {
        url.searchParams.delete("simulate");
    }
    // URLSearchParams writes "simulate=" for an empty value; show plain "?simulate"
    const search = url.search.replace(/([?&])simulate=(?=&|$)/, "$1simulate");
    window.history.replaceState(
        window.history.state,
        "",
        url.pathname + search + url.hash,
    );
};
