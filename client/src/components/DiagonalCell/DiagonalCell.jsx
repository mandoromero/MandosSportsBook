import "./DiagonalCell.css";

export default function DiagonalCell({
  value,
  onChange,
  type = "column",
  label = "Header",
  isAdmin = false,
}) {

  // Update upper-left value

  const updateUpperLeft = (newValue) => {
    if (!isAdmin) return;

    onChange({
      ...value,
      upperLeft: newValue,
    });
  };

  // Update lower-right value

  const updateLowerRight = (newValue) => {
    if (!isAdmin) return;

    onChange({
      ...value,
      lowerRight: newValue,
    });
  };

  return (
    <div className={`diagonal-cell diagonal-${type}`}>

      {/* Upper-left value */}

      <input
        type="text"
        className="diagonal-value upper-left"
        aria-label={`${label} upper-left value`}
        value={value.upperLeft}
        readOnly={!isAdmin}
        onChange={(e) =>
          updateUpperLeft(e.target.value)
        }
      />

      {/* Corner-to-corner diagonal line */}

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

      {/* Lower-right value */}

      <input
        type="text"
        className="diagonal-value lower-right"
        aria-label={`${label} lower-right value`}
        value={value.lowerRight}
        readOnly={!isAdmin}
        onChange={(e) =>
          updateLowerRight(e.target.value)
        }
      />

    </div>
  );
}