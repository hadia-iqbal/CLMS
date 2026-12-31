import { useState, useEffect } from 'react';
import { createVendor, updateVendor } from '../../api/vendorApi'; 
const emptyForm = { name: '', contact: '', email: '', phone: '' };

export default function VendorFormModal({ show, vendor, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({}); // backend se aaye validation errors
  const [saving, setSaving] = useState(false);

  // 'vendor' prop mile to Edit mode (form pehle se bhara), na mile to Create mode
  useEffect(() => {
    setForm(vendor ? { ...vendor } : emptyForm);
    setErrors({});
  }, [vendor, show]);

  if (!show) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    //  Edit hai to PUT (updateVendor), naya hai to POST (createVendor)
    const result = vendor
      ? await updateVendor(vendor.id, form)
      : await createVendor(form);

    setSaving(false);

    // Backend validation error (jaise duplicate name) yahan dikhega
    if (result.error) {
      setErrors(result.details || { general: result.error });
      return;
    }

    onSaved(); // parent ko batao list refresh karo
    onClose(); // modal band karo
  }

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <form onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{vendor ? 'Edit Vendor' : 'New Vendor'}</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              {errors.general && <div className="alert alert-danger">{errors.general}</div>}

              <div className="mb-3">
                <label className="form-label">Vendor Name *</label>
                <input name="name" className="form-control" value={form.name} onChange={handleChange} required />
                {errors.name && <div className="text-danger small">{errors.name[0]}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label">Contact</label>
                <input name="contact" className="form-control" value={form.contact} onChange={handleChange} />
              </div>

              <div className="mb-3">
                <label className="form-label">Email</label>
                <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} />
                {errors.email && <div className="text-danger small">{errors.email[0]}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label">Phone</label>
                <input name="phone" className="form-control" value={form.phone} onChange={handleChange} />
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