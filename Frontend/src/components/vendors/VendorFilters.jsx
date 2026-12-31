import { useState } from 'react';

// Search box — backend call yahan nahi hoti, parent (VendorListPage) ko batata hai
export default function VendorFilters({ onFilterChange }) {
  const [search, setSearch] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onFilterChange({ search }); // parent isse useVendors ke params update karega
  }

  return (
    <form className="row g-2 mb-3" onSubmit={handleSubmit}>
      <div className="col-md-8">
        <input
          type="text"
          className="form-control"
          placeholder="Search by vendor name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="col-md-4">
        <button type="submit" className="btn btn-primary w-100">
          <i className="bi bi-search me-1"></i>Search
        </button>
      </div>
    </form>
  );
}