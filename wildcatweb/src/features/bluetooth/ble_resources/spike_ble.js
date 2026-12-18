/*
 * spike_ble.js
 * Adapted from https://github.com/LEGO/spike-prime-docs/blob/main/examples/python/
 * Adaption assisted by ChatGPT 4o
 *
 * This module provides Bluetooth communication capabilities for interacting with LEGO Spike Prime devices.
 * It handles the initialization, connection, message sending, and response receiving logic over Bluetooth.
 *
 * Key Features:
 * - Connect and interact with LEGO Spike Prime devices using Web Bluetooth API.
 * - Send requests and receive responses to/from the device.
 * - Implements the connection retry mechanism, error handling, and more.
 *
 * Dependencies:
 * - `messages.js` for message serialization/deserialization.
 * - `crc.js` for checksum calculations.
 * - `cobs.js` for encoding and decoding message frames using the COBS algorithm.
 *
 *
 * Author:  J.Cross Tufts CEEO
 */

// THIS IS A WORK IN PROGRESS - UNTESTED

// Import necessary modules from messages.js, crc.js, and cobs.js
import * as messages from "./messages"; // Assuming you have implemented messages.js with message classes
import { crc } from "./crc";
import { cobsPack, cobsUnpack } from "./cobs";
import { Buffer } from "buffer"; // Not needed in node js

const SERVICE_UUID = "0000fd02-0000-1000-8000-00805f9b34fb";
const RX_CHAR_UUID = "0000fd02-0001-1000-8000-00805f9b34fb"; //WRITE WITHOUT RESPONSE
const TX_CHAR_UUID = "0000fd02-0002-1000-8000-00805f9b34fb"; //NOTIFY
const DEVICE_NOTIFICATION_INTERVAL_MS = 500;

// Connecting. The hub can refuse or drop the first link, for example while it
// is still releasing the link from the page that was open before.
const CONNECT_ATTEMPTS = 3;
const ATTEMPT_TIMEOUT_MS = 10000; // sendRequest alone would wait forever
const RETRY_DELAY_MS = 500; // grows with each attempt
// After an unexpected drop, try the same hub again for this long before the
// app asks the user to pick a hub
const RECONNECT_WINDOW_MS = 10000;
// A link that drops this soon is unstable; stop reconnecting after a few
const STABLE_LINK_MS = 5000;
const MAX_UNSTABLE_LINKS = 3;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const withTimeout = (promise, ms) => {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(
            () => reject(new Error(`No connection after ${ms} ms`)),
            ms,
        );
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

// Define constants for example usage
const EXAMPLE_SLOT = 0;
const EXAMPLE_PROGRAM_bak = Buffer.from(
    `import runloop
from hub import light_matrix
print("Console message from hub.")
async def main():
    await light_matrix.write("Hello, world!")
runloop.run(main())`,
    "utf8",
);

const EXAMPLE_PROGRAM = Buffer.from(
    `import runloop
import time
from hub import port
import motor
print("Console message from hub.")
async def main():
    while True:
        motor.run(port.C, 1000)
        time.sleep(1)
        motor.stop(port.C)
        time.sleep(1)
runloop.run(main())`,
    "utf8",
);

//console.log("Example Program:", EXAMPLE_PROGRAM);
//console.log("Decoded String: ", EXAMPLE_PROGRAM.toString("utf8"));

class SpikeBLE {
    constructor() {
        // Initialize BLE properties for device, server, and characteristics
        this.device = null;
        this.server = null;
        this.uartService = null;
        this.txCharacteristic = null; // Characteristic for sending data
        this.rxCharacteristic = null; // Characteristic for receiving data

        this.connected = false; // Status of BLE connection
        this.ready = false; // Set up completely: a drop now is unexpected
        this.readyAt = 0;
        this.unstableLinks = 0; // Links in a row that dropped soon after set-up
        this.reconnecting = false;
        this.linkToken = 0; // Changes to cancel a connection loop
        this.callback = null; // Callback function to handle received data
        this.infoResponse = null; // Stores info response from the hub
        this.pendingResponses = new Map(); // Tracks multiple pending responses
        // this.cleanupInterval = setInterval(this.cleanupPendingResponses, 10000); // Cleanup interval to clear stale promises
    }

    /*
    ===============
    ERROR CATCHING HELPERS
    ===============
    */
    ensureInitialized = () => {
        if (
            !this.device ||
            !this.server ||
            !this.txCharacteristic ||
            !this.rxCharacteristic
        ) {
            throw new Error("BLE device is not properly initialized.");
        }
    };

    // Method to retry an asynchronous operation
    /*     retryOperation = async (operation, retries = 3, delay = 1000) => {
        for (let i = 0; i < retries; i++) {
            try {
                return await operation();
            } catch (error) {
                console.warn(`Attempt ${i + 1} failed: ${error.message}`);
                if (i < retries - 1)
                    await new Promise((resolve) => setTimeout(resolve, delay));
            }
        }
        throw new Error(`Failed ${operation} after ${retries} attempts`);
    }; */

    // Handle unexpected disconnection
    onDisconnect = async (event) => {
        // A hub picked earlier can report late; only the current one counts
        if (event && event.target && event.target !== this.device) return;
        const wasReady = this.ready;
        console.warn(
            wasReady
                ? "Device disconnected unexpectedly."
                : "Device disconnected.",
        );
        this.connected = false;
        this.ready = false;

        // Clean up pending responses
        for (let [key, pending] of this.pendingResponses) {
            pending.reject(
                new Error("Disconnected from device, response not received"),
            );
            this.pendingResponses.delete(key);
        }

        // Dispatch disconnection event
        window.dispatchEvent(new CustomEvent("spikeDisconnected"));

        if (!wasReady) return; // the user disconnected, or set-up is retrying
        const unstable = Date.now() - this.readyAt < STABLE_LINK_MS;
        this.unstableLinks = unstable ? this.unstableLinks + 1 : 0;
        if (this.unstableLinks <= MAX_UNSTABLE_LINKS) await this.reconnect();
    };

    // Reconnect to the hub the user already picked, without the picker
    reconnect = async () => {
        const token = ++this.linkToken;
        this.reconnecting = true;
        window.dispatchEvent(new CustomEvent("spikeReconnecting"));
        const success = await this.openLink(token, {
            attempts: Infinity,
            deadline: Date.now() + RECONNECT_WINDOW_MS,
            waitFirst: true,
        });
        if (token !== this.linkToken) return; // cancelled, already reported
        this.reconnecting = false;
        window.dispatchEvent(
            new CustomEvent(
                success ? "spikeReconnected" : "spikeReconnectFailed",
            ),
        );
    };

    // Stop any connection loop; the user is picking a hub or disconnecting
    cancelReconnect = () => {
        this.linkToken += 1;
        if (!this.reconnecting) return;
        this.reconnecting = false;
        this.dropLink();
        window.dispatchEvent(new CustomEvent("spikeReconnectFailed"));
    };

    // Close a half-open link so the next attempt starts clean
    dropLink = () => {
        this.ready = false;
        this.connected = false;
        try {
            this.device.gatt.disconnect();
        } catch (error) {
            console.warn("Could not close the link:", error);
        }
    };

    // Method to clean up stale pending responses
    // cleanupPendingResponses = () => {
    //     const now = Date.now();
    //     for (const [key, value] of this.pendingResponses.entries()) {
    //         if (now - value.timestamp > 10000) {
    //             // 10-second threshold
    //             console.warn(
    //                 `Cleaning up stale pending response for message ID: ${key}`,
    //             );
    //             value.reject(
    //                 new Error(`Response for message ID ${key} timed out.`),
    //             );
    //             this.pendingResponses.delete(key);
    //         }
    //     }
    // };

    /*
    ===============
    CONNECTION and SETUP
    ===============
    */
    // Method to request and select a Bluetooth device
    ask = async (name) => {
        this.cancelReconnect();
        try {
            let filters = [];
            // Set up filters for device selection based on name or default service UUID
            if (name === "") {
                filters = [{ services: [SERVICE_UUID] }];
            } else {
                filters = [{ name: name }];
            }
            // Request the Bluetooth device based on filters
            this.device = await navigator.bluetooth.requestDevice({
                filters: filters,
                optionalServices: [SERVICE_UUID],
            });
            console.log(this.device.name);
            return true;
        } catch (error) {
            console.error("Error scanning for devices:", error);
            return false;
        }
    };

    initializeBLE = async () => {
        // Connect to the GATT (Generic Attribute Profile) server on the device
        console.log("Begin initializeBLE");
        // Listen first, so a drop during set-up is noticed
        this.device.addEventListener(
            "gattserverdisconnected",
            this.onDisconnect,
        );
        this.server = await this.device.gatt.connect();
        // Access the UART service using its UUID
        console.log("Access UART service using its UUID");
        this.uartService = await this.server.getPrimaryService(SERVICE_UUID);

        // Get the characteristics for transmitting and receiving data
        console.log(
            "Get the characteristics for transmitting and receiving data",
        );

        //(For receiving, aka Spike TX to computer)
        this.txCharacteristic = await this.uartService.getCharacteristic(
            TX_CHAR_UUID,
        );

        //(For sending, aka Spike RX from computer)
        this.rxCharacteristic = await this.uartService.getCharacteristic(
            RX_CHAR_UUID,
        );

        if (!this.rxCharacteristic) {
            throw new Error("rxCharacteristic not found.");
        }
        if (!this.txCharacteristic) {
            throw new Error("txCharacteristic not found.");
        }

        const properties = this.txCharacteristic.properties;
        if (!properties.notify) {
            throw new Error("txCharacteristic does not support notifications.");
        }
        // Set up a listener for data received from txCharacteristic //(Spike TX to computer)
        try {
            this.txCharacteristic.addEventListener(
                "characteristicvaluechanged",
                this.onReceive,
            );
            await this.txCharacteristic.startNotifications();
            console.log("Notifications enabled for txCharacteristic");
            this.connected = true;
        } catch (error) {
            console.error("Failed to start notifications:", error);
            throw error; // Rethrow to allow for retry logic
        }
        console.log("Completed initializeBLE");
    };

    // Update the connect method to separate connection setup from message retries
    connect = async () => {
        this.cancelReconnect();
        this.unstableLinks = 0;
        return this.openLink(this.linkToken, { attempts: CONNECT_ATTEMPTS });
    };

    // One complete set-up of the link
    setUpLink = async () => {
        await this.initializeBLE();

        // After successfully establishing connection, continue with post-connection steps

        // Initial request for info about the device
        await this.requestInfo();

        // Enable device notifications
        await this.enableDeviceNotifications();
    };

    /**
     * Set up the link to this.device, trying again when an attempt fails
     *
     * @param {number} token - Stop when this.linkToken no longer matches
     * @param {Object} options
     * @param {number} options.attempts - Most attempts
     * @param {number} [options.deadline] - Time (ms) to give up
     * @param {boolean} [options.waitFirst] - Also wait before the first attempt
     * @returns {Promise<boolean>} Whether the link is ready
     */
    openLink = async (
        token,
        { attempts, deadline = Infinity, waitFirst = false },
    ) => {
        for (let i = 0; i < attempts; i++) {
            const waits = waitFirst ? i + 1 : i;
            if (waits) await sleep(waits * RETRY_DELAY_MS);
            if (token !== this.linkToken) return false;
            const timeLeft = deadline - Date.now();
            if (timeLeft <= 0) return false;
            try {
                await withTimeout(
                    this.setUpLink(),
                    Math.min(ATTEMPT_TIMEOUT_MS, timeLeft),
                );
                if (token !== this.linkToken) return false;
                if (!this.device.gatt.connected) {
                    throw new Error("The link dropped during set-up");
                }
                this.ready = true;
                this.readyAt = Date.now();
                return true;
            } catch (error) {
                console.error(
                    `Error connecting with device (attempt ${i + 1}):`,
                    error,
                );
                if (token !== this.linkToken) return false;
                this.dropLink();
            }
        }
        return false;
    };

    // Method to disconnect from the Bluetooth device
    disconnect = async () => {
        this.cancelReconnect();
        this.ready = false; // not an unexpected drop
        try {
            // Check if the device is connected and disconnect if true
            if (this.device && this.device.gatt.connected) {
                this.device.gatt.disconnect();
                this.connected = false;
                console.log("Disconnected");
            }
            clearInterval(this.cleanupInterval); // Stop the cleanup interval when disconnected
        } catch (error) {
            console.error("Error disconnecting from the device:", error);
        }
    };

    /*
    ===============
    RECEIVE
    ===============
    */

    // Method to set a callback for received data
    // Method to set a callback for received data
    onReceive = (event) => {
        try {
            let dataArray = Buffer.from(event.target.value.buffer);

            // Check if the message ends with the delimiter (0x02)
            if (dataArray[dataArray.length - 1] !== 0x02) {
                console.error("Received incomplete message:", dataArray);
                return;
            }

            // Decode message using COBS
            const data = cobsUnpack(dataArray);
            // console.log("After COBS unpacking, data length:", data.length);
            // console.log(
            //     "Unpacked data first 20 bytes:",
            //     Array.from(data.slice(0, Math.min(20, data.length)))
            //         .map((b) => b.toString(16).padStart(2, "0"))
            //         .join(" "),
            // );

            // Deserialize the received data
            const message = messages.deserialize(data);

            // Log message
            if (message.id === messages.ConsoleNotification.ID) {
                console.warn("Message:", message, " Id: ", message.id);
            } else {
                console.log("Message:", message, " Id: ", message.id);
            }

            // Dispatch appropriate event based on message type
            // eslint-disable-next-line default-case
            switch (message.id) {
                case messages.DeviceNotification.ID:
                    window.dispatchEvent(
                        new CustomEvent("spikeDeviceNotification", {
                            detail: message,
                        }),
                    );
                    break;
                case messages.InfoResponse.ID:
                    window.dispatchEvent(
                        new CustomEvent("spikeInfoResponse", {
                            detail: message,
                        }),
                    );
                    break;
                case messages.ProgramFlowResponse.ID:
                    window.dispatchEvent(
                        new CustomEvent("spikeProgramFlowResponse", {
                            detail: message,
                        }),
                    );
                    break;
                case messages.ProgramFlowNotification.ID:
                    window.dispatchEvent(
                        new CustomEvent("spikeProgramFlowNotification", {
                            detail: message,
                        }),
                    );
                    break;
                case messages.ConsoleNotification.ID:
                    window.dispatchEvent(
                        new CustomEvent("spikeConsoleNotification", {
                            detail: message,
                        }),
                    );
                    break;
                // Add other message types as needed
            }

            // Handle pending responses
            if (this.pendingResponses.has(message.id)) {
                const pending = this.pendingResponses.get(message.id);
                pending.resolve(message);
                this.pendingResponses.delete(message.id);
                console.log("Resolved pending response :", message);
            }
        } catch (error) {
            console.error("Error in onReceive:", error);
        }
    };

    // Method to set a callback for received data
    setOnReceive = (callback) => {
        this.callback = callback;
    };

    /*
    ===============
    SEND
    ===============
    */

    // Method to send data to the device through rxCharacteristic
    write = async (data) => {
        this.ensureInitialized();

        const dataToSend = Buffer.from(data, "utf-8");
        //console.log("RAW DATA SEND: ", dataToSend);
        await this.rxCharacteristic.writeValue(dataToSend.buffer);
        // Retry up to 3 times with a delay of 500ms between retries
    };

    // Serialize and send a message to the hub
    sendMessage = async (message) => {
        this.ensureInitialized();

        console.log("Sending:", message);
        const payload = Buffer.from(message.serialize());

        //console.log("PAYLOAD:", payload);
        const frame = Buffer.from(cobsPack(payload));

        // Use the max_packet_size from the info response if available
        const packetSize = this.infoResponse
            ? this.infoResponse.maxPacketSize
            : frame.length;
        //console.log("MESSAGE FRAME: ", frame);
        // Send the frame in packets of packetSize
        for (let i = 0; i < frame.length; i += packetSize) {
            const packet = frame.subarray(i, i + packetSize);
            //console.log("packet start: ", i, " end: ", i + packetSize);
            //console.log("MESSAGE PACKET: ", packet);
            await this.rxCharacteristic.writeValue(packet);
        }
    };

    // Send a message and wait for the appropriate response
    sendRequest = (message, ResponseType) => {
        return new Promise((resolve, reject) => {
            // Store the promise in the pendingResponses map
            this.pendingResponses.set(ResponseType.ID, {
                resolve,
                reject,
                timestamp: Date.now(),
            });

            // Send the message
            this.sendMessage(message).catch((error) => {
                // Reject the promise in case of a failure to send the message
                reject(error);
                this.pendingResponses.delete(ResponseType.ID);
            });
        });
    };
    /*
    ===============
    SPIKE MESSAGES
    ===============
    */

    // Request information about the device
    requestInfo = async () => {
        const infoRequest = new messages.InfoRequest();
        //console.log("Begin requestInfo");
        this.infoResponse = await this.sendRequest(
            infoRequest,
            messages.InfoResponse,
        );
        console.log("Info request resolution RESPONSE:", this.infoResponse);
    };

    // Enable device notifications
    enableDeviceNotifications = async () => {
        const notificationRequest = new messages.DeviceNotificationRequest(
            DEVICE_NOTIFICATION_INTERVAL_MS,
        );
        const response = await this.sendRequest(
            notificationRequest,
            messages.DeviceNotificationResponse,
        );
    };

    // Upload program file to the hub, start the upload, and transfer the rest in chunks
    uploadProgramFile = async (fileName, slot, program) => {
        // Start file upload request
        const programCrc = crc(program);
        const startFileUploadResponse = await this.sendRequest(
            new messages.StartFileUploadRequest(fileName, slot, programCrc),
            messages.StartFileUploadResponse,
        );
        if (!startFileUploadResponse.success) {
            throw new Error("Failed to start file upload");
        }

        // Transfer the program in chunks
        let runningCrc = 0;
        //console.log("Program to Send: ", program);
        for (
            let i = 0;
            i < program.length;
            i += this.infoResponse.maxChunkSize
        ) {
            const chunk = program.subarray(
                i,
                i + this.infoResponse.maxChunkSize,
            );
            /*console.log(
                "I is ",
                i,
                " and end is ",
                i + this.infoResponse.maxChunkSize,
            );*/
            //console.log("Chunk ", i, ": ", chunk);
            runningCrc = crc(chunk, runningCrc);
            //console.log("running_crc", runningCrc);
            const chunkResponse = await this.sendRequest(
                new messages.TransferChunkRequest(runningCrc, chunk),
                messages.TransferChunkResponse,
            );
            if (!chunkResponse.success) {
                throw new Error(`Failed to transfer chunk ${i}`);
            }
        }
    };

    // Start the program in the specified slot
    startProgram = async (slot) => {
        const startProgramResponse = await this.sendRequest(
            new messages.ProgramFlowRequest(false, slot),
            messages.ProgramFlowResponse,
        );
        if (!startProgramResponse.success) {
            throw new Error("Failed to start program");
        }
    };

    // Stop the program in the specified slot
    stopProgram = async (slot) => {
        const stopProgramResponse = await this.sendRequest(
            new messages.ProgramFlowRequest(true, slot),
            messages.ProgramFlowResponse,
        );
        if (!stopProgramResponse.success) {
            throw new Error("Failed to stop program");
        }
    };

    sendTestProgram = async () => {
        if (this.device && this.device.gatt.connected) {
            // Clear the program in the example slot
            const clearResponse = await this.sendRequest(
                new messages.ClearSlotRequest(EXAMPLE_SLOT),
                messages.ClearSlotResponse,
            );
            if (!clearResponse.success) {
                console.warn(
                    "ClearSlotRequest was not acknowledged. Proceeding anyway...",
                );
            }

            //console.log("FILE: ", EXAMPLE_PROGRAM);
            // Upload and transfer the example program
            await this.uploadProgramFile(
                "program.py",
                EXAMPLE_SLOT,
                EXAMPLE_PROGRAM,
            );

            // Start the program in the specified slot
            await this.startProgram(EXAMPLE_SLOT);
        } else {
            console.warn("BLE device Not Ready to receive program");
        }
    };
}

// Factory function to create a new BLE instance
export function newSpikeBLE() {
    return new SpikeBLE();
}

// Example usage
/*
(async () => {
    const ble = newSpikeBLE();
    const success = await ble.ask("");
    if (success) {
        await ble.connect();

        // Clear the program in the example slot
        const clearResponse = await ble.sendRequest(
            new messages.ClearSlotRequest(EXAMPLE_SLOT),
            messages.ClearSlotResponse,
        );
        if (!clearResponse.success) {
            console.warn(
                "ClearSlotRequest was not acknowledged. Proceeding anyway...",
            );
        }

        // Upload and transfer the example program
        await ble.uploadProgramFile(
            "program.py",
            EXAMPLE_SLOT,
            EXAMPLE_PROGRAM,
        );

        // Start the program in the specified slot
        await ble.startProgram(EXAMPLE_SLOT);
    }
})();*/
