/**
 * @file CustomizationPage.jsx
 * @description Main settings page component with theme support for adjusting
 * application preferences including themes, reading level, language, and steps.
 * @author Jennifer Cross with support from Claude
 */

import React, { useState, useRef, useEffect, useCallback } from "react";
import { X, Type, Palette, Volume2, Layers, Globe, Accessibility, UserRound, SlidersHorizontal, MessageCircleMore, Users, ChevronDown, Zap, Eye, LayoutGrid } from "lucide-react";
import Portal from "../../../common/components/Portal";
import { useCustomization } from "../../../context/CustomizationContext";
import ThemeSettings from "./ThemeSettings";
import ReadingLevelSettings from "./ReadingLevelSettings";
import LanguageSettings from "./LanguageSettings";
import StepsSettings from "./StepsSettings";
import ActionSettings from "./ActionSettings";
import SenseSettings from "./SenseSettings";
import PlaceholderSettings from "./PlaceholderSettings";
import VoiceSettings from "./VoiceSettings";
import AccessibilitySettings from "./AccessibilitySettings";
import SettingsCarousel from "./SettingsCarousel";
import PaperCardSettings from "../../../paper/settings/PaperCardSettings";
import styles from "../styles/CustomizationPage.module.css";

/**
 * Enhanced customization page with theme support
 *
 * @component
 * @param {Object} props - Component props
 * @param {Function} props.close - Function to close the settings panel
 * @param {Array} props.slotData - Current slot data to check for code in steps
 * @param {Function} props.updateMissionSteps - Function to update mission steps
 * @returns {JSX.Element} Complete settings panel UI
 */
const CustomizationPage = ({ close, slotData = [], updateMissionSteps, layout }) => {
    // State for the active tab index
    const [activeTab, setActiveTab] = useState(0);
    const [showMoreHint, setShowMoreHint] = useState(false);

    // Create refs for the panel and the scrolling content
    const panelRef = useRef(null);
    const scrollElRef = useRef(null);
    const updateHintRef = useRef(() => {});
    const observerRef = useRef(null);

    // "More below" hint: shown only while content remains below the visible
    // area of the scrolling .settingsContent div. A callback ref is used
    // because Portal renders its children after its own effect runs, so the
    // element does not exist yet when this component's effects first run.
    const cleanupRef = useRef(null);
    const settingsContentRef = useCallback((el) => {
        if (cleanupRef.current) {
            cleanupRef.current();
            cleanupRef.current = null;
        }
        scrollElRef.current = el;
        if (!el) return;

        const update = () => {
            const { scrollHeight, scrollTop, clientHeight } = el;
            setShowMoreHint(scrollHeight - scrollTop - clientHeight > 2);
        };
        updateHintRef.current = update;

        el.addEventListener("scroll", update, { passive: true });
        let observer = null;
        if (typeof ResizeObserver !== "undefined") {
            observer = new ResizeObserver(update);
            observer.observe(el);
            Array.from(el.children).forEach((child) => observer.observe(child));
        }
        observerRef.current = observer;
        update();

        cleanupRef.current = () => {
            el.removeEventListener("scroll", update);
            if (observer) observer.disconnect();
            observerRef.current = null;
        };
    }, []);

    // Recheck when the tab changes: new content, scroll back to the top
    useEffect(() => {
        const el = scrollElRef.current;
        if (!el) return;
        el.scrollTop = 0;
        // Watch the new tab's content for size changes
        const observer = observerRef.current;
        if (observer) {
            observer.disconnect();
            observer.observe(el);
            Array.from(el.children).forEach((child) => observer.observe(child));
        }
        updateHintRef.current();
        // Content of the new tab may render a frame later
        const id = requestAnimationFrame(() => updateHintRef.current());
        return () => cancelAnimationFrame(id);
    }, [activeTab]);

    // Define all settings tabs with their properties
    const tabs = [
        {
            id: "themes",
            icon: <Palette size={32} />,
            name: "Theme",
            color: "#ff00ff",
            available: true,
            priority: "high",
        },
        {
            id: "reading",
            icon: <Type size={32} />,
            name: "Reading",
            color: "#00ff00",
            available: true,
            priority: "high",
        },

        {
            id: "voice",
            icon: <MessageCircleMore size={32} />,
            name: "Voice",
            color: "#ff7700",
            available: true,
            priority: "high",
        },
        {
            id: "steps",
            icon: <Layers size={32} />,
            name: "Steps",
            color: "#00ddff",
            available: true,
            priority: "high",
        },
        {
            id: "actions",
            icon: <Zap size={32} />,
            name: "Actions",
            color: "var(--color-info-main)",
            available: true,
            priority: "high",
        },
        {
            id: "sense",
            icon: <Eye size={32} />,
            name: "Sense",
            color: "var(--color-secondary-main)",
            available: true,
            priority: "high",
        },
        {
            id: "language",
            icon: <Globe size={32} />,
            name: "Language",
            color: "#0088ff",
            available: true,
            priority: "high",
        },
        {
            id: "accessibility",
            icon: <SlidersHorizontal size={32} />,
            name: "More",
            color: "#ff8800",
            available: true,
            priority: "high",
        },
        /* {
            id: "sound",
            icon: <Volume2 size={32} />,
            name: "Help",
            color: "#ffdd00",
            available: false,
            priority: "medium",
        },
        {
            id: "profiles",
            icon: <UserRound size={32} />,
            name: "Profiles",
            color: "#888888",
            available: false,
            priority: "low",
        },
        {
            id: "groups",
            icon: <Users size={32} />,
            name: "Groups",
            color: "#888888",
            available: false,
            priority: "low",
        }, */
    ];
    // Paper layout: one extra tab for the card settings
    if (layout === "paper") {
        tabs.push({
            id: "cards",
            icon: <LayoutGrid size={32} />,
            name: "Cards",
            color: "var(--color-primary-main)",
            available: true,
            priority: "high",
        });
    }

    // Handle clicks outside the panel to close it
    useEffect(() => {
        const handleClickOutside = (event) => {
            // A dialog opened from Settings (e.g. Reset all settings) renders
            // in #portal-root, outside the panel: clicks there keep Settings open
            const inPortal = event.target.closest && event.target.closest("#portal-root");
            if (panelRef.current && !panelRef.current.contains(event.target) && !inPortal) {
                close();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [close]);

    // Render current tab content based on activeTab
    const renderTabContent = () => {
        const currentTab = tabs[activeTab];

        // If feature is not available, show placeholder
        if (!currentTab.available) {
            return <PlaceholderSettings feature={currentTab} />;
        }

        // Otherwise, render the appropriate settings panel
        switch (currentTab.id) {
            case "reading":
                return <ReadingLevelSettings />;
            case "themes":
                return <ThemeSettings />;
            case "steps":
                return (
                    <StepsSettings
                        slotData={slotData}
                        onUpdateMissionSteps={updateMissionSteps}
                    />
                );
            case "actions":
                return <ActionSettings />;
            case "sense":
                return <SenseSettings />;
            case "language":
                return <LanguageSettings />;
            case "voice":
                return <VoiceSettings />;
            case "accessibility":
                return <AccessibilitySettings />;
            case "cards":
                return <PaperCardSettings />;
            default:
                return <PlaceholderSettings feature={currentTab} />;
        }
    };

    return (
        <Portal>
            <div className={styles.customizationOverlay}>
                <div
                    ref={panelRef}
                    className={styles.customizationPanel}
                >
                    {/* Header with title and close button */}
                    <div className={styles.settingsHeader}>
                        <button
                            className={styles.closeButton}
                            onClick={close}
                            aria-label="Close settings"
                        >
                            <X size={24} />
                        </button>
                        <h1 className={styles.settingsTitle}>SETTINGS</h1>
                    </div>

                    {/* Settings tabs carousel navigation */}
                    <SettingsCarousel
                        tabs={tabs}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />

                    {/* Content area for the active tab */}
                    <div
                        className={`${styles.settingsContentWrapper} ${showMoreHint ? styles.moreBelow : ""}`}
                    >
                        <div
                            ref={settingsContentRef}
                            className={styles.settingsContent}
                        >
                            {renderTabContent()}
                        </div>
                        <div
                            className={styles.gradientOverlay}
                            aria-hidden="true"
                        >
                            <ChevronDown
                                size={24}
                                color="var(--panel-text)"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Portal>
    );
};

export default CustomizationPage;
