import { useState } from 'react';
import { addDocument } from '../../api/contractApi';

const emptyForm = { fileName: '', fileUrl: '', mimeType: '' };


export default function AddDocumentModal({ show, contractId, onClose, onAdded }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!show) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const result = await addDocument(contractId, form);

    setSaving(false);

    if (result.error) {
      setErrors(result.details || { general: result.error });
      return;
    }

    setForm(emptyForm);
    onAdded();
    onClose();
  }

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <form onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">Add Document</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              {errors.general && <div className="alert alert-danger">{errors.general}</div>}

              <div className="mb-3">
                <label className="form-label">File Name *</label>
                <input name="fileName" className="form-control" placeholder="e.g. Contract_Agreement.pdf" value={form.fileName} onChange={handleChange} required />
                {errors.fileName && <div className="text-danger small">{errors.fileName[0]}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label">File URL *</label>
                <input name="fileUrl" type="url" className="form-control" placeholder="https://storage.example.com/file.pdf" value={form.fileUrl} onChange={handleChange} required />
                {errors.fileUrl && <div className="text-danger small">{errors.fileUrl[0]}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label">MIME Type *</label>
                <input name="mimeType" className="form-control" placeholder="e.g. application/pdf" value={form.mimeType} onChange={handleChange} required />
                {errors.mimeType && <div className="text-danger small">{errors.mimeType[0]}</div>}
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