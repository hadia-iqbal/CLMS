import { useState } from 'react';
import { renewContract } from '../../api/contractApi';

export default function RenewContractModal({ show, contract, onClose, onRenewed }) {
  const [form, setForm] = useState({ newEnd: '', renewalCost: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!show || !contract) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const payload = {
      previousEnd: contract.endDate, // contract ki current endDate hi previousEnd banegi
      newEnd: new Date(form.newEnd).toISOString(),
      renewalCost: Number(form.renewalCost),
      notes: form.notes,
    };

    const result = await renewContract(contract.id, payload); 

    setSaving(false);

    if (result.error) {
      setErrors({ general: result.error });
      return;
    }

    onRenewed(); // parent ko batao data refresh karo
    onClose();
    setForm({ newEnd: '', renewalCost: '', notes: '' }); // form reset
  }

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <form onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">Renew Contract</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              {errors.general && <div className="alert alert-danger">{errors.general}</div>}

              <p className="text-muted small">
                Current end date: <strong>{new Date(contract.endDate).toLocaleDateString()}</strong>
              </p>

              <div className="mb-3">
                <label className="form-label">New End Date *</label>
                <input
                  name="newEnd"
                  type="date"
                  className="form-control"
                  value={form.newEnd}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Renewal Cost *</label>
                <input
                  name="renewalCost"
                  type="number"
                  className="form-control"
                  value={form.renewalCost}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Notes</label>
                <textarea
                  name="notes"
                  className="form-control"
                  value={form.notes}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Renewing...' : 'Renew'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}