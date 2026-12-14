import "../DiagonalCell/DiagonalCell.css";

export default function DiagonalCell({
    value,
    onChange,
    type = "data",
}) {
    return (
        <div className="diagonal-cell diagonal--${type}">
            <input 
                type="text"
                className="diagonal-value upper-left"
                aria-label="Upper left value"
                value={value.upperleft}
                onChange={(e) => {
                    onChange({
                        ...value,
                        upperLeft: e.target.value
                    })
                }}
            />
            
            <svg 
                className="diagonal-line"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <line
                    x1="100"
                    y1="0"
                    x2="0"
                    y2="100"
                    vectorEffect="non-scaling-stroke"
                />
            </svg>

            <input 
                type="text"
                className="diagonal-value lower-right"
                aria-label="Lower right value"
                value={value.lowerRight}
                onChange={(e) => {
                    onChange({
                        ...value,
                        lowerRight: e.target.value,
                    })
                }}
            />
        </div>
    )
}