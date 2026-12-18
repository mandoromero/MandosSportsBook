import { useState } from "react";
import DiagonalCell from "../DiagonalCell/DiagonalCell";
import "../SuperBowlTable/SuperBowlTable.css";

// Create an empty diagonally divided header

const createHeader = () => ({
  upperLeft: "",
  lowerRight: "",
});

export default function SuperBowlTable() {

  // Main horizontal header

  const [mainColumnHeader, setMainColumnHeader] =
    useState("Main Column Header");

  // Main vertical header

  const [mainRowHeader, setMainRowHeader] =
    useState("Main Row Header");

  // Five individual column headers

  const [columnHeaders, setColumnHeaders] = useState(
    () => Array.from({ length: 5 }, createHeader)
  );

  // Five individual row headers

  const [rowHeaders, setRowHeaders] = useState(
    () => Array.from({ length: 5 }, createHeader)
  );

  // Twenty-five undivided data cells

  const [cells, setCells] = useState(() =>
    Array.from({ length: 5 }, () =>
      Array(5).fill("")
    )
  );

  // Update an individual column header

  const updateColumnHeader = (index, value) => {
    setColumnHeaders((prevHeaders) =>
      prevHeaders.map((header, i) =>
        i === index ? value : header
      )
    );
  };

  // Update an individual row header

  const updateRowHeader = (index, value) => {
    setRowHeaders((prevHeaders) =>
      prevHeaders.map((header, i) =>
        i === index ? value : header
      )
    );
  };

  // Update an individual data cell

  const updateCell = (
    rowIndex,
    columnIndex,
    value
  ) => {
    setCells((prevCells) =>
      prevCells.map((row, r) =>
        row.map((cell, c) =>
          r === rowIndex && c === columnIndex
            ? value
            : cell
        )
      )
    );
  };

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
                readOnly={!isAdmin}
                onChange={(e) =>
                  setMainColumnHeader(e.target.value)
                }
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
                  onChange={(value) =>
                    updateColumnHeader(index, value)
                  }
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
                      onChange={(e) =>
                        setMainRowHeader(e.target.value)
                      }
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
                  onChange={(value) =>
                    updateRowHeader(rowIndex, value)
                  }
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
                      readOnly={!isAdmin}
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