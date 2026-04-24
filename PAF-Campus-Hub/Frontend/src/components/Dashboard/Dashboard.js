import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard({ user }) {
  const navigate = useNavigate();
  
  // Data State
  const [stats, setStats] = useState({
    stat1: { label: 'Loading...', value: '-' },
    stat2: { label: 'Loading...', value: '-' },
    stat3: { label: 'Loading...', value: '-' },
    stat4: { label: 'Loading...', value: '-' },
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper: Check roles
  const isStudent = user && user.role === 'student';
  const isFaculty = user && user.role === 'faculty';
  const isAdmin = user && user.role === 'admin';
  const userName = user ? user.name : 'User';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // ---------------------------------------------
        // 1. STUDENT DASHBOARD
        // ---------------------------------------------
        if (isStudent) {
          const [studentsRes, hostelsRes, complaintsRes, eventsRes] = await Promise.all([
            fetch('http://127.0.0.1:5000/api/students'),
            fetch('http://127.0.0.1:5000/api/hostels'),
            fetch('http://127.0.0.1:5000/api/complaints'),
            fetch('http://127.0.0.1:5000/api/events')
          ]);

          const studentsData = await studentsRes.json();
          const hostelsData = await hostelsRes.json();
          const complaintsData = await complaintsRes.json();
          const eventsData = await eventsRes.json();

          const myProfile = studentsData.find(s => s.id === user.student_id);
          const myRoom = hostelsData.rooms.find(r => r.students && r.students.includes(user.name));
          const myComplaints = complaintsData.filter(c => c.studentId === user.student_id && c.status !== 'Resolved').length;
          const upcomingEvents = eventsData.filter(e => e.status === 'Upcoming').length;

          setStats({
            stat1: { label: 'My CGPA', value: myProfile ? myProfile.cgpa : 'N/A', icon: '🎓', color: '#4a7ba7' },
            stat2: { label: 'My Room', value: myRoom ? myRoom.id : 'Not Assigned', icon: '🏠', color: '#e67e4d' },
            stat3: { label: 'Pending Issues', value: myComplaints, icon: '📝', color: '#f5b041' },
            stat4: { label: 'Campus Events', value: upcomingEvents, icon: '📅', color: '#4caf50' },
          });

          setRecentActivity([
            { action: 'Login successful', time: 'Just now', type: 'success' },
            { action: `Checked Room status`, time: '1 min ago', type: 'info' }
          ]);
        } 
        
        // ---------------------------------------------
        // 2. FACULTY DASHBOARD (NEW)
        // ---------------------------------------------
        else if (isFaculty) {
          // Fetch MY specific courses to calculate stats
          const coursesRes = await fetch(`http://127.0.0.1:5000/api/faculty/${user.employee_id}/courses`);
          if (!coursesRes.ok) throw new Error('Failed to fetch faculty courses');
          const myCourses = await coursesRes.json();

          // Calculate Total Students across all my courses
          const totalMyStudents = myCourses.reduce((sum, course) => sum + (course.students || 0), 0);
          
          setStats({
            stat1: { label: 'Active Courses', value: myCourses.length, icon: '📚', color: '#4a7ba7' },
            stat2: { label: 'Total Students', value: totalMyStudents, icon: '👥', color: '#5089c6' },
            stat3: { label: 'Classes Today', value: '2', icon: '🕐', color: '#e67e4d' }, // Placeholder for schedule
            stat4: { label: 'Pending Queries', value: '3', icon: '📩', color: '#f5b041' }, // Placeholder for queries
          });

          setRecentActivity([
            { action: 'Uploaded Lecture Notes for CS401', time: '2 hours ago', type: 'success' },
            { action: 'Graded Assignment 3', time: 'Yesterday', type: 'info' }
          ]);
        }

        // ---------------------------------------------
        // 3. ADMIN DASHBOARD
        // ---------------------------------------------
        else {
          const [studentsRes, hostelsRes, complaintsRes, eventsRes] = await Promise.all([
            fetch('http://127.0.0.1:5000/api/students'),
            fetch('http://127.0.0.1:5000/api/hostels'),
            fetch('http://127.0.0.1:5000/api/complaints'),
            fetch('http://127.0.0.1:5000/api/events')
          ]);

          const studentsData = await studentsRes.json();
          const hostelsData = await hostelsRes.json();
          const complaintsData = await complaintsRes.json();
          const eventsData = await eventsRes.json();

          const openComplaints = complaintsData.filter(c => c.status !== 'Resolved').length;
          const totalCapacity = hostelsData.rooms.reduce((acc, r) => acc + r.capacity, 0);
          const totalOccupied = hostelsData.rooms.reduce((acc, r) => acc + (r.occupied || 0), 0);
          const occupancyRate = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

          setStats({
            stat1: { label: 'Total Students', value: studentsData.length, icon: '👨‍🎓', color: '#4a7ba7' },
            stat2: { label: 'Upcoming Events', value: eventsData.filter(e => e.status === 'Upcoming').length, icon: '📅', color: '#f5b041' },
            stat3: { label: 'Active Complaints', value: openComplaints, icon: '📝', color: '#e67e4d' },
            stat4: { label: 'Hostel Occupancy', value: `${occupancyRate}%`, icon: '🏠', color: '#5089c6' },
          });

          setRecentActivity([
            { action: 'System stats updated', time: 'Just now', type: 'success' },
            { action: `${complaintsData.length} total complaints synced`, time: '1 min ago', type: 'info' }
          ]);
        }
        
        setLoading(false);
      } catch (err) {
        console.error("Error loading dashboard:", err);
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user, isStudent, isFaculty]);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, <strong>{userName}</strong>!</p>
        </div>
        <div className="header-date">
          <span className="date-label">Today</span>
          <span className="date-value">{new Date().toLocaleDateString('en-US', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
          })}</span>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card" style={{ animationDelay: '0.1s' }}>
          <div className="stat-icon" style={{ background: stats.stat1.color }}>{stats.stat1.icon}</div>
          <div className="stat-content">
            <p className="stat-title">{stats.stat1.label}</p>
            <h3 className="stat-value">{stats.stat1.value}</h3>
          </div>
          <div className="stat-wave" style={{ background: `${stats.stat1.color}15` }}></div>
        </div>

        <div className="stat-card" style={{ animationDelay: '0.2s' }}>
          <div className="stat-icon" style={{ background: stats.stat2.color }}>{stats.stat2.icon}</div>
          <div className="stat-content">
            <p className="stat-title">{stats.stat2.label}</p>
            <h3 className="stat-value">{stats.stat2.value}</h3>
          </div>
          <div className="stat-wave" style={{ background: `${stats.stat2.color}15` }}></div>
        </div>

        <div className="stat-card" style={{ animationDelay: '0.3s' }}>
          <div className="stat-icon" style={{ background: stats.stat3.color }}>{stats.stat3.icon}</div>
          <div className="stat-content">
            <p className="stat-title">{stats.stat3.label}</p>
            <h3 className="stat-value">{stats.stat3.value}</h3>
          </div>
          <div className="stat-wave" style={{ background: `${stats.stat3.color}15` }}></div>
        </div>

        <div className="stat-card" style={{ animationDelay: '0.4s' }}>
          <div className="stat-icon" style={{ background: stats.stat4.color }}>{stats.stat4.icon}</div>
          <div className="stat-content">
            <p className="stat-title">{stats.stat4.label}</p>
            <h3 className="stat-value">{stats.stat4.value}</h3>
          </div>
          <div className="stat-wave" style={{ background: `${stats.stat4.color}15` }}></div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card activity-card">
          <div className="card-header">
            <h2 className="card-title">Recent Activity</h2>
          </div>
          <div className="activity-list">
            {recentActivity.map((activity, index) => (
              <div key={index} className="activity-item" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className={`activity-dot ${activity.type}`}></div>
                <div className="activity-content">
                  <p className="activity-action">{activity.action}</p>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-card quick-links-card">
          <div className="card-header">
            <h2 className="card-title">Quick Actions</h2>
          </div>
          <div className="quick-links">
            {isStudent && (
              <>
                <button className="quick-link-btn" onClick={() => navigate('/complaints')}><span className="quick-icon">📝</span><span>Report Issue</span></button>
                <button className="quick-link-btn" onClick={() => navigate('/events')}><span className="quick-icon">📅</span><span>View Events</span></button>
                <button className="quick-link-btn" onClick={() => navigate('/hostel')}><span className="quick-icon">🏠</span><span>My Hostel</span></button>
                <button className="quick-link-btn" onClick={() => navigate('/student-info')}><span className="quick-icon">🎓</span><span>My Profile</span></button>
              </>
            )}

            {isFaculty && (
              <>
                 {/* Links to the specific detailed Faculty Page sections */}
                 <button className="quick-link-btn" onClick={() => navigate('/faculty')}><span className="quick-icon">📊</span><span>Grade Assignments</span></button>
                 <button className="quick-link-btn" onClick={() => navigate('/faculty')}><span className="quick-icon">📤</span><span>Upload Material</span></button>
                 <button className="quick-link-btn" onClick={() => navigate('/faculty')}><span className="quick-icon">📅</span><span>View Schedule</span></button>
                 <button className="quick-link-btn" onClick={() => navigate('/complaints')}><span className="quick-icon">🔧</span><span>Report Lab Issue</span></button>
              </>
            )}

            {isAdmin && (
              <>
                <button className="quick-link-btn" onClick={() => navigate('/student-info')}><span className="quick-icon">➕</span><span>Add Student</span></button>
                <button className="quick-link-btn" onClick={() => navigate('/events')}><span className="quick-icon">📅</span><span>Create Event</span></button>
                <button className="quick-link-btn" onClick={() => navigate('/hostel')}><span className="quick-icon">🏠</span><span>Allocate Room</span></button>
                <button className="quick-link-btn" onClick={() => navigate('/inventory')}><span className="quick-icon">📦</span><span>Update Inventory</span></button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;