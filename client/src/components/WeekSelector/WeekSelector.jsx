import "./WeekSelector.css";

export default function WeekSelector({
  selectedWeek,
  setSelectedWeek,
}) {
  const weeks = Array.from(
    { length: 18 },
    (_, index) => index + 1
  );

  return (
    <div className="week-selector-container">

      <h3 className="week-selector-header">
        Results by Week
      </h3>

      <div className="week-selector">

        {weeks.map((week) => (
          <button
            key={week}
            type="button"
            className={`week-selector-btn ${
              Number(selectedWeek) === week
                ? "active-week"
                : ""
            }`}
            onClick={() => setSelectedWeek(week)}
            aria-pressed={Number(selectedWeek) === week}
          >
            Week {week}
          </button>
        ))}

      </div>

    </div>
  );
}