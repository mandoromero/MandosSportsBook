import DiagonalCell from "../DiagonalCell/DiagonalCell";
import "../SuperBowlTable/SuperBowlTable.css";

export default function SuperBowlTable({
    mainColumnHeader,
    mainRowHeader,
    columnHeaders,
    rowHeaders,
    cells,
    canEdit = false,
    updateCell,
}) {

    return (
        <div className="super-bowl-table-container">

            <table className="super-bowl-table">

                {/* Define column widths */}

                <colgroup>

                    <col className="main-row-column" />
                    <col className="row-header-column" />

                    {columnHeaders.map((_, index) => (
                        <col
                            key={index}
                            className="data-column"
                        />
                    ))}

                </colgroup>

                <thead>

                    {/* Main horizontal header */}

                    <tr>

                        <td
                            colSpan={2}
                            className="empty-cell"
                        />

                        <th
                            colSpan={5}
                            scope="colgroup"
                            className="main-column-header"
                        >

                            <input
                                type="text"
                                aria-label="Main column header"
                                value={mainColumnHeader}
                                readOnly
                            />

                        </th>

                    </tr>

                    {/* Individual diagonal column headers */}

                    <tr>

                        <td
                            colSpan={2}
                            className="empty-cell"
                        />

                        {columnHeaders.map((header, index) => (

                            <th
                                key={index}
                                scope="col"
                                className="column-header"
                            >

                                <DiagonalCell
                                    type="column"
                                    label={`Column ${index + 1}`}
                                    value={header}
                                />

                            </th>

                        ))}

                    </tr>

                </thead>

                <tbody>

                    {rowHeaders.map((header, rowIndex) => (

                        <tr key={rowIndex}>

                            {/* Main vertical header */}

                            {rowIndex === 0 && (

                                <th
                                    rowSpan={5}
                                    scope="rowgroup"
                                    className="main-row-header"
                                >

                                    <div className="vertical-header-content">

                                        <input
                                            type="text"
                                            aria-label="Main row header"
                                            value={mainRowHeader}
                                            readOnly
                                        />

                                    </div>

                                </th>

                            )}

                            {/* Individual diagonal row header */}

                            <th
                                scope="row"
                                className="row-header"
                            >

                                <DiagonalCell
                                    type="row"
                                    label={`Row ${rowIndex + 1}`}
                                    value={header}
                                />

                            </th>

                            {/* Five undivided data cells per row */}

                            {cells[rowIndex].map(
                                (cell, columnIndex) => (

                                    <td
                                        key={columnIndex}
                                        className="data-cell"
                                    >

                                        <input
                                            type="text"
                                            aria-label={`Row ${rowIndex + 1}, Column ${columnIndex + 1}`}
                                            value={cell}
                                            readOnly={!canEdit}
                                            onChange={(e) =>
                                                updateCell(
                                                    rowIndex,
                                                    columnIndex,
                                                    e.target.value
                                                )
                                            }
                                        />

                                    </td>

                                )
                            )}

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}