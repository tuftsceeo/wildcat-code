/**
 * @file useMotorPorts.js
 * @description Motor rows for the Clockwise, Counterclockwise and Stop
 * dashboards: every connected motor, plus any motor the step was saved with
 * that is now unplugged (until the student dismisses it).
 */

import { useMemo, useState, useCallback } from "react";
import { useBLE } from "../../../../bluetooth/context/BLEContext";
import { toConfigArray } from "../../../../../common/utils/actionSubtypes";

const MOTOR_TYPE = 0x30;

/**
 * @param {Object|Array|null} configuration - The step's configuration
 * @param {Function} onUpdate - Dashboard update callback
 * @returns {Object} { isConnected, rows: [{port, config, disconnected}], setPortConfig, dismiss }
 */
export const useMotorPorts = (configuration, onUpdate) => {
    const { portStates, isConnected } = useBLE();
    const [dismissed, setDismissed] = useState(() => new Set());

    const configs = useMemo(() => toConfigArray(configuration), [configuration]);

    const rows = useMemo(() => {
        const connected = Object.entries(portStates || {})
            .filter(([, state]) => state && state.type === MOTOR_TYPE)
            .map(([port]) => port);
        const unplugged = configs
            .map((config) => config.port)
            .filter((port) => port && !connected.includes(port) && !dismissed.has(port));
        return [...connected, ...unplugged].sort().map((port) => ({
            port,
            config: configs.find((config) => config.port === port) || null,
            disconnected: !connected.includes(port),
        }));
    }, [portStates, configs, dismissed]);

    /** Set or clear (null) one motor's entry; the step saves an array, or null when empty */
    const setPortConfig = useCallback(
        (port, config) => {
            if (!onUpdate) return;
            const others = configs.filter((c) => c.port !== port);
            const next = config ? [...others, config] : others;
            next.sort((a, b) => a.port.localeCompare(b.port));
            onUpdate(next.length > 0 ? next : null);
        },
        [configs, onUpdate],
    );

    const dismiss = useCallback(
        (port) => {
            setDismissed((prev) => new Set([...prev, port]));
            setPortConfig(port, null);
        },
        [setPortConfig],
    );

    return { isConnected, rows, setPortConfig, dismiss };
};
