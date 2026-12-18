/**
 * @file BluetoothUI.jsx
 * @description Bluetooth connection interface with settings button and connection overlay
 * Updated with a mission selector button for easy mode switching
 */

import React, { useState, useEffect, useRef } from "react";
import styles from "../styles/BluetoothUI.module.css";
import bluetoothDefault from "../../../assets/images/bluetooth-med.svg";
import bluetoothConnected from "../../../assets/images/bluetooth-connected-correct.svg";
import settings from "../../../assets/images/settings.svg";
import questionMark from "../../../assets/images/question-mark.svg";
import HelpDialog from "../../../common/components/HelpDialog";
import { useBLE } from "../../bluetooth/context/BLEContext";
import BluetoothConnectionOverlay from "./BluetoothConnectionOverlay";
import { setSimulationInUrl } from "../ble_resources/simulated_ble";
import MissionSelector from "../../missions/components/MissionSelector";
import { Rocket, Undo2, Redo2 } from "lucide-react";

/**
 * Interface for Bluetooth connection and settings access
 *
 * @component
 * @param {Object} props - Component props
 * @param {number} props.currSlotNumber - Current slot number
 * @param {Function} props.openSettings - Callback to open settings panel
 * @param {string} props.undoMode - Undo setting: "off", "undo" or "redo"
 * @param {boolean} props.canUndo - Whether there is a change to undo
 * @param {boolean} props.canRedo - Whether there is a change to redo
 * @param {Function} props.onUndo - Undo the last change
 * @param {Function} props.onRedo - Redo the last undone change
 * @param {boolean} [props.hideMenu=false] - Don't render the button row (the
 *   host draws its own Bluetooth button); the overlay still auto-opens
 * @param {Object} [props.controlRef] - Ref set to { openOverlay, toggle } so the
 *   host's own button can drive the connection flow
 * @returns {JSX.Element} Bluetooth UI component
 */
export const BluetoothUI = ({
    currSlotNumber,
    openSettings,
    undoMode = "off",
    canUndo = false,
    canRedo = false,
    onUndo,
    onRedo,
    hideMenu = false,
    controlRef,
}) => {
    const [showHelpDialog, setShowHelpDialog] = useState(false);
    // State to control the visibility of the connection overlay
    const [showConnectionModal, setShowConnectionModal] = useState(false);
    // State to control the visibility of the mission selector
    const [showMissionSelector, setShowMissionSelector] = useState(false);
    const {
        ble,
        isConnected,
        setIsConnected,
        isReconnecting,
        isSimulated,
        setSimulatedHub,
    } = useBLE();

    // With ?simulate in the URL, connect the simulated hub
    // on load, so the Connect screen doesn't appear. Runs once per page load.
    const autoConnectTried = useRef(false);
    useEffect(() => {
        if (autoConnectTried.current || !isSimulated || isConnected) return;
        autoConnectTried.current = true;
        ble.connect().then((connectionSuccess) => {
            if (connectionSuccess) {
                setIsConnected(true);
            }
        });
    }, [isSimulated, isConnected, ble, setIsConnected]);

    // Show connection overlay after a delay when disconnected. While the driver
    // is trying the hub that was already picked, don't ask for it again.
    useEffect(() => {
        let timer;
        if (!isConnected && !isReconnecting) {
            // Show overlay after 2 seconds if still disconnected
            timer = setTimeout(() => {
                setShowConnectionModal(true);
            }, 2000);
        } else if (isConnected) {
            // Hide overlay when connected
            setShowConnectionModal(false);
        }
        
        return () => {
            // Clean up timer on unmount
            clearTimeout(timer);
        };
    }, [isConnected, isReconnecting]);

    /**
     * Handle Bluetooth connection toggle
     */
    const handleBluetoothToggle = async () => {
        if (!isConnected) {
            const deviceSelected = await ble.ask("");
            if (deviceSelected) {
                const connectionSuccess = await ble.connect();
                if (connectionSuccess) {
                    setIsConnected(true);
                    setShowConnectionModal(false);
                } else {
                    console.error("Failed to connect to the Bluetooth device");
                }
            }
        } else {
            await ble.disconnect();
            setIsConnected(false);
            // After a trial, go back to the real-robot page: the next
            // Connect goes to a real robot and a refresh doesn't simulate
            if (isSimulated) {
                setSimulatedHub(false);
                setSimulationInUrl(false);
            }
        }
    };

    if (controlRef) {
        controlRef.current = {
            openOverlay: () => setShowConnectionModal(true),
            toggle: handleBluetoothToggle,
        };
    }

    /**
     * Connect to the simulated hub so the app can be tried without a robot
     */
    const handleTryWithoutRobot = async () => {
        const simulatedBle = setSimulatedHub(true);
        const connectionSuccess = await simulatedBle.connect();
        if (connectionSuccess) {
            setIsConnected(true);
            setShowConnectionModal(false);
            // Put ?simulate in the URL so a refresh stays simulated
            setSimulationInUrl(true);
        }
    };

    /**
     * Handle settings button click
     */
    const handleSettingsClick = () => {
        if (openSettings) {
            openSettings();
        }
    };

    /**
     * Handle help button click
     */
    const handleHelpClick = () => {
        setShowHelpDialog(true);
    };

    /**
     * Handle mission button click to show mission selector
     */
    const handleMissionClick = () => {
        setShowMissionSelector(true);
    };

    /**
     * Handle closing the help dialog
     */
    const closeHelpDialog = () => {
        setShowHelpDialog(false);
    };

    /**
     * Developer escape method for the connection overlay
     * Only used for development/testing
     */
    const devEscapeOverlay = () => {
        console.log("Developer escape activated");
        setShowConnectionModal(false);
    };

    return (
        <>
            {!hideMenu && (
            <div className={styles.menu}>
                {/* Undo and Redo (#39), shown when turned on in Settings */}
                {undoMode !== "off" && (
                    <button
                        className={styles.historyButton}
                        onClick={onUndo}
                        disabled={!canUndo}
                        aria-label="Undo"
                        title="Undo"
                    >
                        <Undo2 className={styles.historyIcon} aria-hidden="true" />
                    </button>
                )}
                {undoMode === "redo" && (
                    <button
                        className={styles.historyButton}
                        onClick={onRedo}
                        disabled={!canRedo}
                        aria-label="Redo"
                        title="Redo"
                    >
                        <Redo2 className={styles.historyIcon} aria-hidden="true" />
                    </button>
                )}
                {isSimulated && (
                    <span
                        className={styles.simulatedBadge}
                        title="No robot connected: using a simulated hub. Click the Bluetooth button to disconnect."
                    >
                        Simulated
                    </span>
                )}
                <button
                    className={styles.connectButton}
                    onClick={handleBluetoothToggle}
                    aria-label={
                        isConnected
                            ? "Disconnect Bluetooth"
                            : "Connect Bluetooth"
                    }
                >
                    <img
                        src={
                            isConnected ? bluetoothConnected : bluetoothDefault
                        }
                        alt="Bluetooth Icon"
                    />
                </button>

                {/* Mission selector button */}
                <button
                    className={styles.missionButton}
                    onClick={handleMissionClick}
                    aria-label="Open Mission Selector"
                    title="Missions"
                >
                    <div className={styles.iconWrapper}>
                        <Rocket className={styles.missionIcon} />
                    </div>
                </button>
                
                <button
                    className={styles.settingsButton}
                    onClick={handleSettingsClick}
                    aria-label="Open Settings"
                >
                    <img
                        src={settings}
                        alt="Settings Icon"
                    />
                </button>

                <button
                    className={styles.helpButton}
                    onClick={handleHelpClick}
                    aria-label="About and help"
                    title="About and help"
                >
                    <img
                        src={questionMark}
                        alt=""
                    />
                </button>
            </div>
            )}

            {showHelpDialog && (
                <HelpDialog
                    currSlotNumber={currSlotNumber}
                    close={closeHelpDialog}
                />
            )}
            
            {/* Bluetooth Connection Overlay */}
            {showConnectionModal && !isConnected && (
                <BluetoothConnectionOverlay 
                    onConnect={handleBluetoothToggle}
                    onTryWithoutRobot={handleTryWithoutRobot}
                    onClose={devEscapeOverlay}
                />
            )}
            
            {/* Mission Selector */}
            {showMissionSelector && (
                <MissionSelector
                    isOpen={true}
                    onClose={() => setShowMissionSelector(false)}
                />
            )}
        </>
    );
};

export default BluetoothUI;