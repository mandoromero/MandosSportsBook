import { useState, useEffect } from "react";
import axios from "axios";
import { useGlobalReducer } from "../../hooks/useGlobalReducer.jsx";
import AdminControls from "../../components/AdminControls/AdminControls.jsx";
import SuperBowlTable from "../../components/SuperBowlTable/SuperBowlTable.jsx";
import "../SuperBowlPool/SuperBowlPool.css";

// Create five empty diagonal headers

const createEmptyHeaders = () =>
    Array.from({ length: 5 }, () => ({
        upperLeft: "",
        lowerRight: "",
    }));

// Create 25 empty data cells

const createEmptyCells = () =>
    Array.from({ length: 5 }, () =>
        Array(5).fill("")
    );

// Check whether header numbers have been saved

const hasSavedHeaders = (columnHeaders, rowHeaders) =>
    [...columnHeaders, ...rowHeaders].some(
        (header) =>
            header.upperLeft !== "" ||
            header.lowerRight !== ""
    );

// Randomly generate numbers 0-9 without duplicates

const generateRandomHeaders = () => {

    const numbers = Array.from(
        { length: 10 },
        (_, index) => index
    );

    // Fisher-Yates shuffle

    for (let i = numbers.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [numbers[i], numbers[j]] = [
            numbers[j],
            numbers[i],
        ];

    }

    // Divide the ten numbers into five pairs

    return Array.from({ length: 5 }, (_, index) => ({
        upperLeft: String(numbers[index * 2]),
        lowerRight: String(numbers[index * 2 + 1]),
    }));

};

export default function SuperBowlPool() {

    // Super Bowl season

    const season = 2026;

    // Global authentication state

    const { store } = useGlobalReducer();

    const user = store.user;

    const token =
        store.token || localStorage.getItem("token");

    const isAdmin = user?.isAdmin === true;

    // API URL

    const apiUrl =
        `http://localhost:5001/api/superbowl/${season}`;

    // Main horizontal header

    const [mainColumnHeader, setMainColumnHeader] =
        useState("AFC Champion");

    // Main vertical header

    const [mainRowHeader, setMainRowHeader] =
        useState("NFC Champion");

    // Five diagonal column headers

    const [columnHeaders, setColumnHeaders] =
        useState(createEmptyHeaders);

    // Five diagonal row headers

    const [rowHeaders, setRowHeaders] =
        useState(createEmptyHeaders);

    // Twenty-five data cells

    const [cells, setCells] =
        useState(createEmptyCells);

    // API status

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [loaded, setLoaded] = useState(false);

    const [error, setError] = useState("");

    // Lock NFC and AFC random number buttons

    const [headersLocked, setHeadersLocked] =
        useState(false);

    // Administrator editing permissions

    const canEdit =
        isAdmin &&
        loaded &&
        !loading &&
        !saving;

    // Retrieve the saved Super Bowl table

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setLoaded(false);
        setError("");
        setHeadersLocked(false);

        // Verify authentication token

        if (!token) {

            setError(
                "Please log in to view the Super Bowl table."
            );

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

                if (controller.signal.aborted) return;

                const table = response.data.table;

                // Populate the main team headers

                setMainColumnHeader(
                    table.afc_team || "AFC Champion"
                );

                setMainRowHeader(
                    table.nfc_team || "NFC Champion"
                );

                // Populate the diagonal headers

                setColumnHeaders(table.column_headers);

                setRowHeaders(table.row_headers);

                // Populate the 25 data cells

                setCells(table.cells);

                // Lock random number buttons if saved
                // header numbers already exist

                setHeadersLocked(
                    hasSavedHeaders(
                        table.column_headers,
                        table.row_headers
                    )
                );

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

    // Generate random AFC column numbers

    const handleGenerateAFC = () => {

        if (!canEdit || headersLocked) return;

        setColumnHeaders(generateRandomHeaders());

    };

    // Generate random NFC row numbers

    const handleGenerateNFC = () => {

        if (!canEdit || headersLocked) return;

        setRowHeaders(generateRandomHeaders());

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

    // Clear the entire Super Bowl table
    // Called after confirmation in AdminControls.jsx

    const handleClearTable = () => {

        if (!canEdit) return;

        // Clear all five diagonal column headers

        setColumnHeaders(createEmptyHeaders());

        // Clear all five diagonal row headers

        setRowHeaders(createEmptyHeaders());

        // Clear all 25 data cells

        setCells(createEmptyCells());

        // Unlock NFC and AFC random number buttons

        setHeadersLocked(false);

    };

    // Save the Super Bowl table to PostgreSQL

    const handleSaveTable = async () => {

        if (!canEdit || !token) return;

        setSaving(true);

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

            // Lock NFC and AFC random number buttons
            // after successfully saving header numbers

            setHeadersLocked(
                hasSavedHeaders(
                    table.column_headers,
                    table.row_headers
                )
            );

            // Display success alert

            window.alert(
                "Super Bowl table saved successfully."
            );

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

            <div className="super-bowl-pool-container">

                <h2>{season} Super Bowl</h2>

                <p>Loading Super Bowl table...</p>

            </div>

        );

    }

    // Prevent rendering if loading failed

    if (!loaded) {

        return (

            <div className="super-bowl-pool-container">

                <h2>{season} Super Bowl</h2>

                <p className="super-bowl-error" role="alert">
                    {error}
                </p>

            </div>

        );

    }

    return (

        <div className="super-bowl-pool-container">

            <h2>{season} Super Bowl</h2>

            <div className="super-bowl-pool-body">
                {/* Super Bowl Table */}

                <SuperBowlTable
                    mainColumnHeader={mainColumnHeader}
                    mainRowHeader={mainRowHeader}
                    columnHeaders={columnHeaders}
                    rowHeaders={rowHeaders}
                    cells={cells}
                    canEdit={canEdit}
                    updateCell={updateCell}
                />

                {/* Administrator Controls */}

                {isAdmin && (
                    <AdminControls
                        isAdmin={isAdmin}
                        canEdit={canEdit}
                        saving={saving}
                        headersLocked={headersLocked}
                        onSave={handleSaveTable}
                        onGenerateNFC={handleGenerateNFC}
                        onGenerateAFC={handleGenerateAFC}
                        onClear={handleClearTable}
                    />

                )}
            </div>
        </div>

    );

}