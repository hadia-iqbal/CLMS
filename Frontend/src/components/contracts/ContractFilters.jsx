import { useState } from 'react';


export default function ContractFilters({ onFilterChange }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  function handleSearchSubmit(e) {
    e.preventDefault();
    onFilterChange({ search, status });
  }

  function handleStatusChange(e) {
    const newStatus = e.target.value;
    setStatus(newStatus);
    onFilterChange({ search, status: newStatus }); // status change hote hi turant apply
  }

  return (
    <form className="row g-2 mb-3" onSubmit={handleSearchSubmit}>
      <div className="col-md-6">
        <input
          type="text"
          className="form-control"
          placeholder="Search by contract name or vendor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="col-md-3">
        {/* Ye values backend ke CONTRACT_STATUS constant se match honi chahiye */}
        <select className="form-select" value={status} onChange={handleStatusChange}>
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Expiring">Expiring</option>
          <option value="Expired">Expired</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>
      <div className="col-md-3">
        <button type="submit" className="btn btn-primary w-100">
          <i className="bi bi-search me-1"></i>Search
        </button>
      </div>
    </form>
  );
}