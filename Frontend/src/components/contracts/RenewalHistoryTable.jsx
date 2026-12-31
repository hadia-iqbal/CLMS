// Contract ki renewal history table — jab bhi contract renew hota hai, ek row yahan add hoti hai
export default function RenewalHistoryTable({ renewals }) {
    if (!renewals || renewals.length === 0) {
      return <p className="text-muted">No renewal history yet.</p>;
    }
  
    return (
      <div className="table-responsive">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Previous End Date</th>
              <th>New End Date</th>
              <th>Renewal Cost</th>
              <th>Notes</th>
              <th>Renewed On</th>
            </tr>
          </thead>
          <tbody>
            {/* Latest renewal sabse upar (backend already renewedAt desc order mein bhejta hai) */}
            {renewals.map((r) => (
              <tr key={r.id}>
                <td>{new Date(r.previousEnd).toLocaleDateString()}</td>
                <td>{new Date(r.newEnd).toLocaleDateString()}</td>
                <td>{r.renewalCost}</td>
                <td>{r.notes || '-'}</td>
                <td>{new Date(r.renewedAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }