import React, { useState, useEffect } from 'react';
import './StudentInfo.css';

function StudentInfo({ user }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false); // New state to track Edit mode
  
  // Data State
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    program: '',
    semester: '',
    cgpa: '',
    enrollmentDate: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Initial Fetch
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    fetch('http://127.0.0.1:5000/api/students')
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => {
        setStudents(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching students:', error);
        setError('Failed to load student data');
        setLoading(false);
      });
  };

  // Filter Logic
  const filteredStudents = students.filter(student => {
    if (user && user.role === 'student') {
      return student.id === user.student_id; 
    }
    return (
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.program.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleViewDetails = (student) => {
    setSelectedStudent(student);
  };

  // --- DELETE HANDLER ---
  const handleDelete = async (studentId) => {
    if (!window.confirm(`Are you sure you want to delete student ${studentId}?`)) return;

    try {
        const response = await fetch(`http://127.0.0.1:5000/api/students/${studentId}`, {
            method: 'DELETE',
        });

        if (response.ok) {
            alert("Student deleted successfully");
            fetchStudents(); // Refresh list
        } else {
            alert("Failed to delete student");
        }
    } catch (err) {
        console.error("Error deleting student:", err);
        alert("Error deleting student");
    }
  };

  // --- OPEN ADD MODAL ---
  const openAddModal = () => {
      setIsEditing(false);
      setFormData({
        id: '', name: '', email: '', phone: '', program: '', semester: '', cgpa: '', enrollmentDate: ''
      });
      setShowModal(true);
  };

  // --- OPEN EDIT MODAL ---
  const openEditModal = (student) => {
      setIsEditing(true);
      setFormData({
        id: student.id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        program: student.program,
        semester: student.semester,
        cgpa: student.cgpa,
        enrollmentDate: student.enrollmentDate
      });
      setShowModal(true);
  };

  const closeModal = () => {
    setSelectedStudent(null);
    setShowModal(false);
  };

  // --- HANDLE FORM SUBMIT (ADD OR UPDATE) ---
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const url = isEditing 
        ? `http://127.0.0.1:5000/api/students/${formData.id}` 
        : 'http://127.0.0.1:5000/api/students';
    
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
        });

        if (response.ok) {
            alert(isEditing ? "Student updated successfully!" : "Student added successfully!");
            await fetchStudents();
            closeModal();
        } else {
            const data = await response.json();
            alert(data.error || "Operation failed.");
        }
    } catch (err) {
        console.error("Error saving student:", err);
        alert("Network error occurred.");
    } finally {
        setSubmitting(false);
    }
  };

  // Helper to handle input changes
  const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading) return <div className="student-info" style={{padding: '40px', textAlign: 'center'}}><h2>Loading Students...</h2></div>;
  if (error) return <div className="student-info" style={{padding: '40px', textAlign: 'center', color: 'red'}}><h2>{error}</h2></div>;

  const isStudent = user && user.role === 'student';

  return (
    <div className="student-info">
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">{isStudent ? 'My Profile' : 'Student Information'}</h1>
          <p className="page-subtitle">{isStudent ? 'View your academic details' : 'Manage and view student records'}</p>
        </div>
        
        {!isStudent && (
          <button className="add-student-btn" onClick={openAddModal}>
            <span className="btn-icon">➕</span>
            <span>Add New Student</span>
          </button>
        )}
      </div>

      {/* Stats Bar (Hidden for Students) */}
      {!isStudent && (
        <div className="student-stats-bar">
          <div className="stat-item">
            <span className="stat-icon">👥</span>
            <div className="stat-details">
              <span className="stat-label">Total Students</span>
              <span className="stat-number">{students.length}</span>
            </div>
          </div>
          {/* ... other stats ... */}
        </div>
      )}

      {/* Search Bar (Hidden for Students) */}
      {!isStudent && (
        <div className="search-section">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by name, ID, or program..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      )}

      <div className="students-grid">
        {filteredStudents.map((student, index) => (
          <div 
            key={student.id} 
            className="student-card"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="student-card-header">
              <div className="student-avatar">
                <span className="avatar-emoji">{student.image}</span>
              </div>
              <span className={`status-badge ${student.status.toLowerCase()}`}>
                {student.status}
              </span>
            </div>

            <div className="student-card-body">
              <h3 className="student-name">{student.name}</h3>
              <p className="student-id">{student.id}</p>

              <div className="student-info-grid">
                <div className="info-item">
                  <span className="info-icon">📧</span>
                  <span className="info-text">{student.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-icon">📱</span>
                  <span className="info-text">{student.phone}</span>
                </div>
                <div className="info-item">
                  <span className="info-icon">📚</span>
                  <span className="info-text">{student.program}</span>
                </div>
              </div>

              <div className="cgpa-section">
                <div className="cgpa-label">CGPA</div>
                <div className="cgpa-value">{student.cgpa}</div>
                <div className="cgpa-bar">
                  <div 
                    className="cgpa-fill" 
                    style={{ width: `${(parseFloat(student.cgpa) / 4) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="student-card-footer">
              <button 
                className="view-details-btn"
                onClick={() => handleViewDetails(student)}
              >
                View Details
              </button>
              
              {/* Only show Edit/Delete to Admins/Faculty */}
              {!isStudent && (
                <>
                  <button className="edit-btn" onClick={() => openEditModal(student)}>✏️</button>
                  <button className="delete-btn" onClick={() => handleDelete(student.id)}>🗑️</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* STUDENT DETAILS MODAL (View Only) */}
      {selectedStudent && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Student Details</h2>
              <button className="close-modal-btn" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body">
               <div className="modal-student-header">
                  <div className="modal-avatar">{selectedStudent.image}</div>
                  <div className="modal-student-info">
                    <h3>{selectedStudent.name}</h3>
                    <p>{selectedStudent.id}</p>
                  </div>
               </div>
               <div className="details-grid">
                  <div className="detail-item"><label>Email</label><p>{selectedStudent.email}</p></div>
                  <div className="detail-item"><label>Phone</label><p>{selectedStudent.phone}</p></div>
                  <div className="detail-item"><label>Program</label><p>{selectedStudent.program}</p></div>
                  <div className="detail-item"><label>Semester</label><p>{selectedStudent.semester}</p></div>
               </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{isEditing ? 'Edit Student' : 'Add New Student'}</h2>
              <button className="close-modal-btn" onClick={closeModal}>✕</button>
            </div>
            
            <div className="modal-body">
              <form className="add-student-form" onSubmit={handleFormSubmit}>
                 <div className="form-row">
                    <div className="form-group">
                        <label>Student ID *</label>
                        <input 
                            name="id" type="text" placeholder="e.g. ST005" 
                            value={formData.id} onChange={handleInputChange} required 
                            disabled={isEditing} // ID cannot be changed in Edit mode
                        />
                    </div>
                    <div className="form-group">
                        <label>Full Name *</label>
                        <input 
                            name="name" type="text" placeholder="John Doe"
                            value={formData.name} onChange={handleInputChange} required 
                        />
                    </div>
                 </div>

                 <div className="form-row">
                    <div className="form-group">
                        <label>Email *</label>
                        <input 
                            name="email" type="email" placeholder="student@test.com"
                            value={formData.email} onChange={handleInputChange} required
                        />
                    </div>
                    <div className="form-group">
                        <label>Phone</label>
                        <input 
                            name="phone" type="text" placeholder="+92 300..."
                            value={formData.phone} onChange={handleInputChange}
                        />
                    </div>
                 </div>

                 <div className="form-row">
                    <div className="form-group">
                        <label>Program *</label>
                        <select name="program" value={formData.program} onChange={handleInputChange} required>
                            <option value="">Select Program</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Software Engineering">Software Engineering</option>
                            <option value="Artificial Intelligence">Artificial Intelligence</option>
                            <option value="Data Science">Data Science</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Semester</label>
                        <input 
                            name="semester" type="text" placeholder="e.g. 1st"
                            value={formData.semester} onChange={handleInputChange}
                        />
                    </div>
                 </div>

                 <div className="form-row">
                    <div className="form-group">
                        <label>CGPA</label>
                        <input 
                            name="cgpa" type="number" step="0.01" min="0" max="4"
                            value={formData.cgpa} onChange={handleInputChange}
                        />
                    </div>
                    <div className="form-group">
                        <label>Enrollment Date</label>
                        <input 
                            name="enrollmentDate" type="date"
                            value={formData.enrollmentDate} onChange={handleInputChange}
                        />
                    </div>
                 </div>

                 <div className="modal-footer" style={{marginTop:'20px', padding:0, borderTop:'none'}}>
                    <button type="button" className="modal-btn secondary" onClick={closeModal} disabled={submitting}>Cancel</button>
                    <button type="submit" className="modal-btn primary" disabled={submitting}>
                        {submitting ? 'Saving...' : (isEditing ? 'Update Student' : 'Add Student')}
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

export default StudentInfo;