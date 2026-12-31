import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useContracts } from "../../hooks/useContracts";
import ContractTable from "../../components/contracts/ContractTable";
import ContractFilters from "../../components/contracts/ContractFilters";
import ContractFormModal from "./ContractFormModal";
import "../../components/contracts/Contracts.css";

export default function ContractListPage() {
  const navigate = useNavigate();

  const { contracts, meta, params, setParams, loading, error, refetch } =
    useContracts();

  const [showForm, setShowForm] = useState(false);
  const [editingContract, setEditingContract] = useState(null);

  function handleFilterChange(filters) {
    setParams((prev) => ({ ...prev, ...filters, page: 1 }));
  }

  function handlePageChange(newPage) {
    setParams((prev) => ({ ...prev, page: newPage }));
  }

  function handleAddNew() {
    setEditingContract(null);
    setShowForm(true);
  }

  function handleEdit(contract) {
    setEditingContract(contract);
    setShowForm(true);
  }

  function handleViewDetails(id) {
    navigate(`/contracts/${id}`);
  }

  return (
    <div className="container-fluid py-4 contracts-module">
      <div className="contracts-header d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">All Contracts</h4>
        <button
          className="btn btn-primary contracts-add-btn"
          onClick={handleAddNew}
        >
          <i className="bi bi-plus-lg me-1" aria-hidden="true"></i>Add Contract
        </button>
      </div>

      <ContractFilters onFilterChange={handleFilterChange} />

      {error && <div className="alert alert-danger">{error}</div>}

      <ContractTable
        contracts={contracts}
        loading={loading}
        onEdit={handleEdit}
        onViewDetails={handleViewDetails}
      />

      {meta.totalPages > 1 && (
        <nav>
          <ul className="pagination justify-content-center">
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <li
                  key={pageNum}
                  className={`page-item ${pageNum === meta.page ? "active" : ""}`}
                >
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                </li>
              ),
            )}
          </ul>
        </nav>
      )}

      <ContractFormModal
        show={showForm}
        contract={editingContract}
        onClose={() => setShowForm(false)}
        onSaved={refetch}
      />
    </div>
  );
}
