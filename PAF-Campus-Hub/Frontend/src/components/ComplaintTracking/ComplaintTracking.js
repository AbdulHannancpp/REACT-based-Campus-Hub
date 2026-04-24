import React, { useState, useEffect } from 'react';
import './ComplaintTracking.css';

function ComplaintTracking({ user }) {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Data State
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Maintenance');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Initial Fetch
  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = () => {
    fetch('http://127.0.0.1:5000/api/complaints')
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => {
        setComplaints(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching complaints:', error);
        setError('Failed to load complaints');
        setLoading(false);
      });
  };

  const categories = ['all', 'Maintenance', 'Equipment', 'IT Services', 'Furniture', 'Facilities', 'Electrical'];
  const formCategories = ['Maintenance', 'Equipment', 'IT Services', 'Furniture', 'Facilities', 'Electrical'];
  const statusFilter = 'all'; // Simplified for this view
  const priorityFilter = 'all';

  // Role Checks
  const isAdmin = user && user.role === 'admin';
  const isStandardUser = !isAdmin;

  // Filter Logic
  const filteredComplaints = complaints.filter(complaint => {
    // 1. Privacy Filter
    if (isStandardUser) {
      // Check for Student ID
      if (user.role === 'student' && user.student_id) {
          if (complaint.studentId !== user.student_id) return false;
      }
      // Check for Faculty/Employee ID
      else if (user.role === 'faculty' && user.employee_id) {
          // Backend sends ID in 'studentId' field for compatibility, check against that
          if (complaint.studentId !== user.employee_id) return false;
      }
      else {
          return false; // If no ID found, hide everything
      }
    }

    // 2. Search & Dropdowns
    const matchesSearch = complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         complaint.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (complaint.submittedBy && complaint.submittedBy.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         complaint.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedFilter === 'all' || complaint.category === selectedFilter;

    return matchesSearch && matchesCategory;
  });

  // Stats Logic
  const totalComplaints = complaints.length;
  const openComplaints = complaints.filter(c => c.status === 'Open').length;
  const inProgressComplaints = complaints.filter(c => c.status === 'In Progress').length;
  const resolvedComplaints = complaints.filter(c => c.status === 'Resolved').length;
  const highPriorityComplaints = complaints.filter(c => c.priority === 'High').length;

  const handleViewComplaint = (complaint) => setSelectedComplaint(complaint);
  
  const closeModal = () => {
    setSelectedComplaint(null);
    setShowCreateModal(false);
    setNewTitle('');
    setNewLocation('');
    setNewDescription('');
    setNewCategory('Maintenance');
    setNewPriority('Medium');
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    if (!newTitle || !newLocation || !newDescription) {
      alert("Please fill in all required fields");
      return;
    }

    setSubmitting(true);
    
    // Construct payload based on user role
    const payload = {
        title: newTitle,
        category: newCategory,
        priority: newPriority,
        location: newLocation,
        description: newDescription
    };

    if (user.role === 'student') {
        payload.studentId = user.student_id;
    } else if (user.role === 'faculty') {
        payload.employeeId = user.employee_id;
    }

    try {
      const response = await fetch('http://127.0.0.1:5000/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        await fetchComplaints();
        closeModal();
      } else {
        alert("Failed to submit complaint. Please try again.");
      }
    } catch (err) {
      console.error("Error submitting complaint:", err);
      alert("Error submitting complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Open': return 'status-open';
      case 'In Progress': return 'status-progress';
      case 'Resolved': return 'status-resolved';
      default: return '';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return '';
    }
  };

  if (loading) return <div className="complaint-tracking" style={{padding: '40px', textAlign: 'center'}}><h2>Loading Complaints...</h2></div>;
  if (error) return <div className="complaint-tracking" style={{padding: '40px', textAlign: 'center', color: 'red'}}><h2>{error}</h2></div>;

  return (
    <div className="complaint-tracking">
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">{isStandardUser ? 'My Complaints' : 'Complaint Tracking'}</h1>
          <p className="page-subtitle">{isStandardUser ? 'Track status of your reported issues' : 'Submit and track complaints efficiently'}</p>
        </div>
        
        <button className="create-complaint-btn" onClick={() => setShowCreateModal(true)}>
          <span className="btn-icon">➕</span>
          <span>Submit Complaint</span>
        </button>
      </div>

      {isAdmin && (
        <div className="complaint-stats-grid">
           {/* ... Stats cards (keep same as before) ... */}
           {/* Included explicitly for completeness */}
          <div className="complaint-stat-card">
            <div className="stat-icon-complaint" style={{ background: 'var(--primary-blue)' }}>📋</div>
            <div className="stat-content-complaint">
              <span className="stat-label-complaint">Total Complaints</span>
              <span className="stat-value-complaint">{totalComplaints}</span>
            </div>
          </div>
          <div className="complaint-stat-card">
            <div className="stat-icon-complaint" style={{ background: '#e74c3c' }}>📝</div>
            <div className="stat-content-complaint">
              <span className="stat-label-complaint">Open</span>
              <span className="stat-value-complaint">{openComplaints}</span>
            </div>
          </div>
          <div className="complaint-stat-card">
            <div className="stat-icon-complaint" style={{ background: 'var(--accent-yellow)' }}>⏳</div>
            <div className="stat-content-complaint">
              <span className="stat-label-complaint">In Progress</span>
              <span className="stat-value-complaint">{inProgressComplaints}</span>
            </div>
          </div>
          <div className="complaint-stat-card">
            <div className="stat-icon-complaint" style={{ background: '#27ae60' }}>✅</div>
            <div className="stat-content-complaint">
              <span className="stat-label-complaint">Resolved</span>
              <span className="stat-value-complaint">{resolvedComplaints}</span>
            </div>
          </div>
        </div>
      )}

      <div className="complaint-controls">
        <div className="search-bar-complaint">
          <span className="search-icon-complaint">🔍</span>
          <input
            type="text"
            placeholder="Search complaints..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input-complaint"
          />
        </div>

        {isAdmin && (
          <div className="filter-section">
            <div className="filter-group">
              <label className="filter-label">Category:</label>
              <div className="category-filters-complaint">
                {categories.map((category) => (
                  <button
                    key={category}
                    className={`category-btn-complaint ${selectedFilter === category ? 'active' : ''}`}
                    onClick={() => setSelectedFilter(category)}
                  >
                    {category === 'all' ? 'All' : category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="complaints-grid">
        {filteredComplaints.length > 0 ? (
          filteredComplaints.map((complaint, index) => (
            <div key={complaint.id} className="complaint-card" style={{ animationDelay: `${index * 0.05}s` }}>
              <div className="complaint-card-header">
                <div className="complaint-header-left">
                  <h3 className="complaint-title">{complaint.title}</h3>
                  <p className="complaint-id">{complaint.id}</p>
                </div>
                <div className="complaint-header-badges">
                  <span className={`status-badge ${getStatusColor(complaint.status)}`}>{complaint.status}</span>
                  <span className={`priority-badge ${getPriorityColor(complaint.priority)}`}>{complaint.priority}</span>
                </div>
              </div>

              <div className="complaint-card-body">
                <div className="complaint-detail-row">
                  <span className="detail-icon">📍</span>
                  <span className="detail-text">{complaint.location}</span>
                </div>
                {/* Show Submitted By for Admins OR if viewing own list */}
                <div className="complaint-detail-row">
                    <span className="detail-icon">👤</span>
                    <span className="detail-text">
                        {complaint.submittedBy} {complaint.studentId !== "N/A" ? `(${complaint.studentId})` : ''}
                    </span>
                </div>
                <div className="complaint-detail-row">
                  <span className="detail-icon">📅</span>
                  <span className="detail-text">{new Date(complaint.dateSubmitted).toLocaleDateString()}</span>
                </div>
                
                <div className="complaint-category-tag">
                  <span className="category-icon">🏷️</span>
                  {complaint.category}
                </div>

                <p className="complaint-description-preview">
                  {complaint.description.length > 80 ? complaint.description.substring(0, 80) + '...' : complaint.description}
                </p>
              </div>

              <div className="complaint-card-footer">
                <button className="complaint-action-btn view-btn" onClick={() => handleViewComplaint(complaint)}>
                  <span className="btn-icon-small">👁️</span>View Details
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-complaints-found" style={{gridColumn: '1 / -1'}}>
            <span className="no-complaints-icon">📭</span>
            <h3>No complaints found</h3>
            <p>{isStandardUser ? "You haven't submitted any complaints yet." : "No records found."}</p>
          </div>
        )}
      </div>

      {/* VIEW DETAILS MODAL */}
      {selectedComplaint && (
        <div className="modal-overlay-complaint" onClick={closeModal}>
          <div className="modal-content-complaint" onClick={(e) => e.stopPropagation()}>
             <div className="modal-header-complaint">
                <h2>{selectedComplaint.title}</h2>
                <button className="close-modal-btn-complaint" onClick={closeModal}>✕</button>
             </div>
             <div className="modal-body-complaint">
                <p><strong>Description:</strong></p>
                <p className="complaint-description-modal">{selectedComplaint.description}</p>
                <p><strong>Location:</strong> {selectedComplaint.location}</p>
                
                <div className="complaint-info-section">
                    <h4>Status Updates</h4>
                    <div className="complaint-timeline">
                        {selectedComplaint.updates && selectedComplaint.updates.length > 0 ? (
                           selectedComplaint.updates.map((u, i) => (
                            <div key={i} className="timeline-item">
                                <p>{u.message} <small style={{color:'#666'}}>({u.user})</small></p>
                                <small>{new Date(u.date).toLocaleString()}</small>
                            </div>
                           ))
                        ) : <p style={{color:'#999'}}>No updates yet.</p>}
                    </div>
                </div>
             </div>
             <div className="modal-footer-complaint">
                <button className="modal-btn-complaint secondary" onClick={closeModal}>Close</button>
             </div>
          </div>
        </div>
      )}

      {/* CREATE COMPLAINT MODAL */}
      {showCreateModal && (
        <div className="modal-overlay-complaint" onClick={closeModal}>
          <div className="modal-content-complaint" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-complaint">
              <h2>Submit New Complaint</h2>
              <button className="close-modal-btn-complaint" onClick={closeModal}>✕</button>
            </div>
            
            <div className="modal-body-complaint">
               <form className="create-complaint-form" onSubmit={handleSubmitComplaint}>
                  <div className="form-group-complaint">
                      <label>Title *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. WiFi not connecting in Library" 
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        required 
                        style={{width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '5px', border: '1px solid #ddd'}}
                      />
                  </div>

                  <div className="form-row" style={{display:'flex', gap:'15px', marginBottom:'15px'}}>
                      <div style={{flex:1}}>
                        <label style={{display:'block', marginBottom:'5px'}}>Category</label>
                        <select 
                          value={newCategory} 
                          onChange={(e) => setNewCategory(e.target.value)}
                          style={{width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd'}}
                        >
                           {formCategories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div style={{flex:1}}>
                        <label style={{display:'block', marginBottom:'5px'}}>Priority</label>
                        <select 
                          value={newPriority} 
                          onChange={(e) => setNewPriority(e.target.value)}
                          style={{width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd'}}
                        >
                           <option value="Low">Low</option>
                           <option value="Medium">Medium</option>
                           <option value="High">High</option>
                        </select>
                      </div>
                  </div>

                  <div className="form-group-complaint">
                      <label>Location *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Lab 3, Row 2" 
                        value={newLocation}
                        onChange={(e) => setNewLocation(e.target.value)}
                        required
                        style={{width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '5px', border: '1px solid #ddd'}}
                      />
                  </div>

                  <div className="form-group-complaint">
                      <label>Description *</label>
                      <textarea 
                        rows="4" 
                        placeholder="Describe the issue in detail..."
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        required
                        style={{width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd'}}
                      ></textarea>
                  </div>

                  <div className="modal-footer-complaint" style={{paddingTop: '20px', borderTop: '1px solid #eee'}}>
                    <button type="button" className="modal-btn-complaint secondary" onClick={closeModal} disabled={submitting}>Cancel</button>
                    <button type="submit" className="modal-btn-complaint primary" disabled={submitting}>
                      {submitting ? 'Submitting...' : 'Submit Complaint'}
                    </button>
                  </div>
               </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ComplaintTracking;