import "./DiagonalCell.css";

import "./DiagonalCell.css";

export default function DiagonalCell({
    value,
    type = "column",
    label = "Header",
}) {

    return (

        <div className={`diagonal-cell diagonal-${type}`}>

            <span
                className="diagonal-value upper-left"
                aria-label={`${label} upper-left value`}
            >
                {value?.upperLeft ?? ""}
            </span>

            <svg
                className="diagonal-line"
                width="100%"
                height="100%"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
            >

                <line
                    x1="100%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                    stroke="white"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                />

            </svg>

            <span
                className="diagonal-value lower-right"
                aria-label={`${label} lower-right value`}
            >
                {value?.lowerRight ?? ""}
            </span>

        </div>

    );
}