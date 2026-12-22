import { useState, useEffect } from "react";
import axios from "axios";
import DiagonalCell from "../DiagonalCell/DiagonalCell";
import "../SuperBowlTable/SuperBowlTable.css";

// Create an empty diagonally divided header

const createHeader = () => ({
  upperLeft: "",
  lowerRight: "",
});

export default function SuperBowlTable({
  season = 2026,
  token,
  isAdmin = false,
}) {

  // API URL

  const apiUrl =
    `http://localhost:5001/api/superbowl/${season}`;

  // Main horizontal header

  const [mainColumnHeader, setMainColumnHeader] =
    useState("AFC Champion");

  // Main vertical header

  const [mainRowHeader, setMainRowHeader] =
    useState("NFC Champion");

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

  // API status

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Determine whether editing is allowed

  const canEdit =
    isAdmin && loaded && !loading && !saving;

  // Retrieve saved Super Bowl table

  useEffect(() => {

    const controller = new AbortController();

    setLoaded(false);
    setError("");
    setLoading(true);

    if (!token) {
      setError("Please log in to view the Super Bowl table.");
      setLoading(false);
      return;
    }

    const fetchTable = async () => {

      try {

        const response = await axios.get(apiUrl, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        const table = response.data.table;

        // Populate the main team headers

        setMainColumnHeader(
          table.afc_team || "AFC Champion"
        );

        setMainRowHeader(
          table.nfc_team || "NFC Champion"
        );

        // Populate the individual headers

        setColumnHeaders(table.column_headers);
        setRowHeaders(table.row_headers);

        // Populate all 25 data cells

        setCells(table.cells);

        setLoaded(true);

      } catch (err) {

        if (controller.signal.aborted) return;

        console.error(
          "SUPER BOWL GET ERROR:",
          err.response?.status
        );

        const message =
          err.response?.data?.message ||
          "Unable to retrieve the Super Bowl table.";

        setError(message);

        window.alert(message);

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }
  
      }

    };

    fetchTable();

    return () => controller.abort();

  }, [apiUrl, token]);

  // Update an individual column header

  const updateColumnHeader = (index, value) => {

    if (!canEdit) return;

    setColumnHeaders((prevHeaders) =>
      prevHeaders.map((header, i) =>
        i === index ? value : header
      )
    );

  };

  // Update an individual row header

  const updateRowHeader = (index, value) => {

    if (!canEdit) return;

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

    if (!canEdit) return;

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

  // Save the Super Bowl table to PostgreSQL

  // Save the Super Bowl table to PostgreSQL

  const handleSaveTable = async () => {

    if (!canEdit || !token) return;

    setSaving(true);
    setError("");

    try {

      const response = await axios.put(
        apiUrl,
        {
          columnHeaders,
          rowHeaders,
          cells,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const table = response.data.table;

      // Synchronize state with saved database values

      setColumnHeaders(table.column_headers);
      setRowHeaders(table.row_headers);
      setCells(table.cells);

      // Display success alert

      window.alert("Super Bowl table saved successfully.");

    } catch (err) {

      console.error(
        "SUPER BOWL SAVE ERROR:",
        err.response?.status
      );

      // Display error alert

      window.alert(
        err.response?.data?.message ||
        "Unable to save the Super Bowl table."
      );

    } finally {

      setSaving(false);

    }

  };

  // Loading message

  if (loading) {
    return (
      <div className="super-bowl-table-container">
        <p>Loading Super Bowl table...</p>
      </div>
    );
  }

  // Prevent displaying an empty table if loading failed

  if (!loaded) {
    return (
      <div className="super-bowl-table-container">
        <p className="super-bowl-error" role="alert">
          {error}
        </p>
      </div>
    );
  }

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
                  isAdmin={canEdit}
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
                  isAdmin={canEdit}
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
      
      {/* Administrator controls */}

      {isAdmin && (
        <div className="super-bowl-admin-controls">

          <button
            type="button"
            className="super-bowl-save-button"
            onClick={handleSaveTable}
            disabled={!canEdit}
          >
            {saving ? "Saving..." : "Save Table"}
          </button>

        </div>
      )}
    </div>
  );
}