import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useContractDetails } from "../../hooks/useContractDetails";
import { revokeContract } from "../../api/contractApi";
import ContractStatusBadge from "../../components/contracts/ContractStatusBadge";
import RenewalHistoryTable from "../../components/contracts/RenewalHistoryTable";
import DocumentsList from "../../components/contracts/DocumentsList";
import ContractFormModal from "./ContractFormModal";
import RenewContractModal from "./RenewContractModal";
import RevokeConfirmDialog from "./RevokeConfirmDialog";
import AddDocumentModal from "./AddDocumentModal";
import "../../components/contracts/Contracts.css";

export default function ContractDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { contract, loading, error, refetch } = useContractDetails(id);

  const [showEditForm, setShowEditForm] = useState(false);
  const [showRenewForm, setShowRenewForm] = useState(false);
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [showAddDocument, setShowAddDocument] = useState(false);

  if (loading)
    return <div className="container py-4 text-center">Loading...</div>;
  if (error)
    return (
      <div className="container py-4">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  if (!contract) return null;

  const daysUntilExpiry = Math.ceil(
    (new Date(contract.endDate) - new Date()) / (1000 * 60 * 60 * 24),
  );
  const isExpiringSoon =
    daysUntilExpiry <= 30 &&
    daysUntilExpiry >= 0 &&
    contract.status !== "Cancelled";

  async function handleRevokeConfirm() {
    await revokeContract(contract.id);
    setShowRevokeConfirm(false);
    refetch();
  }

  return (
    <div className="container-fluid py-4 contracts-module">
      <button
        className="btn btn-link ps-0 mb-3"
        onClick={() => navigate("/contracts")}
      >
        <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Back to
        Contracts
      </button>

      {isExpiringSoon && (
        <div className="alert alert-warning">
          <i className="bi bi-exclamation-triangle me-2" aria-hidden="true"></i>
          This contract expires in {daysUntilExpiry} day(s).
        </div>
      )}

      <div className="d-flex justify-content-between align-items-start mb-4">
        <div>
          <h3>{contract.contractName}</h3>
          <ContractStatusBadge status={contract.status} />
        </div>

        <div>
          <button
            className="btn btn-outline-primary me-2"
            onClick={() => setShowEditForm(true)}
            disabled={contract.status === "Cancelled"}
          >
            <i className="bi bi-pencil me-1" aria-hidden="true"></i>Edit
          </button>
          <button
            className="btn btn-outline-success me-2"
            onClick={() => setShowRenewForm(true)}
            disabled={contract.status === "Cancelled"}
          >
            <i className="bi bi-arrow-repeat me-1" aria-hidden="true"></i>Renew
          </button>
          <button
            className="btn btn-outline-danger"
            onClick={() => setShowRevokeConfirm(true)}
            disabled={contract.status === "Cancelled"}
          >
            <i className="bi bi-x-circle me-1" aria-hidden="true"></i>Revoke
          </button>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header">Overview</div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <strong>Vendor:</strong> {contract.vendor?.name}
            </div>
            <div className="col-md-4">
              <strong>Owner:</strong> {contract.owner?.name}
            </div>
            <div className="col-md-4">
              <strong>Type:</strong> {contract.contractType}
            </div>
            <div className="col-md-4">
              <strong>Department:</strong> {contract.department || "-"}
            </div>
            <div className="col-md-4">
              <strong>Start Date:</strong>{" "}
              {new Date(contract.startDate).toLocaleDateString()}
            </div>
            <div className="col-md-4">
              <strong>End Date:</strong>{" "}
              {new Date(contract.endDate).toLocaleDateString()}
            </div>
            <div className="col-md-4">
              <strong>Cost:</strong> {contract.currency} {contract.cost}
            </div>
            <div className="col-md-4">
              <strong>Renewal Period:</strong> {contract.renewalPeriod || "-"}
            </div>
            <div className="col-12">
              <strong>Description:</strong> {contract.description || "-"}
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header">Renewal History</div>
        <div className="card-body">
          <RenewalHistoryTable renewals={contract.renewals} />
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <span>Documents</span>
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => setShowAddDocument(true)}
            disabled={contract.status === "Cancelled"}
          >
            <i className="bi bi-plus-lg me-1" aria-hidden="true"></i>Add
            Document
          </button>
        </div>
        <div className="card-body">
          <DocumentsList documents={contract.documents} />
        </div>
      </div>

      <ContractFormModal
        show={showEditForm}
        contract={contract}
        onClose={() => setShowEditForm(false)}
        onSaved={refetch}
      />

      <RenewContractModal
        show={showRenewForm}
        contract={contract}
        onClose={() => setShowRenewForm(false)}
        onRenewed={refetch}
      />

      <RevokeConfirmDialog
        show={showRevokeConfirm}
        contractName={contract.contractName}
        onConfirm={handleRevokeConfirm}
        onCancel={() => setShowRevokeConfirm(false)}
      />

      <AddDocumentModal
        show={showAddDocument}
        contractId={contract.id}
        onClose={() => setShowAddDocument(false)}
        onAdded={refetch}
      />
    </div>
  );
}
