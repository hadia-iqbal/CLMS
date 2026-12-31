import { useApp } from '../../Context/AppContext';

export default function VendorTable({ vendors, loading, onEdit, onDelete }) {
  const { user } = useApp();
  const canDelete = user?.permissions?.includes('vendors.delete');

  if (loading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  if (vendors.length === 0) {
    return <div className="text-center py-4 text-muted">No vendors found.</div>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead>
          <tr>
            <th>Vendor</th>
            <th>Contact</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Contracts</th>
            <th>Licenses</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {vendors.map((vendor) => {
            // const hasLinkedRecords = vendor._count.contracts > 0 || vendor._count.licenses > 0;

            return (
              <tr key={vendor.id}>
                <td><strong>{vendor.name}</strong></td>
                <td>{vendor.contact || '-'}</td>
                <td>{vendor.email || '-'}</td>
                <td>{vendor.phone || '-'}</td>
                <td><span className="badge bg-primary rounded-pill">{vendor._count.contracts}</span></td>
                <td><span className="badge bg-info text-dark rounded-pill">{vendor._count.licenses}</span></td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => onEdit(vendor)}
                    aria-label={`Edit ${vendor.name}`}
                  >
                    <i className="bi bi-pencil" aria-hidden="true"></i>
                  </button>
                  {canDelete && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete(vendor)}
                      // disabled={hasLinkedRecords}
                      // title={hasLinkedRecords ? 'Cannot delete — vendor has linked contracts or licenses' : ''}
                      aria-label={`Delete ${vendor.name}`}
                    >
                      <i className="bi bi-trash" aria-hidden="true"></i>
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}