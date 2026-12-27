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

    const season = 2026;

    const { store } = useGlobalReducer();

    const user = store.user;
    const token = store.token;
    const isAdmin = user?.isAdmin === true;

    console.log("SUPER BOWL AUTH CHECK:", {
    hasUser: Boolean(user),
    hasToken: Boolean(token),
    isAdmin: isAdmin,
    isAuthenticated: store.isAuthenticated,
    hasStoredToken: Boolean(localStorage.getItem("token")),
});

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

    // Clear confirmation

    const [showClearConfirmation, setShowClearConfirmation] =
        useState(false);

    // Administrator editing permissions

    const canEdit =
        isAdmin &&
        loaded &&
        !loading &&
        !saving &&
        !showClearConfirmation;

    // Retrieve the saved Super Bowl table

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setLoaded(false);
        setError("");
        setShowClearConfirmation(false);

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

                // Populate the diagonal headers

                setColumnHeaders(table.column_headers);
                setRowHeaders(table.row_headers);

                // Populate the 25 data cells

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

    // Generate random AFC column numbers

    const handleGenerateAFC = () => {

        if (!canEdit) return;

        setColumnHeaders(generateRandomHeaders());

    };

    // Generate random NFC row numbers

    const handleGenerateNFC = () => {

        if (!canEdit) return;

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

    // Open clear confirmation pop-up

    const handleClearTable = () => {

        if (!canEdit) return;

        setShowClearConfirmation(true);

    };

    // Confirm clearing the entire table

    const confirmClearTable = () => {

        if (
            !isAdmin ||
            !loaded ||
            loading ||
            saving ||
            !showClearConfirmation
        ) return;

        setColumnHeaders(createEmptyHeaders());
        setRowHeaders(createEmptyHeaders());
        setCells(createEmptyCells());

        setShowClearConfirmation(false);

    };

    // Cancel clearing the table

    const cancelClearTable = () => {

        setShowClearConfirmation(false);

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

            window.alert(
                "Super Bowl table saved successfully."
            );

        } catch (err) {

            console.error(
                "SUPER BOWL SAVE ERROR:",
                err.response?.status
            );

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
                    onSave={handleSaveTable}
                    onGenerateNFC={handleGenerateNFC}
                    onGenerateAFC={handleGenerateAFC}
                    onClear={handleClearTable}
                />

            )}

            {/* Clear Table Confirmation */}

            {isAdmin && showClearConfirmation && (

                <div className="super-bowl-modal-overlay">

                    <div
                        className="super-bowl-confirmation-modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="clear-table-title"
                        aria-describedby="clear-table-message"
                    >

                        <h3 id="clear-table-title">
                            Clear Super Bowl Table
                        </h3>

                        <p id="clear-table-message">
                            You are about to erase the entire
                            Super Bowl table. Are you sure you
                            want to continue?
                        </p>

                        <div className="super-bowl-confirmation-buttons">

                            <button
                                type="button"
                                className="super-bowl-confirm-yes"
                                onClick={confirmClearTable}
                            >
                                Yes
                            </button>

                            <button
                                type="button"
                                className="super-bowl-confirm-no"
                                onClick={cancelClearTable}
                                autoFocus
                            >
                                No
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}