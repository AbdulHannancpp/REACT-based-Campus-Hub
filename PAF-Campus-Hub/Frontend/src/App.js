import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Login from './components/Login/Login';
import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import StudentInfo from './components/StudentInfo/StudentInfo';
import EventScheduling from './components/EventScheduling/EventScheduling';
import HostelAllocation from './components/HostelAllocation/HostelAllocation';
import ComplaintTracking from './components/ComplaintTracking/ComplaintTracking';
import Inventory from './components/Inventory/Inventory';
import FacultyDashboard from './components/FacultyDashboard/FacultyDashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // PREREQ: We store the FULL user object here (id, name, role)
  const [currentUser, setCurrentUser] = useState(null); 
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // When Login.js calls this, it will pass the whole user object
  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setCurrentUser(userData); 
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  // Helper to safely get the role
  // Safely get the role. If currentUser exists but has no role, default to 'guest'
  const userRole = (currentUser && currentUser.role) ? currentUser.role : 'guest';

  return (
    <Router>
      <div className="app-container">
        <Navbar 
          userRole={userRole} 
          userName={currentUser?.name} 
          onLogout={handleLogout} 
          toggleSidebar={toggleSidebar}
        />
        <div className="main-layout">
          <Sidebar isOpen={isSidebarOpen} userRole={userRole} />
          <div className={`content-area ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <Routes>
              {/* WE PASS 'user={currentUser}' TO EVERY PAGE THAT NEEDS PRIVACY */}
              <Route path="/" element={<Dashboard user={currentUser} />} />
              <Route path="/dashboard" element={<Dashboard user={currentUser} />} />
              
              <Route path="/student-info" element={<StudentInfo user={currentUser} />} />
              <Route path="/events" element={<EventScheduling user={currentUser} />} />
              
              {/* Hostel needs to know WHO is looking to show their specific room */}
              <Route path="/hostel" element={<HostelAllocation user={currentUser} />} />
              
              <Route path="/complaints" element={<ComplaintTracking user={currentUser} />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/faculty" element={<FacultyDashboard user={currentUser} />} />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;