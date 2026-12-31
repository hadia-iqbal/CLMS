import ContractStatusBadge from './ContractStatusBadge';



export default function ContractTable({ contracts, loading, onEdit, onViewDetails }) {
  if (loading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  if (contracts.length === 0) {
    return <div className="text-center py-4 text-muted">No contracts found.</div>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead>
          <tr>
            <th>Contract Name</th>
            <th>Vendor</th>
            <th>Owner</th>
            <th>End Date</th>
            <th>Cost</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {contracts.map((contract) => (
            <tr key={contract.id}>
              <td>
                <button className="btn btn-link p-0 d-block" onClick={() => onViewDetails(contract.id)}>
                  {contract.contractName}
                </button>
                <small className="text-muted">
                  {contract.contractType}
                  {contract.department ? ` · ${contract.department}` : ''}
                </small>
              </td>
              <td>{contract.vendor?.name}</td>
              <td>{contract.owner?.name}</td>
              <td>{new Date(contract.endDate).toLocaleDateString()}</td>
              <td>
                {contract.currency === 'USD' ? '$' : contract.currency}
                {Number(contract.cost).toLocaleString()}
              </td>
              <td><ContractStatusBadge status={contract.status} /></td>
              <td>
                <button
                  className="btn btn-sm btn-outline-primary me-2"
                  onClick={() => onEdit(contract)}
                  disabled={contract.status === 'Cancelled'}
                  aria-label={`Edit ${contract.contractName}`}
                >
                  <i className="bi bi-pencil" aria-hidden="true"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
        
      </table>
    </div>
  );
}