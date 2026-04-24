import React, { useState, useEffect } from 'react';
import './FacultyDashboard.css';

function FacultyDashboard({ user }) {
  const [selectedView, setSelectedView] = useState('overview');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // Data State
  const [facultyList, setFacultyList] = useState([]); // For Admin Directory
  const [facultyInfo, setFacultyInfo] = useState(null); // The specific profile being viewed
  const [courses, setCourses] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Admin Search
  const [searchTerm, setSearchTerm] = useState('');

  // Helper: Role Checks
  const isAdmin = user && user.role === 'admin';
  const isFaculty = user && user.role === 'faculty';

  // INITIAL LOAD
  useEffect(() => {
    const initFetch = async () => {
      setLoading(true);
      try {
        if (isFaculty) {
          // CASE A: Logged in as Faculty -> Load MY data immediately
          // 'user.employee_id' comes from the login response in auth_routes.py
          if (user.employee_id) {
            await loadFacultyData(user.employee_id);
          } else {
            setError("No Employee ID found for this user.");
          }
        } else if (isAdmin) {
          // CASE B: Logged in as Admin -> Load the Directory List
          const res = await fetch('http://127.0.0.1:5000/api/faculty');
          if (!res.ok) throw new Error('Failed to load faculty list');
          const data = await res.json();
          setFacultyList(data);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load data.");
      } finally {
        setLoading(false);
      }
    };

    initFetch();
  }, [user, isFaculty, isAdmin]);

  // Helper to load specific profile (Used by Faculty on load, or Admin on click)
  const loadFacultyData = async (employeeId) => {
    try {
      setLoading(true);
      const [profileRes, coursesRes] = await Promise.all([
        fetch(`http://127.0.0.1:5000/api/faculty/${employeeId}`),
        fetch(`http://127.0.0.1:5000/api/faculty/${employeeId}/courses`)
      ]);

      if (!profileRes.ok || !coursesRes.ok) throw new Error('Failed to fetch details');

      const profile = await profileRes.json();
      const courseList = await coursesRes.json();

      setFacultyInfo(profile);
      setCourses(courseList);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Could not load faculty details.");
      setLoading(false);
    }
  };

  // --- MOCK DATA (For visual parts not yet in DB) ---
  const weekSchedule = [
    { day: 'Monday', slots: [{ time: '9:00 AM', course: 'CS401', room: 'Lab 3', type: 'Lecture' }] }
  ];
  const upcomingClasses = [
    { course: 'CS401', time: 'Today, 9:00 AM', room: 'Lab 3', students: 45, status: 'upcoming' }
  ];
  const recentActivities = [
    { action: 'Uploaded lecture notes', time: '2 hours ago', type: 'upload' }
  ];
  const studentQueries = [
    { student: 'Ahmed Hassan', course: 'CS401', query: 'Assignment help?', time: '1 hour ago', status: 'pending' }
  ];
  // ---------------------------------------------------

  const handleViewCourse = (course) => setSelectedCourse(course);
  const closeModal = () => { setSelectedCourse(null); setShowScheduleModal(false); };
  
  // Admin function to go back to list
  const handleBackToDirectory = () => {
    setFacultyInfo(null);
    setCourses([]);
  };

  if (loading && !facultyInfo && facultyList.length === 0) {
    return <div className="faculty-dashboard" style={{padding:'40px', textAlign:'center'}}><h2>Loading...</h2></div>;
  }

  // ==========================================
  // VIEW 1: ADMIN DIRECTORY (List of Faculty)
  // ==========================================
  if (isAdmin && !facultyInfo) {
    const filteredList = facultyList.filter(f => 
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      f.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="faculty-dashboard">
        <div className="page-header">
          <div className="header-left">
            <h1 className="page-title">Faculty Directory</h1>
            <p className="page-subtitle">Manage university faculty members</p>
          </div>
        </div>

        <div className="faculty-navigation" style={{marginBottom: '20px'}}>
           <input 
             type="text" 
             placeholder="Search faculty by name or department..." 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             style={{padding: '12px', width: '100%', border: '2px solid #e8eef5', borderRadius: '12px', fontSize:'15px'}}
           />
        </div>

        <div className="faculty-grid">
          {filteredList.map((fac) => (
            <div key={fac.id} className="faculty-card" style={{animation: 'none'}}>
              <div className="card-header-faculty">
                <div style={{fontSize: '30px', background:'#e3f2fd', width:'60px', height:'60px', display:'flex', alignItems:'center', justifyContent:'center', borderRadius:'50%'}}>
                    {fac.image || '👨‍🏫'}
                </div>
                <span className="badge-count" style={{background: '#f8f9fa', color: '#666', border:'1px solid #ddd'}}>
                    {fac.employeeId}
                </span>
              </div>
              <h3 className="course-title-faculty" style={{marginBottom: '5px'}}>{fac.name}</h3>
              <p style={{color: '#666', fontSize: '14px', marginBottom: '15px'}}>{fac.designation} • {fac.department}</p>
              
              <button 
                className="course-action-btn primary"
                style={{width:'100%'}}
                onClick={() => loadFacultyData(fac.employeeId)}
              >
                View Dashboard
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: FACULTY DASHBOARD (Individual View)
  // ==========================================
  // (Used by Faculty logged in, OR Admin viewing a specific profile)
  
  if (!facultyInfo) return <div style={{padding:'20px'}}>No faculty profile loaded.</div>;

  return (
    <div className="faculty-dashboard">
      {/* Admin Back Button */}
      {isAdmin && (
        <button 
          onClick={handleBackToDirectory}
          style={{
              marginBottom: '20px', 
              padding: '10px 20px', 
              border: 'none', 
              background: '#e3f2fd', 
              color: '#4a7ba7',
              borderRadius: '8px', 
              cursor: 'pointer',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
          }}
        >
          ← Back to Directory
        </button>
      )}

      <div className="faculty-header">
        <div className="faculty-profile-section">
          <div className="faculty-avatar-large">👨‍🏫</div>
          <div className="faculty-info-header">
            <h1 className="faculty-name">{facultyInfo.name}</h1>
            <p className="faculty-designation">{facultyInfo.designation}</p>
            <p className="faculty-department">{facultyInfo.department} Department</p>
            <span className="faculty-id">{facultyInfo.employeeId}</span>
          </div>
        </div>
        
        {/* Only show Quick Actions to the actual Faculty (not Admin viewer) */}
        {isFaculty && (
            <div className="faculty-quick-actions">
            <button className="quick-action-btn">
                <span className="action-icon">📝</span>
                <span>Upload Material</span>
            </button>
            <button className="quick-action-btn">
                <span className="action-icon">📊</span>
                <span>Grade Assignments</span>
            </button>
            </div>
        )}
      </div>

      <div className="faculty-stats-row">
        <div className="faculty-stat-card">
          <div className="stat-icon-faculty" style={{ background: '#4a7ba7' }}>📚</div>
          <div className="stat-content-faculty">
            <span className="stat-label-faculty">Active Courses</span>
            <span className="stat-value-faculty">{courses.length}</span>
          </div>
        </div>
        <div className="faculty-stat-card">
          <div className="stat-icon-faculty" style={{ background: '#5089c6' }}>👥</div>
          <div className="stat-content-faculty">
            <span className="stat-label-faculty">Total Students</span>
            <span className="stat-value-faculty">{courses.reduce((acc, c) => acc + (c.students || 0), 0)}</span>
          </div>
        </div>
        {/* Mock Stats for visual completeness */}
        <div className="faculty-stat-card">
          <div className="stat-icon-faculty" style={{ background: '#f5b041' }}>📋</div>
          <div className="stat-content-faculty">
            <span className="stat-label-faculty">Pending Queries</span>
            <span className="stat-value-faculty">2</span>
          </div>
        </div>
      </div>

      <div className="faculty-navigation">
        <button className={`nav-tab ${selectedView === 'overview' ? 'active' : ''}`} onClick={() => setSelectedView('overview')}>Overview</button>
        <button className={`nav-tab ${selectedView === 'courses' ? 'active' : ''}`} onClick={() => setSelectedView('courses')}>My Courses</button>
        <button className={`nav-tab ${selectedView === 'schedule' ? 'active' : ''}`} onClick={() => setSelectedView('schedule')}>Schedule</button>
        <button className={`nav-tab ${selectedView === 'queries' ? 'active' : ''}`} onClick={() => setSelectedView('queries')}>Student Queries</button>
      </div>

      {selectedView === 'overview' && (
        <div className="overview-section">
           <div className="faculty-info-card">
            <h3 className="section-title-faculty">Faculty Information</h3>
            <div className="info-grid-faculty">
              <div className="info-item-faculty">
                <span className="info-label-faculty">Email</span>
                <span className="info-value-faculty">{facultyInfo.email}</span>
              </div>
              <div className="info-item-faculty">
                <span className="info-label-faculty">Phone</span>
                <span className="info-value-faculty">{facultyInfo.phone}</span>
              </div>
              <div className="info-item-faculty">
                <span className="info-label-faculty">Office</span>
                <span className="info-value-faculty">{facultyInfo.officeRoom}</span>
              </div>
              <div className="info-item-faculty">
                <span className="info-label-faculty">Specialization</span>
                <span className="info-value-faculty">{facultyInfo.specialization}</span>
              </div>
            </div>
          </div>
          <div style={{marginTop: '20px'}}>
             {/* Reusing existing Recent Activity UI logic */}
             <div className="faculty-card activities-card">
                <div className="card-header-faculty"><h3 className="card-title-faculty">Recent Activities</h3></div>
                <div className="activities-list">
                    {recentActivities.map((act, i) => (
                        <div key={i} className="activity-item-faculty">
                            <div className="activity-content-faculty">
                                <p className="activity-text">{act.action}</p>
                                <span className="activity-time">{act.time}</span>
                            </div>
                        </div>
                    ))}
                </div>
             </div>
          </div>
        </div>
      )}

      {selectedView === 'courses' && (
        <div className="courses-section">
          {courses.length === 0 ? <p style={{textAlign:'center', color:'#666'}}>No courses found.</p> : (
            <div className="courses-grid-faculty">
                {courses.map(course => (
                    <div key={course.id} className="course-card-faculty">
                        <div className="course-card-header">
                            <div className="course-code-badge">{course.id}</div>
                            <span className="course-credits">{course.credits} Credits</span>
                        </div>
                        <h3 className="course-title-faculty">{course.name}</h3>
                        <p style={{fontSize:'13px', color:'#666', marginBottom:'15px'}}>Semester {course.semester} • {course.students} Students</p>
                        <div className="course-progress-section">
                            <div className="progress-bar-faculty">
                                <div className="progress-fill-faculty" style={{width: `${course.progress}%`}}></div>
                            </div>
                            <span style={{fontSize:'12px', color:'#4a7ba7'}}>{course.progress}% Complete</span>
                        </div>
                        <div className="course-actions">
                            <button className="course-action-btn primary" onClick={() => handleViewCourse(course)}>Details</button>
                        </div>
                    </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Placeholders for Schedule and Queries (Static for now) */}
      {selectedView === 'schedule' && (
          <div className="schedule-section">
              <div className="week-schedule">
                  {weekSchedule.map((day, i) => (
                      <div key={i} className="day-schedule">
                          <h3 className="day-name">{day.day}</h3>
                          {day.slots.map((slot, j) => (
                              <div key={j} className="schedule-slot">
                                  <span className="slot-time">{slot.time}</span>
                                  <span className="slot-course">{slot.course}</span>
                                  <span className="slot-meta-item">{slot.room}</span>
                              </div>
                          ))}
                      </div>
                  ))}
              </div>
          </div>
      )}

      {selectedView === 'queries' && (
          <div className="queries-section">
              <div className="queries-list">
                  {studentQueries.map((q, i) => (
                      <div key={i} className={`query-card ${q.status}`}>
                          <div className="query-header">
                              <h4>{q.student}</h4>
                              <span className={`query-status-badge ${q.status}`}>{q.status}</span>
                          </div>
                          <p>{q.query}</p>
                          <small>{q.time} • {q.course}</small>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Modal Reused */}
      {selectedCourse && (
        <div className="modal-overlay-faculty" onClick={closeModal}>
            <div className="modal-content-faculty">
                <h2>{selectedCourse.name}</h2>
                <button onClick={closeModal}>Close</button>
            </div>
        </div>
      )}
    </div>
  );
}

export default FacultyDashboard;