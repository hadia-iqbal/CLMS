import { useState } from "react";
import { useVendors } from "../../hooks/useVendors";
import { deleteVendor } from "../../api/vendorApi";
import VendorTable from "../../components/vendors/vendorTable.jsx";
import VendorFormModal from "./VendorFormModal";
import DeleteVendorConfirmDialog from "./DeleteVendorConfirmDialog";
import VendorReassignModal from "./VendorReassignModal";
import "./VendorList.css";

export default function VendorListPage() {
  const { vendors, meta, params, setParams, loading, error, refetch } =
    useVendors();

  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [reassignTarget, setReassignTarget] = useState(null);

  function handlePageChange(newPage) {
    setParams((prev) => ({ ...prev, page: newPage }));
  }

  function handleAddNew() {
    setEditingVendor(null);
    setShowForm(true);
  }

  function handleEdit(vendor) {
    setEditingVendor(vendor);
    setShowForm(true);
  }

  async function handleDeleteConfirm() {
    const target = deleteTarget;
    const result = await deleteVendor(target.id);
    setDeleteTarget(null);

    if (result.error) {
      if (result.details && (result.details.linkedContracts > 0 || result.details.linkedLicenses > 0)) {
        setReassignTarget(target);
        return;
      }
      setDeleteError(result.error);
      return;
    }

    refetch();
  }

  function handleReassigned() {
    setReassignTarget(null);
    refetch();
  }

  return (
    <div className="container-fluid py-4 vendor-page">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>All Vendors</h4>
        <button className="btn btn-primary" onClick={handleAddNew}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true"></i>Add Vendor
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {deleteError && (
        <div className="alert alert-warning alert-dismissible">
          {deleteError}
          <button type="button" className="btn-close" onClick={() => setDeleteError(null)}></button>
        </div>
      )}

      <VendorTable
        vendors={vendors}
        loading={loading}
        onEdit={handleEdit}
        onDelete={(vendor) => setDeleteTarget(vendor)}
      />

      {meta.totalPages > 1 && (
        <nav>
          <ul className="pagination justify-content-center">
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((pageNum) => (
              <li key={pageNum} className={`page-item ${pageNum === meta.page ? "active" : ""}`}>
                <button className="page-link" onClick={() => handlePageChange(pageNum)}>
                  {pageNum}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <VendorFormModal
        show={showForm}
        vendor={editingVendor}
        onClose={() => setShowForm(false)}
        onSaved={refetch}
      />

      <DeleteVendorConfirmDialog
        show={!!deleteTarget}
        vendorName={deleteTarget?.name}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <VendorReassignModal

      show={!!reassignTarget}
      vendor={reassignTarget}
      onClose={() => setReassignTarget(null)}
      onReassigned={handleReassigned}
      />
    </div>
  );
}