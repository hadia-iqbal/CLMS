import { useState, useEffect } from 'react';
import { createContract, updateContract } from '../../api/contractApi'; 


const emptyForm = {
  contractName: '',
  vendorId: '',
  contractType: '',
  ownerId: '',
  department: '',
  startDate: '',
  endDate: '',
  cost: '',
  currency: 'USD',
  status: 'Active',
  renewalPeriod: '',
  description: '',
};


function calculate_status(endDate) {
  if (!endDate) {
    return "Active";
  }
  const today = new Date();
  const end = new Date(endDate);
  const days_remaining = Math.ceil((end - today) / (1000 * 60 * 60 * 24));

  if (days_remaining < 0) {
    return "Expired";
  }

  if (days_remaining <= 30) {
    return "Expiring";
  }

  return "Active";
}




export default function ContractFormModal({ show, contract, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({}); // backend se aaye validation errors
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (contract) {
      setForm({
        ...contract,
        
        startDate: contract.startDate?.slice(0, 10),
        endDate: contract.endDate?.slice(0, 10),
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [contract, show]);

  if (!show) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});


    if (form.startDate && form.endDate) {
      const start = new Date(form.startDate);
      const end = new Date(form.endDate);
      if (end < start) {
        alert("End date cannot be before start date");
        return;
      }
    }

    if (form.status !== "Cancelled") {
      const correct_status = calculate_status(form.endDate);
      if (form.status !== correct_status) {
        alert(`Selected status is not correct based on end date. Please select correct one: ${correct_status}`);
        return;
      }
    }

    setSaving(true); 

    // Backend ko number chahiye (form input string deta hai) — Number() se convert
    // Backend ko full ISO datetime chahiye — toISOString()
    const payload = {
      ...form,
      vendorId: Number(form.vendorId),
      ownerId: Number(form.ownerId),
      cost: Number(form.cost),
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
    };

    
    const result = contract
      ? await updateContract(contract.id, payload)
      : await createContract(payload);

    setSaving(false);

    // Backend validation error (jaise "End date cannot be before start date") yahan dikhega
    if (result.error) {
      setErrors(result.details || { general: result.error });
      return;
    }

    onSaved(); // parent ko batao list refresh karo
    onClose(); // modal band karo
  }

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <form onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{contract ? 'Edit Contract' : 'New Contract'}</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              {errors.general && <div className="alert alert-danger">{errors.general}</div>}

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Contract Name *</label>
                  <input name="contractName" className="form-control" value={form.contractName} onChange={handleChange} required />
                  {errors.contractName && <div className="text-danger small">{errors.contractName[0]}</div>}
                </div>

                <div className="col-md-6">
                  {/* NOTE: Vendor module ban jaye to isko dropdown mein badalna (vendor list se select) */}
                  <label className="form-label">Vendor ID *</label>
                  <input name="vendorId" type="number" className="form-control" value={form.vendorId} onChange={handleChange} required />
                  {errors.vendorId && <div className="text-danger small">{errors.vendorId}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Contract Type *</label>
                  <input name="contractType" className="form-control" value={form.contractType} onChange={handleChange} required />
                </div>

                <div className="col-md-6">
                  {/* NOTE: User module se dropdown mein badalna baad mein */}
                  <label className="form-label">Owner ID *</label>
                  <input name="ownerId" type="number" className="form-control" value={form.ownerId} onChange={handleChange} required />
                  {errors.ownerId && <div className="text-danger small">{errors.ownerId}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Department</label>
                  <input name="department" className="form-control" value={form.department} onChange={handleChange} />
                </div>

                <div className="col-md-6">
                  {/* Ye options backend CONTRACT_STATUS constant se match honi chahiye */}
                  <label className="form-label">Status *</label>
                  <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                    <option value="Active">Active</option>
                    <option value="Expiring">Expiring</option>
                    <option value="Expired">Expired</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Start Date *</label>
                  <input name="startDate" type="date" className="form-control" value={form.startDate} onChange={handleChange} required />
                </div>

                <div className="col-md-6">
                  <label className="form-label">End Date *</label>
                  <input name="endDate" type="date" className="form-control" value={form.endDate} onChange={handleChange} required />
                  {errors.endDate && <div className="text-danger small">{errors.endDate[0]}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Cost *</label>
                  <input name="cost" type="number" className="form-control" value={form.cost} onChange={handleChange} required />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Currency *</label>
                  <input name="currency" className="form-control" value={form.currency} onChange={handleChange} required />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Renewal Period</label>
                  <input name="renewalPeriod" className="form-control" value={form.renewalPeriod} onChange={handleChange} />
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea name="description" className="form-control" value={form.description} onChange={handleChange} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}