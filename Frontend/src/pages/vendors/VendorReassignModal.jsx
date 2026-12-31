import { useEffect, useState } from "react";
import { getVendorLinkedRecords, reassignVendorRecords, getVendors } from "../../api/vendorApi";

export default function VendorReassignModal({ show, vendor, onClose, onReassigned }) {
  const [contracts, setContracts] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [selectedContracts, setSelectedContracts] = useState([]);
  const [selectedLicenses, setSelectedLicenses] = useState([]);

  const [allVendors, setAllVendors] = useState([]);
  const [newVendorId, setNewVendorId] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (show && vendor) {
      load_data();
    }
  }, [show, vendor]);

  async function load_data() {
    setLoading(true);
    setError("");
    setSelectedContracts([]);
    setSelectedLicenses([]);
    setNewVendorId("");

    const [linkedResult, vendorsResult] = await Promise.all([
      getVendorLinkedRecords(vendor.id),
      getVendors({ page: 1, limit: 1000 }),
    ]);

    setLoading(false);

    if (linkedResult.error) {
      setError(linkedResult.error);
      return;
    }

    setContracts(linkedResult.data.contracts);
    setLicenses(linkedResult.data.licenses);

    if (vendorsResult.data) {
      setAllVendors(vendorsResult.data.filter((v) => v.id !== vendor.id));
    }
  }

  function toggle_contract(id) {
    setSelectedContracts((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  function toggle_license(id) {
    setSelectedLicenses((prev) =>
      prev.includes(id) ? prev.filter((l) => l !== id) : [...prev, id]
    );
  }

  async function handle_reassign() {
    setError("");

    if (!newVendorId) {
      setError("Please select a new vendor");
      return;
    }

    if (selectedContracts.length === 0 && selectedLicenses.length === 0) {
      setError("Please select at least one contract or license");
      return;
    }

    setSaving(true);
    const result = await reassignVendorRecords(vendor.id, {
      newVendorId: Number(newVendorId),
      contractIds: selectedContracts,
      licenseIds: selectedLicenses,
    });
    setSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    alert("Selected records reassigned successfully");
    onReassigned();
  }

  if (!show || !vendor) return null;

  return (
    <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Reassign Vendor ({vendor.name})</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <p className="text-muted small">
              This vendor has active contracts or licenses linked. Please first reassign these linked license or contracts
              to some other vendor then delete this one.
            </p>

            {error && <div className="alert alert-danger">{error}</div>}

            {loading ? (
              <div className="text-center py-3">Loading...</div>
            ) : (
              <>
                {contracts.length > 0 && (
                  <div className="mb-3">
                    <strong className="d-block mb-2">Contracts</strong>
                    {contracts.map((c) => (
                      <label key={c.id} className="d-flex align-items-center gap-2 mb-1">
                        <input
                          type="checkbox"
                          checked={selectedContracts.includes(c.id)}
                          onChange={() => toggle_contract(c.id)}
                        />
                        <span>
                          {c.contractName}{" "}
                          <small className="text-muted">
                            (ends {new Date(c.endDate).toLocaleDateString()}, {c.status})
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                {licenses.length > 0 && (
                  <div className="mb-3">
                    <strong className="d-block mb-2">Licenses</strong>
                    {licenses.map((l) => (
                      <label key={l.id} className="d-flex align-items-center gap-2 mb-1">
                        <input
                          type="checkbox"
                          checked={selectedLicenses.includes(l.id)}
                          onChange={() => toggle_license(l.id)}
                        />
                        <span>
                          {l.softwareName}{" "}
                          <small className="text-muted">
                            (expires{" "}
                            {l.expiryDate ? new Date(l.expiryDate).toLocaleDateString() : "-"}, {l.status})
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                {contracts.length === 0 && licenses.length === 0 && (
                  <p className="text-muted">No active contracts or licenses left for this vendor.</p>
                )}

                <div className="mt-3">
                  <label className="form-label">Assign selected records to</label>
                  <select
                    className="form-select"
                    value={newVendorId}
                    onChange={(e) => setNewVendorId(e.target.value)}
                  >
                    <option value="">Select new vendor</option>
                    {allVendors.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handle_reassign}
              disabled={saving || loading || (contracts.length === 0 && licenses.length === 0)}
            >
              {saving ? "Reassigning..." : "Reassign"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}