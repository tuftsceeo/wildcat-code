/**
 * @file PaperApp.jsx
 * @description Paper mode (Orbit planning board): a parallel beta of
 * wildcatweb, opened with ?paper in the URL. Shares the robot backend
 * (BLE, code generator, simulator) and settings storage with wildcatweb.
 */

import React, { useEffect, useState } from "react";
import { emptySteps } from "./model";
import Board from "./board/Board";

/**
 * @param {Object} props
 * @param {Array} [props.steps] - Controlled steps; local state is used when omitted
 * @param {Function} [props.onChange] - Called with new steps
 * @param {string} [props.level] - Controlled level; local state ("paper") when omitted
 * @param {Object} [props.boardProps] - Extra props passed to Board
 */
const PaperApp = ({ steps: stepsProp, onChange, level: levelProp, boardProps = {} }) => {
    const [localSteps, setLocalSteps] = useState(emptySteps);
    const [localLevel] = useState("paper");
    const steps = stepsProp || localSteps;
    const level = levelProp || localLevel;

    // Exposed for later tracks (drag) via boardProps / onChange
    const setSteps = (next) => {
        if (!stepsProp) setLocalSteps(next);
        if (onChange) onChange(next);
    };

    useEffect(() => {
        const previous = document.body.dataset.theme;
        document.body.dataset.theme = "paper";
        return () => {
            if (previous === undefined) delete document.body.dataset.theme;
            else document.body.dataset.theme = previous;
        };
    }, []);

    return (
        <div data-testid="paper-app">
            <Board
                steps={steps}
                level={level} onStepsChange={setSteps}
                onTapStep={(i) => console.log(`paper: tap step ${i}`)}
                {...boardProps} />
        </div>
    );
};

export default PaperApp;
