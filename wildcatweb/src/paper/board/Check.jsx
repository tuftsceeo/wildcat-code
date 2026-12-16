/**
 * @file Check.jsx
 * @description Check mark beside a finished step (handoff 5.6): 22 x 22 at x = 2.
 */

import React from "react";
import { CHECK } from "../artwork/assets";
import { checkRect } from "./layout";
import styles from "./Check.module.css";

const Check = ({ index }) => {
    const r = checkRect(index);
    return (
        <div
            className={styles.check}
            style={{ left: r.x, top: r.y, width: r.w, height: r.h }}
            data-check-index={index}
            role="img"
            aria-label={`Step ${index + 1} done`}
            dangerouslySetInnerHTML={{ __html: CHECK.svg }}
        />
    );
};

export default Check;
