/**
 * @file ButtonDash.jsx
 * @description Dashboard interface for configuring button instructions (force sensors)
 * with separate visualizations for programmed condition and live sensor state.
 * Updated to work with Task Registry Mission System.
 */

import React, { useState, useEffect, useCallback, useRef, memo } from "react";
import { useBLE } from "../../../../bluetooth/context/BLEContext";
import { Disc, Cable, BluetoothSearching, BluetoothConnected, CheckCircle2 } from "lucide-react";
import PortLabel from "../../../../settings/components/PortLabel";
import styles from "../styles/ButtonDash.module.css";
import usePlayOnce from "../../../../../common/hooks/usePlayOnce";

/**
 * Single button dashboard component with dual state visualization
 *
 * @component
 * @param {Object} props - Component props
 * @param {string} props.port - Button port (A-F)
 * @param {Function} props.onUpdate - Callback when configuration changes
 * @param {Object} props.configuration - Current configuration for this button
 * @param {boolean} props.isDisconnected - Whether the button is disconnected
 * @param {Function} props.onDismiss - Callback to dismiss a disconnected button
 * @param {boolean} props.isMissionMode - Whether running in mission mode
 * @param {Function} props.dispatchTaskEvent - Function to dispatch task events
 * @param {number} props.currSlotNumber - Current active slot number
 * @returns {JSX.Element} Single button dashboard
 */
const SingleButtonDash = memo(
    ({ port, onUpdate, configuration, isDisconnected, onDismiss, isMissionMode = false, dispatchTaskEvent = null, currSlotNumber }) => {
        // Initialize state from props or defaults
        const [waitCondition, setWaitCondition] = useState(configuration?.waitCondition || "pressed");
        // Micro-animation: the tapped picture's plunger dips or pops, and its arrow nudges
        const [animKey, playAnim] = usePlayOnce();
        const [animCondition, setAnimCondition] = useState(null);
        const animate = (condition) => {
            setAnimCondition(condition);
            playAnim();
        };


        // Get BLE context to access live button state
        const { portStates, DEVICE_TYPES } = useBLE();

        // Use a ref to track if initial update was sent
        const initialUpdateSent = useRef(false);

        // Only update when configuration changes externally
        useEffect(() => {
            if (configuration?.waitCondition !== undefined && configuration.waitCondition !== waitCondition) {
                setWaitCondition(configuration.waitCondition);
            }

            // Send initial configuration if needed
            if (!initialUpdateSent.current && onUpdate && port && !configuration?.waitCondition) {
                const initialConfig = { port, waitCondition };
                onUpdate(initialConfig);
                initialUpdateSent.current = true;
            }
        }, [configuration, waitCondition, port, onUpdate]);

        /**
         * Handle changing the wait condition
         * Now calls onUpdate directly to avoid effect-based update loops
         */
        const handleWaitConditionChange = () => {
            const newWaitCondition = waitCondition === "pressed" ? "released" : "pressed";
            setWaitCondition(newWaitCondition);

            if (onUpdate && port) {
                const newConfig = { port, waitCondition: newWaitCondition };
                onUpdate(newConfig);

                // Dispatch button state changed event for mission tracking
                if (isMissionMode && dispatchTaskEvent) {
                    dispatchTaskEvent("BUTTON_STATE_CHANGED", {
                        port,
                        waitCondition: newWaitCondition,
                        slotIndex: currSlotNumber,
                        configuration: newConfig,
                        currentSlot: currSlotNumber,
                    });
                }
            }
        };

        /**
         * Choose a condition by tapping its picture
         * @param {string} condition - "pressed" or "released"
         */
        const chooseCondition = (condition) => {
            if (condition !== waitCondition) handleWaitConditionChange();
            animate(condition);
        };

        // Arrow keys move between the two pictures, like any radio group
        const handleChoiceKeyDown = (event) => {
            if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
                event.preventDefault();
                animate(waitCondition === "pressed" ? "released" : "pressed");
                handleWaitConditionChange();
                const group = event.currentTarget.parentElement;
                requestAnimationFrame(() => group?.querySelector('[aria-checked="true"]')?.focus());
            }
        };

        // Get current sensor state if connected
        const getSensorState = () => {
            if (isDisconnected || !portStates || !portStates[port] || portStates[port].deviceType !== DEVICE_TYPES.FORCE_SENSOR) {
                return null;
            }

            return portStates[port];
        };

        // Get current sensor state
        const sensorState = getSensorState();
        const isCurrentlyPressed = sensorState?.pressureDetected;

        return (
            <div
                className={`${styles.singleButtonDash} ${isDisconnected ? styles.disconnected : ""}`}
                data-port={port}
            >
                {/* Button header */}
                <div className={styles.buttonHeader}>
                    <PortLabel
                        kind="Button"
                        port={port}
                        className={styles.portLabel}
                    />
                    {isDisconnected && (
                        <>
                            <span className={styles.disconnectedLabel}>Disconnected</span>
                            <button
                                className={styles.dismissButton}
                                onClick={() => onDismiss?.(port)}
                                aria-label={`Dismiss disconnected Button ${port}`}
                            >
                                ✕
                            </button>
                        </>
                    )}
                </div>

                {/* The two pictures are the control: tap the one to wait for */}
                <div className={styles.visualsContainer}>
                    <div
                        className={styles.choiceGroup}
                        role="radiogroup"
                        aria-label={`Button ${port}: wait until`}
                    >
                        {["pressed", "released"].map((condition) => {
                            const chosen = waitCondition === condition;
                            const playing = animKey > 0 && animCondition === condition;
                            return (
                                <button
                                    key={condition}
                                    type="button"
                                    role="radio"
                                    aria-checked={chosen}
                                    tabIndex={chosen ? 0 : -1}
                                    aria-label={condition === "pressed" ? "Pressed" : "Released"}
                                    className={`${styles.choice} ${chosen ? styles.choiceChosen : ""}`}
                                    onClick={() => chooseCondition(condition)}
                                    onKeyDown={handleChoiceKeyDown}
                                >
                                    {chosen && <CheckCircle2 className={styles.choiceCheck} aria-hidden="true" />}
                                    <span className={styles.sensorContainer} aria-hidden="true">
                                        <span className={styles.sensorBody}></span>
                                        <span
                                            key={`plunger-${playing ? animKey : 0}`}
                                            className={`${styles.sensorButton} ${condition === "pressed" ? styles.pressed : ""} ${
                                                playing ? (condition === "pressed" ? styles.playDip : styles.playPop) : ""
                                            }`}
                                        ></span>
                                        <span className={styles.sensorMask}></span>
                                        <span
                                            key={`arrow-${playing ? animKey : 0}`}
                                            className={`${styles.arrowIndicator} ${condition === "pressed" ? styles.arrowDown : styles.arrowUp} ${
                                                playing ? (condition === "pressed" ? styles.playNudgeDown : styles.playNudgeUp) : ""
                                            }`}
                                        ></span>
                                    </span>
                                    {/* Critical sight word: always shown */}
                                    <span className={styles.choiceWord} aria-hidden="true">
                                        {condition === "pressed" ? "PRESSED" : "RELEASED"}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Live state section - shows current sensor state */}
                    <div className={styles.liveStateSection}>
                        <div className={styles.sectionHeader}>
                            <BluetoothConnected size={20} />
                        </div>

                        {/* Small button visualization for live state */}
                        <div className={styles.liveVisualContainer}>
                            <div className={styles.liveSensorContainer}>
                                <div className={styles.sensorBodySmall}></div>
                                <div className={`${styles.sensorButtonSmall} ${isCurrentlyPressed ? styles.pressed : ""}`}></div>
                                <div className={styles.sensorMaskSmall}></div>
                                <div className={`${styles.arrowIndicatorSmall} ${isCurrentlyPressed ? styles.arrowDownSmall : styles.arrowUpSmall}`}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    },
);

/**
 * Main ButtonDash component that manages all connected buttons
 *
 * @component
 * @param {Object} props - Component props
 * @param {Function} props.onUpdate - Callback when configuration changes
 * @param {Object|Array} props.configuration - Current button configuration(s)
 * @param {Array} props.slotData - All slot data for finding configured buttons
 * @param {number} props.currSlotNumber - Current slot number
 * @param {boolean} props.isMissionMode - Whether running in mission mode
 * @param {Function} props.dispatchTaskEvent - Function to dispatch task events
 * @returns {JSX.Element} Button dashboard component
 */
export const ButtonDash = ({ onUpdate, configuration, slotData, currSlotNumber, isMissionMode = false, dispatchTaskEvent = null }) => {
    const { portStates, isConnected, DEVICE_TYPES } = useBLE();
    const [dismissedPorts, setDismissedPorts] = useState(new Set());

    // Find all ports with configured buttons from slotData
    const configuredPorts = React.useMemo(() => {
        const configuredSet = new Set();
        if (slotData) {
            console.log(`ButtonDash: Calculating configuredPorts for slot ${currSlotNumber}`, {
                currentSlot: currSlotNumber,
            });

            Object.values(slotData).forEach((slot, index) => {
                if (slot?.type === "input" && slot?.subtype === "button") {
                    console.log(`ButtonDash: Checking slot ${index} for button configs`);
                    const config = slot.configuration;
                    if (config?.port) {
                        configuredSet.add(config.port);
                        console.log(`ButtonDash: Added port ${config.port} from slot ${index}`);
                    }
                }
            });
        }
        console.log(`ButtonDash: Calculated configuredPorts:`, Array.from(configuredSet));
        return configuredSet;
    }, [slotData, currSlotNumber]);

    // Find connected force sensors
    const connectedForceSensors = React.useMemo(() => {
        const connected = [];

        if (isConnected && portStates) {
            Object.entries(portStates).forEach(([port, state]) => {
                if (state && state.deviceType === DEVICE_TYPES.FORCE_SENSOR) {
                    connected.push(port);
                }
            });
        }

        console.log("ButtonDash: Connected force sensors:", connected);
        return connected;
    }, [portStates, isConnected, DEVICE_TYPES]);

    // Find active and disconnected buttons
    const { activeButtons, disconnectedButtons } = React.useMemo(() => {
        const active = {};
        let dismissedPortsChanged = false;
        const newDismissedPorts = new Set(dismissedPorts);

        // Find connected buttons
        Object.entries(portStates || {}).forEach(([port, state]) => {
            if (state && state.deviceType === DEVICE_TYPES.FORCE_SENSOR) {
                active[port] = state;

                // If this port was previously dismissed but is now connected,
                // remove it from the dismissed ports set
                if (dismissedPorts.has(port)) {
                    newDismissedPorts.delete(port);
                    dismissedPortsChanged = true;
                    console.log(`ButtonDash: Port ${port} reconnected, removing from dismissed list`);
                }
            }
        });

        // Update dismissedPorts state if needed
        if (dismissedPortsChanged) {
            // Use setTimeout to avoid state updates during render
            setTimeout(() => {
                setDismissedPorts(newDismissedPorts);
            }, 0);
        }

        // Find configured but disconnected buttons
        const disconnected = Array.from(configuredPorts).filter((port) => !active[port] && !newDismissedPorts.has(port));

        console.log("ButtonDash: Active and disconnected buttons calculated", {
            activeButtons: Object.keys(active),
            disconnectedButtons: disconnected,
            dismissedPorts: Array.from(newDismissedPorts),
        });

        return { activeButtons: active, disconnectedButtons: disconnected };
    }, [portStates, configuredPorts, dismissedPorts, DEVICE_TYPES]);

    // Memoize the button update handler
    const handleButtonUpdate = useCallback(
        (port, config) => {
            if (!onUpdate) return;

            console.log(`ButtonDash: handleButtonUpdate called for port ${port}`, {
                hasConfig: !!config,
                configDetails: config ? JSON.stringify(config) : "null",
                currentConfig: JSON.stringify(configuration),
            });

            if (config) {
                console.log("ButtonDash: Calling onUpdate with config:", JSON.stringify(config));
                onUpdate(config);

                // Dispatch button configured event for mission tracking
                if (isMissionMode && dispatchTaskEvent) {
                    dispatchTaskEvent("BUTTON_CONFIGURED", {
                        port,
                        waitCondition: config.waitCondition,
                        slotIndex: currSlotNumber,
                        configuration: config,
                        currentSlot: currSlotNumber,
                    });
                }
            } else {
                console.log("ButtonDash: Calling onUpdate with null (no config)");
                onUpdate(null);
            }
        },
        [onUpdate, configuration, isMissionMode, dispatchTaskEvent, currSlotNumber],
    );

    // Handle dismissing a disconnected button
    const handleDismiss = useCallback(
        (port) => {
            console.log(`ButtonDash: Dismissing port ${port}`, {
                currentConfig: JSON.stringify(configuration),
                currSlotNumber: currSlotNumber,
            });

            // Add to dismissed ports set
            setDismissedPorts((prev) => {
                const newSet = new Set([...prev, port]);
                console.log("ButtonDash: Updated dismissedPorts", Array.from(newSet));
                return newSet;
            });

            // Remove the dismissed port from configuration
            if (onUpdate && configuration) {
                if (configuration?.port === port) {
                    console.log("ButtonDash: Calling onUpdate with null");
                    onUpdate(null);
                } else {
                    console.log("ButtonDash: Port not found in configuration", {
                        port,
                        configPort: configuration?.port,
                    });
                }
            }
        },
        [configuration, onUpdate, currSlotNumber],
    );

    // Log when currSlotNumber changes
    useEffect(() => {
        console.log(`ButtonDash: Current slot changed to ${currSlotNumber}`);
    }, [currSlotNumber]);

    return (
        <div className={styles.buttonDashContainer}>
            {!isConnected ? (
                <div className={styles.noConnection}>
                    <BluetoothSearching size={24} />
                    <span>Connect robot</span>
                </div>
            ) : Object.keys(activeButtons).length === 0 && disconnectedButtons.length === 0 ? (
                <div className={styles.noButtons}>
                    <Cable />
                    <span>Connect button</span>
                </div>
            ) : (
                <>
                    {/* Connected Buttons */}
                    {Object.keys(activeButtons).map((port) => (
                        <SingleButtonDash
                            key={port}
                            port={port}
                            onUpdate={(config) => handleButtonUpdate(port, config)}
                            configuration={configuration?.port === port ? configuration : null}
                            isDisconnected={false}
                            isMissionMode={isMissionMode}
                            dispatchTaskEvent={dispatchTaskEvent}
                            currSlotNumber={currSlotNumber}
                        />
                    ))}

                    {/* Disconnected but configured buttons */}
                    {disconnectedButtons.map((port) => (
                        <SingleButtonDash
                            key={`disconnected-${port}`}
                            port={port}
                            onUpdate={(config) => handleButtonUpdate(port, config)}
                            configuration={configuration?.port === port ? configuration : null}
                            isDisconnected={true}
                            onDismiss={handleDismiss}
                            isMissionMode={isMissionMode}
                            dispatchTaskEvent={dispatchTaskEvent}
                            currSlotNumber={currSlotNumber}
                        />
                    ))}
                </>
            )}
        </div>
    );
};

export default ButtonDash;
