import React, { useState, useEffect } from 'react';
import './EventScheduling.css';

function EventScheduling({ user }) {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Data State
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Academic');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newVenue, setNewVenue] = useState('');
  const [newOrganizer, setNewOrganizer] = useState('');
  const [newCapacity, setNewCapacity] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch Events
  const fetchEvents = () => {
    fetch('http://127.0.0.1:5000/api/events')
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => {
        setEvents(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching events:', error);
        setError('Failed to load events');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const categories = ['all', 'Academic', 'Sports', 'Workshop', 'Cultural', 'Career', 'Competition', 'Social'];
  const formCategories = ['Academic', 'Sports', 'Workshop', 'Cultural', 'Career', 'Competition', 'Social'];

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.organizer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || event.category === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  // Stats Logic
  const upcomingEvents = events.filter(e => e.status === 'Upcoming').length;
  const completedEvents = events.filter(e => e.status === 'Completed').length;
  const totalAttendees = events.reduce((sum, e) => sum + (e.attendees || 0), 0);
  const averageAttendance = events.length > 0 ? Math.round(totalAttendees / events.length) : 0;

  const handleViewEvent = (event) => setSelectedEvent(event);

  const closeModal = () => {
    setSelectedEvent(null);
    setShowCreateModal(false);
    // Reset Form
    setNewTitle('');
    setNewCategory('Academic');
    setNewDate('');
    setNewTime('');
    setNewVenue('');
    setNewOrganizer('');
    setNewCapacity('');
    setNewTags('');
    setNewDescription('');
  };

  // --- HANDLE CREATE EVENT ---
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!newTitle || !newDate || !newVenue) {
      alert("Please fill in required fields (Title, Date, Venue)");
      return;
    }
    setSubmitting(true);

    const payload = {
      title: newTitle,
      category: newCategory,
      date: newDate,
      time: newTime,
      venue: newVenue,
      organizer: newOrganizer,
      maxCapacity: newCapacity,
      tags: newTags,
      description: newDescription,
      status: 'Upcoming'
    };

    try {
      const response = await fetch('http://127.0.0.1:5000/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("Event created successfully!");
        fetchEvents();
        closeModal();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to create event.");
      }
    } catch (err) {
      console.error("Error creating event:", err);
      alert("Network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  // --- NEW: HANDLE DELETE EVENT ---
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event? This cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:5000/api/events/${eventId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert("Event deleted successfully");
        fetchEvents(); // Refresh list immediately
      } else {
        alert("Failed to delete event");
      }
    } catch (err) {
      console.error("Error deleting event:", err);
      alert("Network error occurred.");
    }
  };

  const getStatusColor = (status) => (status === 'Upcoming' ? 'upcoming' : 'completed');

  const getCapacityPercentage = (attendees, maxCapacity) => {
    if (!maxCapacity || maxCapacity === 0) return 0;
    return Math.round((attendees / maxCapacity) * 100);
  };

  if (loading) return <div className="event-scheduling" style={{padding: '40px', textAlign: 'center'}}><h2>Loading Events...</h2></div>;
  if (error) return <div className="event-scheduling" style={{padding: '40px', textAlign: 'center', color: 'red'}}><h2>{error}</h2></div>;

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="event-scheduling">
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Event Scheduling</h1>
          <p className="page-subtitle">
            {isAdmin ? 'Manage and organize campus events' : 'Browse upcoming campus events'}
          </p>
        </div>
        
        {isAdmin && (
          <button className="create-event-btn" onClick={() => setShowCreateModal(true)}>
            <span className="btn-icon">➕</span>
            <span>Create Event</span>
          </button>
        )}
      </div>

      {isAdmin && (
        <div className="event-stats-grid">
          <div className="event-stat-card">
            <div className="stat-icon-event" style={{ background: '#4a7ba7' }}>📅</div>
            <div className="stat-content-event">
              <span className="stat-label-event">Total Events</span>
              <span className="stat-value-event">{events.length}</span>
            </div>
            <div className="stat-shine"></div>
          </div>
          <div className="event-stat-card">
            <div className="stat-icon-event" style={{ background: '#f5b041' }}>🎯</div>
            <div className="stat-content-event">
              <span className="stat-label-event">Upcoming</span>
              <span className="stat-value-event">{upcomingEvents}</span>
            </div>
            <div className="stat-shine"></div>
          </div>
          <div className="event-stat-card">
            <div className="stat-icon-event" style={{ background: '#4caf50' }}>✅</div>
            <div className="stat-content-event">
              <span className="stat-label-event">Completed</span>
              <span className="stat-value-event">{completedEvents}</span>
            </div>
            <div className="stat-shine"></div>
          </div>
          <div className="event-stat-card">
            <div className="stat-icon-event" style={{ background: '#e67e4d' }}>👥</div>
            <div className="stat-content-event">
              <span className="stat-label-event">Avg Attendance</span>
              <span className="stat-value-event">{averageAttendance}</span>
            </div>
            <div className="stat-shine"></div>
          </div>
        </div>
      )}

      <div className="event-controls">
        <div className="search-bar-event">
          <span className="search-icon-event">🔍</span>
          <input
            type="text"
            placeholder="Search events by title, venue, or organizer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input-event"
          />
        </div>

        <div className="category-filters-event">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-btn-event ${selectedFilter === category ? 'active' : ''}`}
              onClick={() => setSelectedFilter(category)}
            >
              {category === 'all' ? 'All Events' : category}
            </button>
          ))}
        </div>
      </div>

      <div className="events-grid">
        {filteredEvents.map((event, index) => (
          <div 
            key={event.id} 
            className={`event-card ${getStatusColor(event.status)}`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="event-card-header">
              <div className="event-icon-large">{event.image || '📅'}</div>
              <div className="event-header-info">
                <span className={`event-status-badge ${getStatusColor(event.status)}`}>
                  {event.status}
                </span>
                <span className="event-category-badge">{event.category}</span>
              </div>
            </div>

            <div className="event-card-body">
              <h3 className="event-title">{event.title}</h3>
              <p className="event-id-text">{event.id}</p>

              <div className="event-details-list">
                <div className="event-detail-item">
                  <span className="detail-icon">📅</span>
                  <span className="detail-text">{event.date ? new Date(event.date).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div className="event-detail-item">
                  <span className="detail-icon">🕐</span>
                  <span className="detail-text">{event.time}</span>
                </div>
                <div className="event-detail-item">
                  <span className="detail-icon">📍</span>
                  <span className="detail-text">{event.venue}</span>
                </div>
              </div>

              <div className="event-description">
                {event.description && event.description.length > 100 
                  ? event.description.substring(0, 100) + '...' 
                  : event.description}
              </div>

              <div className="event-tags">
                {event.tags && event.tags.map((tag, idx) => (
                  <span key={idx} className="event-tag">{tag}</span>
                ))}
              </div>

              <div className="event-capacity">
                <div className="capacity-header">
                  <span>Attendance</span>
                  <span className="capacity-count">{event.attendees}/{event.maxCapacity}</span>
                </div>
                <div className="capacity-bar">
                  <div 
                    className="capacity-fill"
                    style={{ 
                      width: `${getCapacityPercentage(event.attendees, event.maxCapacity)}%`,
                      background: getCapacityPercentage(event.attendees, event.maxCapacity) > 80 
                        ? 'linear-gradient(90deg, #e67e4d, #f5b041)' 
                        : 'linear-gradient(90deg, #4a7ba7, #5089c6)'
                    }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="event-card-footer">
              <button 
                className="event-action-btn view-btn"
                onClick={() => handleViewEvent(event)}
              >
                View Details
              </button>
              
              {/* ADMIN CONTROLS: Delete Button */}
              {isAdmin && (
                <button 
                  className="event-action-btn icon-btn" 
                  title="Delete Event"
                  onClick={() => handleDeleteEvent(event.id)}
                  style={{color: '#e74c3c', borderColor: '#e74c3c'}}
                >
                  🗑️
                </button>
              )}

              {/* REGISTER BUTTON: For non-admins on upcoming events */}
              {(!isAdmin && event.status === 'Upcoming') && (
                <button className="event-action-btn register-btn">Register</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* EVENT DETAILS MODAL */}
      {selectedEvent && (
        <div className="modal-overlay-event" onClick={closeModal}>
          <div className="modal-content-event" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-event">
              <h2>{selectedEvent.title}</h2>
              <button className="close-modal-btn-event" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body-event">
              <div className="event-modal-header">
                <div className="event-icon-modal">{selectedEvent.image || '📅'}</div>
                <div className="event-modal-info">
                  <h3>{selectedEvent.title}</h3>
                  <p>{selectedEvent.id}</p>
                  <div className="modal-badges">
                    <span className={`event-status-badge ${getStatusColor(selectedEvent.status)}`}>{selectedEvent.status}</span>
                    <span className="event-category-badge">{selectedEvent.category}</span>
                  </div>
                </div>
              </div>
              <div className="event-info-section">
                <h4 className="section-title-event">Description</h4>
                <p className="event-description-modal">{selectedEvent.description}</p>
              </div>
              <div className="event-info-section">
                <h4 className="section-title-event">Details</h4>
                <div className="event-details-grid">
                   <div className="detail-card">
                      <span className="detail-card-icon">📍</span>
                      <div className="detail-card-info">
                         <span className="detail-card-label">Venue</span>
                         <span className="detail-card-value">{selectedEvent.venue}</span>
                      </div>
                   </div>
                   <div className="detail-card">
                      <span className="detail-card-icon">👨‍🏫</span>
                      <div className="detail-card-info">
                         <span className="detail-card-label">Organizer</span>
                         <span className="detail-card-value">{selectedEvent.organizer}</span>
                      </div>
                   </div>
                </div>
              </div>
            </div>
            <div className="modal-footer-event">
              <button className="modal-btn-event secondary" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE EVENT MODAL (Admin Only) */}
      {showCreateModal && isAdmin && (
        <div className="modal-overlay-event" onClick={closeModal}>
          <div className="modal-content-event" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-event">
              <h2>Create New Event</h2>
              <button className="close-modal-btn-event" onClick={closeModal}>✕</button>
            </div>
            
            <div className="modal-body-event">
              <form className="create-event-form" onSubmit={handleCreateEvent}>
                 {/* ... (Same form fields as previous response) ... */}
                 <div className="form-row-event">
                    <div className="form-group-event">
                       <label>Event Title *</label>
                       <input type="text" placeholder="e.g. Tech Summit 2025" value={newTitle} onChange={e => setNewTitle(e.target.value)} required />
                    </div>
                    <div className="form-group-event">
                       <label>Category</label>
                       <select value={newCategory} onChange={e => setNewCategory(e.target.value)}>
                          {formCategories.map(c => <option key={c} value={c}>{c}</option>)}
                       </select>
                    </div>
                 </div>
                 <div className="form-row-event">
                    <div className="form-group-event">
                       <label>Date *</label>
                       <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} required />
                    </div>
                    <div className="form-group-event">
                       <label>Time</label>
                       <input type="text" placeholder="e.g. 10:00 AM" value={newTime} onChange={e => setNewTime(e.target.value)} />
                    </div>
                 </div>
                 <div className="form-row-event">
                    <div className="form-group-event">
                       <label>Venue *</label>
                       <input type="text" placeholder="e.g. Auditorium" value={newVenue} onChange={e => setNewVenue(e.target.value)} required />
                    </div>
                    <div className="form-group-event">
                       <label>Organizer</label>
                       <input type="text" placeholder="e.g. CS Society" value={newOrganizer} onChange={e => setNewOrganizer(e.target.value)} />
                    </div>
                 </div>
                 <div className="form-row-event">
                    <div className="form-group-event">
                       <label>Max Capacity</label>
                       <input type="number" placeholder="e.g. 200" value={newCapacity} onChange={e => setNewCapacity(e.target.value)} />
                    </div>
                    <div className="form-group-event">
                       <label>Tags</label>
                       <input type="text" placeholder="e.g. Tech, Fun" value={newTags} onChange={e => setNewTags(e.target.value)} />
                    </div>
                 </div>
                 <div className="form-group-event">
                    <label>Description</label>
                    <textarea rows="4" value={newDescription} onChange={e => setNewDescription(e.target.value)}></textarea>
                 </div>
                 <div className="modal-footer-event" style={{marginTop:'20px', padding:0, borderTop:'none'}}>
                    <button type="button" className="modal-btn-event secondary" onClick={closeModal} disabled={submitting}>Cancel</button>
                    <button type="submit" className="modal-btn-event primary" disabled={submitting}>
                       {submitting ? 'Creating...' : 'Create Event'}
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

export default EventScheduling;