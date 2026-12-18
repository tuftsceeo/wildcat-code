/**
 * A dropped link must not send the user back to the hub picker: the app
 * reconnects to the hub that was already picked, and asks again only if
 * that fails.
 */
import React from "react";
import { act, render, screen } from "@testing-library/react";
import { BLEProvider, useBLE } from "./context/BLEContext";
import BluetoothUI from "./components/BluetoothUI";

/** A fake hub; `refuse` is how many gatt.connect() calls fail */
const makeHub = () => {
    const hub = new EventTarget();
    hub.name = "hub";
    hub.refuse = 0;
    hub.connects = 0;
    const characteristic = () =>
        Object.assign(new EventTarget(), {
            properties: { notify: true },
            startNotifications: async () => {},
        });
    const service = { getCharacteristic: async () => characteristic() };
    hub.drop = () => {
        if (!hub.gatt.connected) return;
        hub.gatt.connected = false;
        hub.dispatchEvent(new Event("gattserverdisconnected"));
    };
    hub.gatt = {
        connected: false,
        connect: async () => {
            hub.connects += 1;
            if (hub.refuse > 0) {
                hub.refuse -= 1;
                throw new Error("Connection failed");
            }
            hub.gatt.connected = true;
            return { getPrimaryService: async () => service };
        },
        disconnect: () => hub.drop(),
    };
    return hub;
};

let hub;
let app;
const Probe = () => {
    app = useBLE();
    return null;
};
const controlRef = { current: null };
const wait = async (ms) => {
    // One act() per small step, so promises settle and effects start their
    // timers between steps, as they do in the browser
    for (let t = 0; t < ms; t += 100) {
        await act(async () => {
            jest.advanceTimersByTime(100);
            for (let i = 0; i < 20; i++) await Promise.resolve();
        });
    }
};
const popup = () => screen.queryAllByRole("button", { name: /connect/i })[0] || null;

/** Start the app, then pick the hub as a user would */
const pickHub = async () => {
    render(
        <BLEProvider>
            <Probe />
            <BluetoothUI hideMenu controlRef={controlRef} />
        </BLEProvider>,
    );
    await wait(2500);
    expect(popup()).toBeInTheDocument();
    app.ble.sendRequest = jest.fn(async () => ({
        success: true,
        maxPacketSize: 20,
    }));
    let picked;
    act(() => {
        picked = controlRef.current.toggle();
    });
    await wait(5000);
    await act(() => picked);
};

beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
    hub = makeHub();
    navigator.bluetooth = { requestDevice: jest.fn(async () => hub) };
});

afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    delete navigator.bluetooth;
});

test("a link that drops right after connecting comes back without the pop-up", async () => {
    await pickHub();
    expect(app.isConnected).toBe(true);
    hub.refuse = 2; // still releasing the old link
    act(() => hub.drop());
    expect(app.isConnected).toBe(false);
    await wait(5000);
    expect(app.isConnected).toBe(true);
    expect(popup()).toBeNull();
    expect(navigator.bluetooth.requestDevice).toHaveBeenCalledTimes(1);
});

test("a first connection that is refused is tried again on the same hub", async () => {
    hub.refuse = 1;
    await pickHub();
    expect(app.isConnected).toBe(true);
    expect(navigator.bluetooth.requestDevice).toHaveBeenCalledTimes(1);
});

test("the pop-up returns when the hub stays away", async () => {
    await pickHub();
    hub.refuse = Infinity;
    act(() => hub.drop());
    await wait(5000);
    expect(popup()).toBeNull();
    await wait(9000);
    expect(app.isConnected).toBe(false);
    expect(app.isReconnecting).toBe(false);
    expect(popup()).toBeInTheDocument();
    const { connects } = hub;
    await wait(5000);
    expect(hub.connects).toBe(connects);
});

test("a link that keeps dropping is given up on", async () => {
    await pickHub();
    for (let i = 0; i < 4; i++) {
        const { drop } = hub;
        act(drop);
        await wait(1000);
    }
    await wait(2500);
    expect(app.isConnected).toBe(false);
    expect(popup()).toBeInTheDocument();
});

test("disconnecting on purpose does not reconnect", async () => {
    await pickHub();
    await act(() => controlRef.current.toggle());
    const { connects } = hub;
    await wait(5000);
    expect(hub.connects).toBe(connects);
    expect(app.isConnected).toBe(false);
    expect(popup()).toBeInTheDocument();
});
