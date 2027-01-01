import { useState } from "react";
import "./AdminControls.css";

export default function AdminControls({
    isAdmin = false,
    canEdit = false,
    saving = false,
    headersLocked = false,
    onSave,
    onGenerateNFC,
    onGenerateAFC,
    onClear,
}) {

    // Clear table confirmation state

    const [showClearConfirmation, setShowClearConfirmation] =
        useState(false);

    // Open clear confirmation popup

    const handleClearTable = () => {

        if (!canEdit) return;

        setShowClearConfirmation(true);

    };

    // Confirm clearing the table

    const confirmClearTable = () => {

        if (!canEdit) return;

        onClear();

        setShowClearConfirmation(false);

    };

    // Cancel clearing the table

    const cancelClearTable = () => {

        setShowClearConfirmation(false);

    };

    // Disable controls while confirmation is open

    const controlsDisabled =
        !canEdit || showClearConfirmation;

    // Prevent regular members from viewing admin controls

    if (!isAdmin) return null;

    return (

        <div className="admin-controlers">

            {/* Save Table */}

            <div className="save-table">

                <h3>Save Table</h3>

                <button
                    type="button"
                    id="save-btn"
                    className="admin-btn"
                    onClick={onSave}
                    disabled={controlsDisabled}
                >

                    {saving ? "Saving..." : "Save"}

                </button>

            </div>

            {/* Randomly Insert Numbers */}

            <div className="randomly-insert">

                <h3>Randomly Insert Numbers into Headers</h3>

                <div className="random-numbers-buttons">

                    {/* NFC Random Numbers */}

                    <div className="random-nfc-numbers">

                        <h4>NFC Random Numbers</h4>

                        <button
                            type="button"
                            id="nfc-btn"
                            className="admin-btn"
                            onClick={onGenerateNFC}
                            disabled={
                                controlsDisabled || headersLocked
                            }
                        >

                            NFC

                        </button>

                    </div>

                    {/* AFC Random Numbers */}

                    <div className="random-afc-numbers">

                        <h4>AFC Random Numbers</h4>

                        <button
                            type="button"
                            id="afc-btn"
                            className="admin-btn"
                            onClick={onGenerateAFC}
                            disabled={
                                controlsDisabled || headersLocked
                            }
                        >

                            AFC

                        </button>

                    </div>

                </div>

            </div>

            {/* Clear Table */}

            <div className="clear-table">

                <h4>Clear Table</h4>

                <button
                    type="button"
                    id="clear-btn"
                    className="admin-btn"
                    onClick={handleClearTable}
                    disabled={controlsDisabled}
                >

                    Clear

                </button>

            </div>

            {/* Clear Table Confirmation Popup */}

            {showClearConfirmation && (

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

                            {/* Confirm Clear */}

                            <button
                                type="button"
                                className="super-bowl-confirm-yes"
                                onClick={confirmClearTable}
                                disabled={!canEdit}
                            >

                                Yes

                            </button>

                            {/* Cancel Clear */}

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