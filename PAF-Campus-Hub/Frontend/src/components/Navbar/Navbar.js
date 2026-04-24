import React from 'react';
import './Navbar.css';

// Added default value for userRole
function Navbar({ userRole = 'guest', onLogout, toggleSidebar }) {
  // Ensure we always have a string to work with
  const safeRole = userRole || 'guest';
  const displayRole = safeRole.charAt(0).toUpperCase() + safeRole.slice(1);
  const initial = safeRole.charAt(0).toUpperCase();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          <span className="hamburger"></span>
          <span className="hamburger"></span>
          <span className="hamburger"></span>
        </button>

        <div className="navbar-brand">
          <div class="logo-circle">
            <img src="/paf-iast-logo.png" alt="PAF-IAST Logo" class="logo-img" />
          </div>

          <div className="brand-text">
            <span className="brand-name">PAF-IAST</span>
            <span className="brand-subtitle">Campus Hub</span>
          </div>
        </div>
      </div>

      <div className="navbar-right">
        <div className="user-info">
          <div className="user-avatar">
            {initial}
          </div>
          <div className="user-details">
            <span className="user-role">{displayRole}</span>
            <span className="user-status">Active</span>
          </div>
        </div>

        <button className="logout-btn" onClick={onLogout}>
          <span className="logout-icon">→</span>
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;