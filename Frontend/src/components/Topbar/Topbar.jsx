import React from 'react';
import { useApp } from '../../Context/AppContext';

export default function Topbar() {
  const { toggleSidebar, searchQuery, setSearchQuery, user, setUser } = useApp();

  const handleSignOut = () => {
    setUser(null);
  };
  const getInitials = (fullName) => {
    if (!fullName) return '❤️';
    const words = fullName.trim().split(' ');
    
    if (words.length === 1) {
      return words[0].charAt(0).toUpperCase();
    } else {
      return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
    }
  };
  return (
    <header className="topbar-container">
      <div className="topbar-left">
        <button type="button" className="topbar-toggle-btn" onClick={toggleSidebar}>
          <i className="bi bi-list fs-5"></i>
        </button>

        <div className="topbar-search-wrapper">
          <i className="bi bi-search topbar-search-icon"></i>
          <input
            type="text"
            id="workspace-search"
            name="workspace-search"
            className="topbar-search-input"
            placeholder="Search workspace..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="topbar-right">
        <button type="button" className="topbar-btn">
          <i className="bi bi-bell fs-5"></i>
        </button>

      <div className="topbar-user-group">
          <div className="topbar-avatar">
            {getInitials(user?.name)}
          </div>
          <div className="topbar-user-text">
            <span className="user-name-text">{user?.name || 'No User'}</span>
            <small className="user-role-text">{user?.role || 'Guest'}</small>
          </div>
        </div>

        <button onClick={handleSignOut} className="logout-btn" title="Sign Out">
          <i className="bi bi-box-arrow-right"></i>
          <span className="logout-text">Logout</span>
        </button>
      </div>
    </header>
  );
}