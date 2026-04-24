import React, { useState, useEffect } from 'react';
import './HostelAllocation.css';

function HostelAllocation({ user }) {
  const [selectedHostel, setSelectedHostel] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showAllocationModal, setShowAllocationModal] = useState(false);

  // Data State
  const [hostels, setHostels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]); // NEW: Need students for the dropdown
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State for Allocation
  const [allocRoomId, setAllocRoomId] = useState('');
  const [allocStudentId, setAllocStudentId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch Data (Hostels + Students)
  const fetchData = async () => {
    try {
      const [hostelRes, studentRes] = await Promise.all([
        fetch('http://127.0.0.1:5000/api/hostels'),
        fetch('http://127.0.0.1:5000/api/students')
      ]);

      if (!hostelRes.ok || !studentRes.ok) throw new Error('Failed to fetch data');

      const hostelData = await hostelRes.json();
      const studentData = await studentRes.json();

      setHostels(hostelData.hostels);
      setRooms(hostelData.rooms);
      setStudents(studentData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- HANDLE ALLOCATE SUBMIT ---
  const handleAllocateSubmit = async (e) => {
    e.preventDefault();
    if (!allocRoomId || !allocStudentId) {
      alert("Please select both a room and a student.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('http://127.0.0.1:5000/api/hostels/allocate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomID: allocRoomId,
          studentID: allocStudentId
        }),
      });

      if (response.ok) {
        alert("Room allocated successfully!");
        fetchData(); // Refresh UI
        closeModal();
      } else {
        const data = await response.json();
        alert(data.error || "Allocation failed.");
      }
    } catch (err) {
      console.error("Error allocating room:", err);
      alert("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  // --- STUDENT VIEW LOGIC ---
  const isStudent = user && user.role === 'student';
  const myRoom = isStudent ? rooms.find(r => r.students && r.students.includes(user.name)) : null;

  // --- ADMIN/FILTER LOGIC ---
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.hostel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesHostel = selectedHostel === 'all' || room.hostel === selectedHostel;
    return matchesSearch && matchesHostel;
  });

  // Filter only AVAILABLE rooms for the dropdown
  const availableRooms = rooms.filter(r => r.status === 'Available');

  const totalRooms = hostels.reduce((sum, h) => sum + h.totalRooms, 0);
  const totalOccupied = hostels.reduce((sum, h) => sum + h.occupied, 0);
  const totalAvailable = totalRooms - totalOccupied;
  const occupancyRate = totalRooms > 0 ? ((totalOccupied / totalRooms) * 100).toFixed(1) : 0;

  const handleViewRoom = (room) => {
    setSelectedRoom(room);
  };

  const closeModal = () => {
    setSelectedRoom(null);
    setShowAllocationModal(false);
    setAllocRoomId('');
    setAllocStudentId('');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available': return 'available';
      case 'Occupied': return 'occupied';
      case 'Partially Occupied': return 'partial';
      default: return '';
    }
  };

  if (loading) return <div className="hostel-allocation" style={{padding: '40px', textAlign: 'center'}}><h2>Loading Hostel Data...</h2></div>;
  if (error) return <div className="hostel-allocation" style={{padding: '40px', textAlign: 'center', color: 'red'}}><h2>{error}</h2></div>;

  // ==========================
  // RENDER: STUDENT VIEW
  // ==========================
  if (isStudent) {
    return (
      <div className="hostel-allocation">
        <div className="page-header">
          <h1 className="page-title">My Hostel Status</h1>
          <p className="page-subtitle">View your room allocation details</p>
        </div>

        {myRoom ? (
          <div className="rooms-grid">
            <div className={`room-card ${getStatusColor(myRoom.status)}`}>
              <div className="room-card-header">
                <div className="room-number">
                  <span className="room-icon">🏠</span>
                  <span className="room-id">{myRoom.id}</span>
                </div>
                <span className="room-status-badge occupied">Assigned to You</span>
              </div>

              <div className="room-details">
                <div className="room-info-item">
                  <span className="info-icon-hostel">🏢</span>
                  <span className="info-text-hostel">{myRoom.hostel}</span>
                </div>
                <div className="room-info-item">
                  <span className="info-icon-hostel">📍</span>
                  <span className="info-text-hostel">{myRoom.floor}</span>
                </div>
                <div className="room-info-item">
                  <span className="info-icon-hostel">🛏️</span>
                  <span className="info-text-hostel">{myRoom.type} Room</span>
                </div>
                <div className="room-info-item">
                  <span className="info-icon-hostel">💰</span>
                  <span className="info-text-hostel">PKR {myRoom.rent.toLocaleString()}/month</span>
                </div>
              </div>

              <div className="room-occupancy">
                <div className="occupancy-header">
                  <span>Occupancy</span>
                  <span className="occupancy-count">{myRoom.occupied}/{myRoom.capacity}</span>
                </div>
                <div className="occupancy-bar">
                  <div 
                    className="occupancy-fill"
                    style={{ width: `${(myRoom.occupied / myRoom.capacity) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div style={{marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '10px'}}>
                 <h4 style={{fontSize: '14px', marginBottom: '10px', color: '#666'}}>Roommates</h4>
                 {myRoom.students.map((st, idx) => (
                    <div key={idx} style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px'}}>
                        <span>👤</span>
                        <span style={{fontWeight: st === user.name ? 'bold' : 'normal'}}>
                            {st} {st === user.name ? '(You)' : ''}
                        </span>
                    </div>
                 ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="no-rooms-found">
            <span className="no-rooms-icon">⛺</span>
            <h3>No Room Allocated</h3>
            <p>You have not been assigned a hostel room yet.</p>
            <p>Please contact the admin office to request allocation.</p>
          </div>
        )}
      </div>
    );
  }

  // ==========================
  // RENDER: ADMIN VIEW
  // ==========================
  return (
    <div className="hostel-allocation">
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Hostel Allocation</h1>
          <p className="page-subtitle">Manage room assignments and occupancy</p>
        </div>
        <button className="allocate-btn" onClick={() => setShowAllocationModal(true)}>
          <span className="btn-icon">🏠</span>
          <span>Allocate Room</span>
        </button>
      </div>

      <div className="hostel-stats-grid">
        <div className="hostel-stat-card" style={{ animationDelay: '0.1s' }}>
          <div className="stat-icon-hostel" style={{ background: '#4a7ba7' }}>
            🏢
          </div>
          <div className="stat-content-hostel">
            <span className="stat-label-hostel">Total Rooms</span>
            <span className="stat-value-hostel">{totalRooms}</span>
          </div>
          <div className="stat-decorator"></div>
        </div>

        <div className="hostel-stat-card" style={{ animationDelay: '0.2s' }}>
          <div className="stat-icon-hostel" style={{ background: '#e67e4d' }}>
            🔴
          </div>
          <div className="stat-content-hostel">
            <span className="stat-label-hostel">Occupied</span>
            <span className="stat-value-hostel">{totalOccupied}</span>
          </div>
          <div className="stat-decorator"></div>
        </div>

        <div className="hostel-stat-card" style={{ animationDelay: '0.3s' }}>
          <div className="stat-icon-hostel" style={{ background: '#4caf50' }}>
            ✅
          </div>
          <div className="stat-content-hostel">
            <span className="stat-label-hostel">Available</span>
            <span className="stat-value-hostel">{totalAvailable}</span>
          </div>
          <div className="stat-decorator"></div>
        </div>

        <div className="hostel-stat-card" style={{ animationDelay: '0.4s' }}>
          <div className="stat-icon-hostel" style={{ background: '#f5b041' }}>
            📊
          </div>
          <div className="stat-content-hostel">
            <span className="stat-label-hostel">Occupancy Rate</span>
            <span className="stat-value-hostel">{occupancyRate}%</span>
          </div>
          <div className="stat-decorator"></div>
        </div>
      </div>

      <div className="hostels-overview">
        <h2 className="section-title">Hostels Overview</h2>
        <div className="hostels-grid">
          {hostels.map((hostel, index) => (
            <div 
              key={hostel.id} 
              className="hostel-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="hostel-card-header">
                <div className="hostel-icon">🏢</div>
                <span className={`hostel-type-badge ${hostel.type.toLowerCase()}`}>
                  {hostel.type}
                </span>
              </div>
              <h3 className="hostel-name">{hostel.name}</h3>
              
              <div className="hostel-stats-row">
                <div className="hostel-mini-stat">
                  <span className="mini-stat-label">Total</span>
                  <span className="mini-stat-value">{hostel.totalRooms}</span>
                </div>
                <div className="hostel-mini-stat">
                  <span className="mini-stat-label">Occupied</span>
                  <span className="mini-stat-value occupied">{hostel.occupied}</span>
                </div>
                <div className="hostel-mini-stat">
                  <span className="mini-stat-label">Available</span>
                  <span className="mini-stat-value available">{hostel.available}</span>
                </div>
              </div>

              <div className="hostel-progress-bar">
                <div 
                  className="hostel-progress-fill"
                  style={{ width: `${(hostel.occupied / hostel.totalRooms) * 100}%` }}
                ></div>
              </div>
              <p className="hostel-occupancy-text">
                {((hostel.occupied / hostel.totalRooms) * 100).toFixed(1)}% Occupied
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rooms-section">
        <div className="rooms-header">
          <h2 className="section-title">Room Details</h2>
          <div className="rooms-controls">
            <div className="search-bar-hostel">
              <span className="search-icon-hostel">🔍</span>
              <input
                type="text"
                placeholder="Search by room ID or hostel..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input-hostel"
              />
            </div>
            <select 
              className="hostel-filter"
              value={selectedHostel}
              onChange={(e) => setSelectedHostel(e.target.value)}
            >
              <option value="all">All Hostels</option>
              {hostels.map(h => (
                <option key={h.id} value={h.name}>{h.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="rooms-grid">
          {filteredRooms.map((room, index) => (
            <div 
              key={room.id} 
              className={`room-card ${getStatusColor(room.status)}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="room-card-header">
                <div className="room-number">
                  <span className="room-icon">🚪</span>
                  <span className="room-id">{room.id}</span>
                </div>
                <span className={`room-status-badge ${getStatusColor(room.status)}`}>
                  {room.status}
                </span>
              </div>

              <div className="room-details">
                <div className="room-info-item">
                  <span className="info-icon-hostel">🏢</span>
                  <span className="info-text-hostel">{room.hostel}</span>
                </div>
                <div className="room-info-item">
                  <span className="info-icon-hostel">📍</span>
                  <span className="info-text-hostel">{room.floor}</span>
                </div>
                <div className="room-info-item">
                  <span className="info-icon-hostel">🛏️</span>
                  <span className="info-text-hostel">{room.type} Room</span>
                </div>
                <div className="room-info-item">
                  <span className="info-icon-hostel">💰</span>
                  <span className="info-text-hostel">PKR {room.rent.toLocaleString()}/month</span>
                </div>
              </div>

              <div className="room-occupancy">
                <div className="occupancy-header">
                  <span>Occupancy</span>
                  <span className="occupancy-count">{room.occupied}/{room.capacity}</span>
                </div>
                <div className="occupancy-bar">
                  <div 
                    className="occupancy-fill"
                    style={{ width: `${(room.occupied / room.capacity) * 100}%` }}
                  ></div>
                </div>
              </div>

              <button 
                className="view-room-btn"
                onClick={() => handleViewRoom(room)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>

        {filteredRooms.length === 0 && (
          <div className="no-rooms-found">
            <span className="no-rooms-icon">🏠</span>
            <h3>No rooms found</h3>
            <p>Try adjusting your search or filter</p>
          </div>
        )}
      </div>

      {/* Room Details Modal (View Only) */}
      {selectedRoom && (
        <div className="modal-overlay-hostel" onClick={closeModal}>
          <div className="modal-content-hostel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-hostel">
              <h2>Room Details - {selectedRoom.id}</h2>
              <button className="close-modal-btn-hostel" onClick={closeModal}>✕</button>
            </div>

            <div className="modal-body-hostel">
              <div className="room-modal-header">
                <div className="room-modal-icon">🚪</div>
                <div className="room-modal-info">
                  <h3>Room {selectedRoom.id}</h3>
                  <p>{selectedRoom.hostel} - {selectedRoom.floor}</p>
                  <span className={`room-status-badge ${getStatusColor(selectedRoom.status)}`}>
                    {selectedRoom.status}
                  </span>
                </div>
              </div>

              <div className="room-capacity-visual">
                <div className="capacity-item">
                  <span className="capacity-icon">🛏️</span>
                  <div className="capacity-data">
                    <span className="capacity-label">Room Type</span>
                    <span className="capacity-value">{selectedRoom.type}</span>
                  </div>
                </div>
                <div className="capacity-item">
                  <span className="capacity-icon">👥</span>
                  <div className="capacity-data">
                    <span className="capacity-label">Capacity</span>
                    <span className="capacity-value">{selectedRoom.capacity} Students</span>
                  </div>
                </div>
                <div className="capacity-item">
                  <span className="capacity-icon">💰</span>
                  <div className="capacity-data">
                    <span className="capacity-label">Monthly Rent</span>
                    <span className="capacity-value">PKR {selectedRoom.rent.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="room-section">
                <h4 className="section-subtitle">Current Residents</h4>
                {selectedRoom.students && selectedRoom.students.length > 0 ? (
                  <div className="residents-list">
                    {selectedRoom.students.map((student, index) => (
                      <div key={index} className="resident-item">
                        <span className="resident-avatar">👤</span>
                        <span className="resident-name">{student}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-residents">No residents currently assigned</p>
                )}
              </div>

              <div className="room-section">
                <h4 className="section-subtitle">Facilities</h4>
                <div className="facilities-list">
                  {selectedRoom.facilities && selectedRoom.facilities.map((facility, index) => (
                    <span key={index} className="facility-tag">
                      ✓ {facility}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer-hostel">
              <button className="modal-btn-hostel secondary" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Allocate Room Modal (Real Form) */}
      {showAllocationModal && (
        <div className="modal-overlay-hostel" onClick={closeModal}>
          <div className="modal-content-hostel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-hostel">
              <h2>Allocate Room</h2>
              <button className="close-modal-btn-hostel" onClick={closeModal}>✕</button>
            </div>
            
            <div className="modal-body-hostel">
              <form className="allocation-form" onSubmit={handleAllocateSubmit}>
                 <div className="form-group-hostel">
                    <label>Select Room *</label>
                    <select 
                        value={allocRoomId} 
                        onChange={(e) => setAllocRoomId(e.target.value)}
                        required
                    >
                        <option value="">-- Select an Available Room --</option>
                        {availableRooms.length > 0 ? (
                            availableRooms.map(r => (
                                <option key={r.id} value={r.id}>
                                    {r.id} ({r.hostel} - {r.type})
                                </option>
                            ))
                        ) : (
                            <option disabled>No rooms available</option>
                        )}
                    </select>
                 </div>

                 <div className="form-group-hostel">
                    <label>Select Student *</label>
                    <select 
                        value={allocStudentId} 
                        onChange={(e) => setAllocStudentId(e.target.value)}
                        required
                    >
                        <option value="">-- Select a Student --</option>
                        {students.map(s => (
                            <option key={s.id} value={s.id}>
                                {s.id} - {s.name}
                            </option>
                        ))}
                    </select>
                 </div>

                 <div className="modal-footer-hostel" style={{marginTop:'20px', padding:0, borderTop:'none'}}>
                    <button type="button" className="modal-btn-hostel secondary" onClick={closeModal} disabled={submitting}>Cancel</button>
                    <button type="submit" className="modal-btn-hostel primary" disabled={submitting}>
                       {submitting ? 'Allocating...' : 'Allocate Room'}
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

export default HostelAllocation;