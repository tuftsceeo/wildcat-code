/**
 * @file CustomizationContext.js
 * @description Context provider for managing and persisting user customization settings
 * across the application. Enhanced with navigation preference options.
 */

import React, { createContext, useState, useContext, useEffect } from "react";
import { AVAILABLE_LANGUAGES, COMPLEXITY_LEVELS } from "../translations/loader";
import { DEFAULT_ACTION_OPTIONS, normalizeActionOptions } from "../features/settings/utils/actionOptions";
import { DEFAULT_DISPLAY_OPTIONS, normalizeDisplayOptions } from "../features/settings/utils/displayOptions";
import { DEFAULT_SENSE_OPTIONS, normalizeSenseOptions } from "../features/settings/utils/senseOptions";
import { DEFAULT_PAPER_OPTIONS, normalizePaperOptions } from "../features/settings/utils/paperOptions";
import { AUTO_WAIT_DEFAULTS } from "../code-generation/codeGenerator";
import { applyReadingPreset } from "../features/settings/utils/readingPresets";

// Create context
const CustomizationContext = createContext();

// Constants for min/max steps
export const MIN_STEPS = 3;

// Border thickness choices (Group I): Thin, Medium, Thick, Extra Thick.
// Each has a body[data-border-thickness] rule in themes/tokens.css.
export const BORDER_THICKNESSES = [2, 4, 6, 8];
export const DEFAULT_BORDER_THICKNESS = 4;

/**
 * Map a saved border thickness to one of the four choices.
 * Older builds saved Thin as 0.5, which matched no CSS rule.
 * @param {*} value - saved value
 * @returns {number} 2, 4, 6 or 8
 */
export const normalizeBorderThickness = (value) => {
    const n = Number(value);
    if (n === 0.5) return 2;
    return BORDER_THICKNESSES.includes(n) ? n : DEFAULT_BORDER_THICKNESS;
};

// Custom color defaults, shared by the first load and Reset all settings
export const DEFAULT_CUSTOM_COLORS = {
    primary: "#35b1ff",
    secondary: "#33ff52",
    info: "#ff00ff",
    warning: "#ffa500",
    error: "#ff0000",
};

// Display options for the default reading level (Intermediate)
export const DEFAULT_READING_LEVEL = "intermediate";
export const MAX_STEPS = 10;

// Simplify colors (#33): each merge shows one color for a group the robot still tells apart
export const DEFAULT_SIMPLIFY_COLORS = { blues: true, pinkRed: true, orangeYellow: true };

// Undo (#39): "off", "undo" or "redo" (undo and redo)
export const UNDO_MODES = ["off", "undo", "redo"];
export const DEFAULT_UNDO_MODE = "undo";

// What motors do when a program ends: "stay", "start" (starting angle) or "zero"
export const END_OF_RUN_OPTIONS = ["stay", "start", "zero"];

const normalizeSimplifyColors = (value) => {
    const result = { ...DEFAULT_SIMPLIFY_COLORS };
    if (value && typeof value === "object") {
        Object.keys(result).forEach((key) => {
            if (typeof value[key] === "boolean") result[key] = value[key];
        });
    }
    return result;
};

/**
 * Hook for accessing customization settings and functions from any component
 *
 * @returns {Object} Context containing all customization settings and setter functions
 */
export const useCustomization = () => useContext(CustomizationContext);

/**
 * Provider component to wrap around application for managing customization settings
 *
 * @component
 * @param {Object} props - Provider props
 * @param {React.ReactNode} props.children - Child components
 * @param {Function} props.onStepCountChange - Optional callback when step count changes
 * @param {string} [props.themeOverride] - Used for body data-theme instead of the user's theme (e.g. "paper")
 * @returns {JSX.Element} Context provider
 */
export const CustomizationProvider = ({ children, onStepCountChange, storageKey = "customizationSettings", initialSettings, themeOverride }) => {
    // Reading level settings - enhanced with support from our translation system
    const [readingLevel, setReadingLevel] = useState("intermediate");

    // Language settings - now with proper language code
    const [language, setLanguage] = useState("en");

    // Theme settings
    const [theme, setTheme] = useState("retro");
    const [useDyslexiaFont, setUseDyslexiaFont] = useState(false);

    // Voice settings
    const [voice, setVoice] = useState("robot1");
    const [volume, setVolume] = useState(80);

    // Step count - starting with 2 as minimum
    const [stepCount, setStepCount] = useState(MIN_STEPS);

    // Accessibility
    const [highContrast, setHighContrast] = useState(false);
    const [largeText, setLargeText] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(false);
    const [reduceSound, setReduceSound] = useState(false);

    // Navigation preferences - new settings
    const [requireSequentialCompletion, setRequireSequentialCompletion] = useState(true);
    const [useCommandLabels, setUseCommandLabels] = useState(true);

    // Color scheme settings
    const [colorScheme, setColorScheme] = useState("default");
    const [borderThickness, setBorderThicknessState] = useState(DEFAULT_BORDER_THICKNESS);
    const setBorderThickness = (value) =>
        setBorderThicknessState(normalizeBorderThickness(value));
    const [customColors, setCustomColors] = useState(DEFAULT_CUSTOM_COLORS);

    // Settings-driven features
    const [actionOptions, setActionOptionsState] = useState(DEFAULT_ACTION_OPTIONS);
    const [simplifyColors, setSimplifyColorsState] = useState(DEFAULT_SIMPLIFY_COLORS);
    const [undoMode, setUndoModeState] = useState(DEFAULT_UNDO_MODE);
    const [endOfRun, setEndOfRunState] = useState("stay");
    const [displayOptions, setDisplayOptionsState] = useState(DEFAULT_DISPLAY_OPTIONS);
    const [senseOptions, setSenseOptionsState] = useState(DEFAULT_SENSE_OPTIONS);
    // Paper layout (Cards tab): levels, hidden trays, Component icons
    const [paperOptions, setPaperOptionsState] = useState(DEFAULT_PAPER_OPTIONS);
    // Pause after each action step (Play and Test), and its default length
    const [autoWait, setAutoWaitState] = useState(false);
    const [autoWaitDefault, setAutoWaitDefaultState] = useState(1);
    // Voice tab: read each step aloud when it is chosen. null = automatic
    // (on at the Icon only reading level); true / false = the teacher's choice
    const [readAloud, setReadAloudState] = useState(null);
    // Voice tab: silly sounds for saving a step and finishing a run
    const [funSounds, setFunSoundsState] = useState(true);
    // More tab: short animations when a choice is tapped (Group H)
    const [littleAnimations, setLittleAnimationsState] = useState(true);

    // Setters that keep every value valid
    const setActionOptions = (value) => setActionOptionsState(normalizeActionOptions(value));
    const setSimplifyColors = (value) => setSimplifyColorsState(normalizeSimplifyColors(value));
    const setUndoMode = (value) => setUndoModeState(UNDO_MODES.includes(value) ? value : DEFAULT_UNDO_MODE);
    const setEndOfRun = (value) => setEndOfRunState(END_OF_RUN_OPTIONS.includes(value) ? value : "stay");
    const setDisplayOptions = (value) => setDisplayOptionsState(normalizeDisplayOptions(value));
    const setSenseOptions = (value) => setSenseOptionsState(normalizeSenseOptions(value));
    const setPaperOptions = (value) => setPaperOptionsState(normalizePaperOptions(value));
    const setAutoWait = (value) => setAutoWaitState(value === true);
    const setAutoWaitDefault = (value) => setAutoWaitDefaultState(AUTO_WAIT_DEFAULTS.includes(value) ? value : 1);
    const setReadAloud = (value) => setReadAloudState(typeof value === "boolean" ? value : null);
    const setFunSounds = (value) => setFunSoundsState(value !== false);
    const setLittleAnimations = (value) => setLittleAnimationsState(value !== false);

    // Load settings from localStorage on mount
    useEffect(() => {
        try {
            const savedSettings = localStorage.getItem(storageKey);
            if (savedSettings || initialSettings) {
                // defaults <- initialSettings <- stored
                const parsed = { ...(initialSettings || {}), ...(savedSettings ? JSON.parse(savedSettings) : {}) };

                // Update states with saved values or use default
                setReadingLevel(parsed.readingLevel || "intermediate");
                setLanguage(parsed.language || "en");
                setTheme(parsed.theme || "retro");
                setUseDyslexiaFont(parsed.useDyslexiaFont || false);
                setVoice(parsed.voice || "robot1");
                setVolume(parsed.volume || 80);

                // Load custom colors if they exist
                if (parsed.customColors) {
                    setCustomColors(parsed.customColors);
                }

                // Ensure step count is within valid range
                const parsedStepCount = parsed.stepCount || MIN_STEPS;
                const validStepCount = Math.max(MIN_STEPS, Math.min(MAX_STEPS, parsedStepCount));
                setStepCount(validStepCount);
                setHighContrast(parsed.highContrast || false);
                setLargeText(parsed.largeText || false);
                setReduceMotion(parsed.reduceMotion || false);
                setReduceSound(parsed.reduceSound || false);

                // Load navigation preferences with default values if not found
                setRequireSequentialCompletion(parsed.requireSequentialCompletion !== undefined ? parsed.requireSequentialCompletion : true);
                setUseCommandLabels(parsed.useCommandLabels !== undefined ? parsed.useCommandLabels : true);

                // Load color scheme and border thickness
                setColorScheme(parsed.colorScheme || "default");
                setBorderThickness(parsed.borderThickness);

                // Settings-driven features (missing values fall back to defaults)
                setActionOptions(parsed.actionOptions);
                setSimplifyColors(parsed.simplifyColors);
                setUndoMode(parsed.undoMode);
                setEndOfRun(parsed.endOfRun);
                setDisplayOptions(parsed.displayOptions);
                setSenseOptions(parsed.senseOptions);
                setPaperOptions(parsed.paperOptions);
                setAutoWait(parsed.autoWait);
                setAutoWaitDefault(parsed.autoWaitDefault);
                setReadAloud(parsed.readAloud);
                setFunSounds(parsed.funSounds);
                setLittleAnimations(parsed.littleAnimations);
            }
        } catch (error) {
            console.error("Error loading settings from localStorage:", error);
        }
    }, []);

    // Save settings to localStorage when they change
    useEffect(() => {
        try {
            const settings = {
                readingLevel,
                language,
                theme,
                useDyslexiaFont,
                voice,
                volume,
                stepCount,
                highContrast,
                largeText,
                requireSequentialCompletion,
                useCommandLabels,
                reduceMotion,
                reduceSound,
                colorScheme,
                borderThickness,
                customColors,
                actionOptions,
                simplifyColors,
                undoMode,
                endOfRun,
                displayOptions,
                senseOptions,
                paperOptions,
                autoWait,
                autoWaitDefault,
                readAloud,
                funSounds,
                littleAnimations,
            };
            localStorage.setItem(storageKey, JSON.stringify(settings));
        } catch (error) {
            console.error("Error saving settings to localStorage:", error);
        }
    }, [
        readingLevel,
        language,
        theme,
        useDyslexiaFont,
        voice,
        volume,
        stepCount,
        highContrast,
        largeText,
        requireSequentialCompletion,
        useCommandLabels,
        reduceMotion,
        reduceSound,
        colorScheme,
        borderThickness,
        customColors,
        actionOptions,
        simplifyColors,
        undoMode,
        endOfRun,
        displayOptions,
        senseOptions,
        paperOptions,
        autoWait,
        autoWaitDefault,
        readAloud,
        funSounds,
        littleAnimations,
    ]);

    // Apply theme and accessibility settings to document
    useEffect(() => {
        // Set theme data attribute on body
        document.body.dataset.theme = themeOverride || theme;

        // Apply dyslexia font class
        if (useDyslexiaFont) {
            document.body.classList.add("dyslexia-font");
        } else {
            document.body.classList.remove("dyslexia-font");
        }

        // Apply high contrast class
        if (highContrast) {
            document.body.classList.add("high-contrast");
        } else {
            document.body.classList.remove("high-contrast");
        }

        // Apply large text class
        if (largeText) {
            document.body.classList.add("large-text");
        } else {
            document.body.classList.remove("large-text");
        }

        // Apply color scheme and border thickness
        document.body.dataset.colorScheme = colorScheme;
        document.body.dataset.borderThickness = borderThickness;

        // Apply accessibility classes
        document.body.dataset.reduceMotion = reduceMotion;
        document.body.dataset.reduceSound = reduceSound;
        document.body.dataset.littleAnimations = littleAnimations;
    }, [theme, themeOverride, useDyslexiaFont, highContrast, largeText, reduceMotion, reduceSound, colorScheme, borderThickness, littleAnimations]);

    // Add effect to notify when step count changes
    useEffect(() => {
        if (onStepCountChange) {
            onStepCountChange(stepCount);
        }
    }, [stepCount, onStepCountChange]);

    // Custom setter for step count with validation
    const updateStepCount = (newValue) => {
        // Enforce min/max boundaries
        const validValue = Math.max(MIN_STEPS, Math.min(MAX_STEPS, newValue));
        setStepCount(validValue);
    };

    // Helper to validate if a language is available
    const isLanguageSupported = (langCode) => {
        return Object.keys(AVAILABLE_LANGUAGES).includes(langCode);
    };

    // Helper to validate if a complexity level is available
    const isComplexityLevelSupported = (levelId) => {
        return Object.keys(COMPLEXITY_LEVELS).includes(levelId);
    };

    // Custom setter for language with validation
    const updateLanguage = (newLanguage) => {
        if (isLanguageSupported(newLanguage)) {
            setLanguage(newLanguage);
        } else {
            console.warn(`Language ${newLanguage} is not supported, using English instead`);
            setLanguage("en");
        }
    };

    // Custom setter for reading level with validation
    const updateReadingLevel = (newLevel) => {
        if (isComplexityLevelSupported(newLevel)) {
            setReadingLevel(newLevel);
        } else {
            console.warn(`Complexity level ${newLevel} is not supported, using intermediate instead`);
            setReadingLevel("intermediate");
        }
    };

    // Reset all settings to defaults
    // Step count is left alone: it sets how many program steps exist,
    // and lowering it would delete saved steps (slot data stays untouched).
    const resetSettings = () => {
        setReadingLevel(DEFAULT_READING_LEVEL);
        setLanguage("en");
        setTheme("retro");
        setUseDyslexiaFont(false);
        setVoice("robot1");
        setVolume(80);
        setHighContrast(false);
        setLargeText(false);
        setRequireSequentialCompletion(true);
        setUseCommandLabels(true);
        setReduceMotion(false);
        setReduceSound(false);
        setColorScheme("default");
        setBorderThickness(DEFAULT_BORDER_THICKNESS);
        setActionOptions(DEFAULT_ACTION_OPTIONS);
        setSimplifyColors(DEFAULT_SIMPLIFY_COLORS);
        setUndoMode(DEFAULT_UNDO_MODE);
        setEndOfRun("stay");
        setDisplayOptions(applyReadingPreset(DEFAULT_DISPLAY_OPTIONS, DEFAULT_READING_LEVEL));
        setSenseOptions(DEFAULT_SENSE_OPTIONS);
        setPaperOptions(DEFAULT_PAPER_OPTIONS);
        setAutoWait(false);
        setAutoWaitDefault(1);
        setReadAloud(null);
        setFunSounds(true);
        setLittleAnimations(true);
        setCustomColors(DEFAULT_CUSTOM_COLORS);
    };

    // Context value with all settings and setters
    const contextValue = {
        // Reading level
        readingLevel,
        setReadingLevel: updateReadingLevel,
        isComplexityLevelSupported,

        // Language
        language,
        setLanguage: updateLanguage,
        isLanguageSupported,

        // Theme
        theme,
        setTheme,
        useDyslexiaFont,
        setUseDyslexiaFont,

        // Voice
        voice,
        setVoice,
        volume,
        setVolume,

        // Steps
        stepCount,
        setStepCount: updateStepCount,
        MIN_STEPS,
        MAX_STEPS,

        // Accessibility
        highContrast,
        setHighContrast,
        largeText,
        setLargeText,
        useDyslexiaFont,
        setUseDyslexiaFont,
        reduceMotion,
        setReduceMotion,
        reduceSound,
        setReduceSound,

        // Navigation preferences
        requireSequentialCompletion,
        setRequireSequentialCompletion,
        useCommandLabels,
        setUseCommandLabels,

        // Color scheme
        colorScheme,
        setColorScheme,
        borderThickness,
        setBorderThickness,
        customColors,
        setCustomColors,

        // Settings-driven features
        actionOptions,
        setActionOptions,
        simplifyColors,
        setSimplifyColors,
        undoMode,
        setUndoMode,
        endOfRun,
        setEndOfRun,
        displayOptions,
        setDisplayOptions,
        senseOptions,
        setSenseOptions,
        paperOptions,
        setPaperOptions,
        autoWait,
        setAutoWait,
        autoWaitDefault,
        setAutoWaitDefault,
        readAloud,
        setReadAloud,
        // What read-aloud does now (automatic = on at the Icon only level)
        readAloudOn: readAloud === null ? readingLevel === "icon_only" : readAloud,
        funSounds,
        setFunSounds,
        littleAnimations,
        setLittleAnimations,
        // True when short animations may play (Little animations on, Reduce motion off)
        animationsOn: littleAnimations && !reduceMotion,

        // Utility functions
        resetSettings,
    };

    return <CustomizationContext.Provider value={contextValue}>{children}</CustomizationContext.Provider>;
};

export default CustomizationContext;
