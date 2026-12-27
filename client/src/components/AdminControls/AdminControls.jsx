import "./AdminControls.css";

export default function AdminControls({
    isAdmin = false,
    canEdit = false,
    saving = false,
    onSave,
    onGenerateNFC,
    onGenerateAFC,
    onClear,
}) {

    // Hide administrator controls from regular members

    if (!isAdmin) return null;

    return (
        <div className="admin-controlers">

            {/* Save Table */}

            <div className="save-table">
                <p>Save Table</p>

                <button
                    type="button"
                    className="save-btn"
                    onClick={onSave}
                    disabled={!canEdit}
                >
                    {saving ? "Saving..." : "Save"}
                </button>
            </div>

            {/* Randomly Insert Numbers */}

            <div className="randomly-insert">

                <p>Randomly Insert Numbers into Headers</p>

                <div className="random-numbers-buttons">

                    {/* NFC Random Numbers */}

                    <div className="random-nfc-numbers">
                        <p>NFC Random Numbers</p>

                        <button
                            type="button"
                            className="nfc-btn"
                            onClick={onGenerateNFC}
                            disabled={!canEdit}
                        >
                            NFC
                        </button>
                    </div>

                    {/* AFC Random Numbers */}

                    <div className="random-afc-numbers">
                        <p>AFC Random Numbers</p>

                        <button
                            type="button"
                            className="afc-btn"
                            onClick={onGenerateAFC}
                            disabled={!canEdit}
                        >
                            AFC
                        </button>
                    </div>

                </div>

            </div>

            {/* Clear Table */}

            <div className="clear-table">
                <p>Clear Table</p>

                <button
                    type="button"
                    className="clear-btn"
                    onClick={onClear}
                    disabled={!canEdit}
                >
                    Clear
                </button>
            </div>

        </div>
    );
}