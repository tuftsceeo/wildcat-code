/* eslint-disable testing-library/no-node-access, testing-library/no-container */
import React from "react";
import { render } from "@testing-library/react";
import StepSlot from "./StepSlot";

const step = { kind: "color", color: "red" };
const valueCard = (c) => c.querySelector('[data-part="value"]');

test("6b: a colour dropped on an empty slot with icons on settles while the sensor rises", () => {
    const { container } = render(<StepSlot index={0} step={step} level="paper" pressed={1} sensorArrived opts={{ componentIcons: true }} />);
    expect(valueCard(container).className).toContain("settle");
    expect(container.querySelector(".rise")).not.toBeNull();
});

test("6c: switching icons plays the arrival in place, and the fade back", () => {
    const { container, rerender } = render(<StepSlot index={0} step={step} level="paper" opts={{ componentIcons: false }} />);
    expect(valueCard(container).className).not.toContain("slide");
    rerender(<StepSlot index={0} step={step} level="paper" opts={{ componentIcons: true }} />);
    expect(valueCard(container).className).toContain("slideIn");
    expect(container.querySelectorAll(".riseIn").length).toBe(2);
    rerender(<StepSlot index={0} step={step} level="paper" opts={{ componentIcons: false }} />);
    expect(valueCard(container).className).toContain("slideOut");
    expect(container.querySelector(".fadeOut")).not.toBeNull();
});

test("6c: in Still, switching icons plays no animation", () => {
    const { container, rerender } = render(<div className="motion-still"><StepSlot index={0} step={step} level="paper" opts={{ componentIcons: false }} /></div>);
    rerender(<div className="motion-still"><StepSlot index={0} step={step} level="paper" opts={{ componentIcons: true }} /></div>);
    expect(valueCard(container).className).not.toContain("slideIn");
    expect(container.querySelector(".riseIn")).toBeNull();
});

test("6b: no rise/settle without sensorArrived (e.g. a colour replaced on a filled slot)", () => {
    const { container } = render(<StepSlot index={0} step={step} level="paper" pressed={1} opts={{ componentIcons: true }} />);
    expect(valueCard(container).className).not.toContain("settle");
    expect(container.querySelector(".rise")).toBeNull();
});
