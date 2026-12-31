
export default function ContractStatusBadge({ status }) {
    const colorMap = {
      Active: 'success',    // green
      Expiring: 'warning',  // yellow
      Expired: 'danger',    // red
      Cancelled: 'secondary', // grey — revoke hone par yehi status aata hai
    };
  
    const colorClass = colorMap[status] || 'secondary';
  
    return <span className={`badge bg-${colorClass}`}>{status}</span>;
  }