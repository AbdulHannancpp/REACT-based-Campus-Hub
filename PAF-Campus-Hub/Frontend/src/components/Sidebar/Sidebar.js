import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

function Sidebar({ isOpen, userRole }) {
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard', roles: ['student', 'faculty', 'admin'] },
    { path: '/student-info', icon: '👨‍🎓', label: 'Student Info', roles: ['student', 'admin'] },
    { path: '/events', icon: '📅', label: 'Events', roles: ['student', 'faculty', 'admin'] },
    { path: '/hostel', icon: '🏠', label: 'Hostel', roles: ['student', 'admin'] },
    { path: '/complaints', icon: '📝', label: 'Complaints', roles: ['student', 'faculty', 'admin'] },
    { path: '/inventory', icon: '📦', label: 'Inventory', roles: ['admin'] },
    { path: '/faculty', icon: '👨‍🏫', label: 'Faculty', roles: ['faculty', 'admin'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-content">
        <div className="sidebar-header">
          <h3 className="sidebar-title">Navigation</h3>
        </div>

        <nav className="sidebar-nav">
          {filteredItems.map((item, index) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              <span className="nav-indicator"></span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="footer-info">
            <p className="footer-text">Skilling Pakistan</p>
            <p className="footer-version">v1.0.0</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;