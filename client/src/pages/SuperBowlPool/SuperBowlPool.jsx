import { useState } from "react";
import DiagonalCell from "../DiagonalCell/DiagonalCell";
import "./FiveByFiveTable.css";

const createCell = () => ({
  upperLeft: "",
  lowerRight: "",
});

export default function FiveByFiveTable() {
  const [mainColumnHeader, setMainColumnHeader] =
    useState("Main Column Header");

  const [mainRowHeader, setMainRowHeader] =
    useState("Main Row Header");

  const [columnHeaders, setColumnHeaders] = useState(
    () => Array.from({ length: 5 }, createCell)
  );

  const [rowHeaders, setRowHeaders] = useState(
    () => Array.from({ length: 5 }, createCell)
  );

  const [cells, setCells] = useState(() =>
    Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, createCell)
    )
  );

  // Update an individual column header

  const updateColumnHeader = (index, value) => {
    setColumnHeaders((prev) =>
      prev.map((header, i) =>
        i === index ? value : header
      )
    );
  };

  // Update an individual row header

  const updateRowHeader = (index, value) => {
    setRowHeaders((prev) =>
      prev.map((header, i) =>
        i === index ? value : header
      )
    );
  };

  // Update an individual data cell

  const updateCell = (rowIndex, columnIndex, value) => {
    setCells((prev) =>
      prev.map((row, r) =>
        row.map((cell, c) =>
          r === rowIndex && c === columnIndex
            ? value
            : cell
        )
      )
    );
  };

  return (
    <div className="five-table-container">
      <table className="five-table">

        <thead>
          <tr>
            <td colSpan={2} className="empty-cell" />

            <th colSpan={5} className="main-column-header">
              <input
                type="text"
                aria-label="Main column header"
                value={mainColumnHeader}
                onChange={(e) =>
                  setMainColumnHeader(e.target.value)
                }
              />
            </th>
          </tr>

          <tr>
            <td colSpan={2} className="empty-cell" />

            {columnHeaders.map((header, index) => (
              <th key={index} scope="col">
                <DiagonalCell
                  type="column"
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

              {rowIndex === 0 && (
                <th rowSpan={5} className="main-row-header">
                  <input
                    type="text"
                    aria-label="Main row header"
                    value={mainRowHeader}
                    onChange={(e) =>
                      setMainRowHeader(e.target.value)
                    }
                  />
                </th>
              )}

              <th scope="row">
                <DiagonalCell
                  type="row"
                  value={header}
                  onChange={(value) =>
                    updateRowHeader(rowIndex, value)
                  }
                />
              </th>

              {cells[rowIndex].map((cell, columnIndex) => (
                <td key={columnIndex}>
                  <DiagonalCell
                    type="data"
                    value={cell}
                    onChange={(value) =>
                      updateCell(
                        rowIndex,
                        columnIndex,
                        value
                      )
                    }
                  />
                </td>
              ))}

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}