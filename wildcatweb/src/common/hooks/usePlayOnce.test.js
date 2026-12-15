import React from "react";
import { render, act } from "@testing-library/react";
import usePlayOnce from "./usePlayOnce";
import { useCustomization } from "../../context/CustomizationContext";

jest.mock("../../context/CustomizationContext", () => ({ useCustomization: jest.fn() }));

const setReducedMotion = (reduce) => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: reduce });
};

const renderHook = () => {
    const result = {};
    const Probe = () => {
        const [key, play] = usePlayOnce();
        result.key = key;
        result.play = play;
        return null;
    };
    render(<Probe />);
    return result;
};

beforeEach(() => setReducedMotion(false));

test("each play bumps the key when animations are on", () => {
    useCustomization.mockReturnValue({ animationsOn: true });
    const hook = renderHook();
    expect(hook.key).toBe(0);
    let played;
    act(() => {
        played = hook.play();
    });
    expect(played).toBe(true);
    expect(hook.key).toBe(1);
    act(() => {
        hook.play();
    });
    expect(hook.key).toBe(2);
});

test("does nothing when Little animations is off or Reduce motion is on", () => {
    useCustomization.mockReturnValue({ animationsOn: false });
    const hook = renderHook();
    let played;
    act(() => {
        played = hook.play();
    });
    expect(played).toBe(false);
    expect(hook.key).toBe(0);
});

test("does nothing when the device asks for reduced motion", () => {
    setReducedMotion(true);
    useCustomization.mockReturnValue({ animationsOn: true });
    const hook = renderHook();
    act(() => {
        hook.play();
    });
    expect(hook.key).toBe(0);
});
