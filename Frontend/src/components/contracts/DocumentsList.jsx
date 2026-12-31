
export default function DocumentsList({ documents }) {
    if (!documents || documents.length === 0) {
      return <p className="text-muted">No documents attached.</p>;
    }
  
    return (
      <ul className="list-group">
        {documents.map((doc) => (
          <li key={doc.id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <i className="bi bi-file-earmark me-2"></i>
              {/* File actual storage se aata hai (fileUrl) — is document ka DB record sirf metadata hai */}
              <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                {doc.fileName}
              </a>
            </div>
            <small className="text-muted">{new Date(doc.uploadedAt).toLocaleDateString()}</small>
          </li>
        ))}
      </ul>
    );
  }