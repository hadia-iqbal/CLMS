
export default function RevokeConfirmDialog({ show, contractName, onConfirm, onCancel }) {
    if (!show) return null; // show=false ho to kuch render nahi hota
  
    return (
      <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Revoke Contract</h5>
              <button type="button" className="btn-close" onClick={onCancel}></button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to revoke <strong>{contractName}</strong>?</p>
              <p className="text-muted small">
                This will mark the contract as Cancelled. History and documents will be preserved.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
              {/* onConfirm click hote hi parent mein revokeContract() API call chalti hai */}
              <button className="btn btn-danger" onClick={onConfirm}>Revoke</button>
            </div>
          </div>
        </div>
      </div>
    );
  }