import React, { useState, useEffect } from 'react';
import './Inventory.css';

function Inventory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null); // For View Modal
  const [showModal, setShowModal] = useState(false); // For Add/Edit Form
  const [isEditing, setIsEditing] = useState(false);
  
  // Data State
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: '',
    condition: 'Good',
    quantity: '',
    minStockLevel: '',
    location: '',
    description: '' // Note: Backend doesn't store description yet, but we keep it for UI
  });
  const [submitting, setSubmitting] = useState(false);

  // Fetch Inventory
  const fetchInventory = () => {
    fetch('http://127.0.0.1:5000/api/inventory')
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => {
        setInventoryItems(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching inventory:', error);
        setError('Failed to load inventory data');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const categories = ['all', 'Electronics', 'Furniture', 'Classroom', 'Lab', 'HVAC'];

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Stats Logic
  const totalItems = inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAvailable = inventoryItems.reduce((sum, item) => sum + item.available, 0);
  const totalInUse = inventoryItems.reduce((sum, item) => sum + item.inUse, 0);
  const lowStockItems = inventoryItems.filter(item => item.available <= item.minStock).length;

  const handleViewDetails = (item) => setSelectedItem(item);

  const closeViewModal = () => setSelectedItem(null);
  
  const closeFormModal = () => {
    setShowModal(false);
    // Reset Form
    setFormData({
      id: '', name: '', category: '', condition: 'Good', quantity: '', minStockLevel: '', location: '', description: ''
    });
  };

  // --- DELETE HANDLER ---
  const handleDelete = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
        const response = await fetch(`http://127.0.0.1:5000/api/inventory/${itemId}`, {
            method: 'DELETE',
        });

        if (response.ok) {
            alert("Item deleted successfully");
            fetchInventory();
        } else {
            alert("Failed to delete item");
        }
    } catch (err) {
        console.error("Error deleting item:", err);
        alert("Error deleting item");
    }
  };

  // --- OPEN ADD MODAL ---
  const openAddModal = () => {
      setIsEditing(false);
      setFormData({
        id: '', name: '', category: '', condition: 'Good', quantity: '', minStockLevel: '', location: '', description: ''
      });
      setShowModal(true);
  };

  // --- OPEN EDIT MODAL ---
  const openEditModal = (item) => {
      setIsEditing(true);
      setFormData({
        id: item.id,
        name: item.name,
        category: item.category,
        condition: item.condition,
        quantity: item.quantity,
        minStockLevel: item.minStock,
        location: item.location,
        description: '' // Description isn't in DB GET yet
      });
      setShowModal(true);
  };

  const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- SUBMIT FORM (ADD or EDIT) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const url = isEditing 
        ? `http://127.0.0.1:5000/api/inventory/${formData.id}` 
        : 'http://127.0.0.1:5000/api/inventory';
    
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (response.ok) {
            alert(isEditing ? "Item updated successfully!" : "Item added successfully!");
            fetchInventory();
            closeFormModal();
        } else {
            alert(data.error || "Operation failed.");
        }
    } catch (err) {
        console.error("Error saving item:", err);
        alert("Network error occurred.");
    } finally {
        setSubmitting(false);
    }
  };

  const getStockStatus = (item) => {
    if (item.available <= item.minStock) return 'low';
    if (item.available <= item.minStock * 1.5) return 'medium';
    return 'high';
  };

  if (loading) return <div className="inventory" style={{padding: '40px', textAlign: 'center'}}><h2>Loading Inventory...</h2></div>;
  if (error) return <div className="inventory" style={{padding: '40px', textAlign: 'center', color: 'red'}}><h2>{error}</h2></div>;

  return (
    <div className="inventory">
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Inventory Management</h1>
          <p className="page-subtitle">Track and manage campus resources</p>
        </div>
        <button className="add-item-btn" onClick={openAddModal}>
          <span className="btn-icon">➕</span>
          <span>Add New Item</span>
        </button>
      </div>

      <div className="inventory-stats-grid">
        <div className="stat-card-inv">
          <div className="stat-icon-inv" style={{ background: '#4a7ba7' }}>📦</div>
          <div className="stat-content-inv">
            <span className="stat-label-inv">Total Items</span>
            <span className="stat-value-inv">{totalItems}</span>
          </div>
          <div className="stat-wave-inv"></div>
        </div>
        <div className="stat-card-inv">
          <div className="stat-icon-inv" style={{ background: '#4caf50' }}>✅</div>
          <div className="stat-content-inv">
            <span className="stat-label-inv">Available</span>
            <span className="stat-value-inv">{totalAvailable}</span>
          </div>
          <div className="stat-wave-inv"></div>
        </div>
        <div className="stat-card-inv">
          <div className="stat-icon-inv" style={{ background: '#f5b041' }}>🔄</div>
          <div className="stat-content-inv">
            <span className="stat-label-inv">In Use</span>
            <span className="stat-value-inv">{totalInUse}</span>
          </div>
          <div className="stat-wave-inv"></div>
        </div>
        <div className="stat-card-inv">
          <div className="stat-icon-inv" style={{ background: '#e67e4d' }}>⚠️</div>
          <div className="stat-content-inv">
            <span className="stat-label-inv">Low Stock</span>
            <span className="stat-value-inv">{lowStockItems}</span>
          </div>
          <div className="stat-wave-inv"></div>
        </div>
      </div>

      <div className="inventory-controls">
        <div className="search-bar-inv">
          <span className="search-icon-inv">🔍</span>
          <input
            type="text"
            placeholder="Search by item name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input-inv"
          />
        </div>

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category === 'all' ? 'All Items' : category}
            </button>
          ))}
        </div>
      </div>

      <div className="inventory-table-container">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Total Qty</th>
              <th>Available</th>
              <th>In Use</th>
              <th>Status</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item, index) => (
              <tr key={item.id} className="table-row">
                <td>
                  <div className="item-cell">
                    <span className="item-icon">{item.icon || '📦'}</span>
                    <div className="item-info">
                      <span className="item-name">{item.name}</span>
                      <span className="item-id">{item.id}</span>
                    </div>
                  </div>
                </td>
                <td><span className="category-badge">{item.category}</span></td>
                <td><span className="quantity-text">{item.quantity}</span></td>
                <td><span className="available-text">{item.available}</span></td>
                <td><span className="inuse-text">{item.inUse}</span></td>
                <td>
                  <span className={`status-badge-inv ${getStockStatus(item)}`}>
                    {getStockStatus(item) === 'low' && '⚠️ Low Stock'}
                    {getStockStatus(item) === 'medium' && '⚡ Medium'}
                    {getStockStatus(item) === 'high' && '✅ Sufficient'}
                  </span>
                </td>
                <td><span className="location-text">{item.location}</span></td>
                <td>
                  <div className="action-buttons">
                    <button className="action-btn view" onClick={() => handleViewDetails(item)} title="View">👁️</button>
                    <button className="action-btn edit" onClick={() => openEditModal(item)} title="Edit">✏️</button>
                    <button className="action-btn delete" onClick={() => handleDelete(item.id)} title="Delete">🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredItems.length === 0 && (
        <div className="no-results-inv">
          <span className="no-results-icon-inv">📦</span>
          <h3>No items found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      )}

      {/* VIEW DETAILS MODAL */}
      {selectedItem && (
        <div className="modal-overlay-inv" onClick={closeViewModal}>
          <div className="modal-content-inv" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-inv">
              <h2>Item Details</h2>
              <button className="close-modal-btn-inv" onClick={closeViewModal}>✕</button>
            </div>
            <div className="modal-body-inv">
              <div className="item-header-modal">
                <div className="item-icon-large">{selectedItem.icon || '📦'}</div>
                <div className="item-details-header">
                  <h3>{selectedItem.name}</h3>
                  <p>{selectedItem.id}</p>
                  <span className={`status-badge-inv ${getStockStatus(selectedItem)}`}>
                    {getStockStatus(selectedItem) === 'low' ? '⚠️ Low Stock' : '✅ Sufficient Stock'}
                  </span>
                </div>
              </div>
              <div className="details-grid-inv">
                <div className="detail-item-inv"><label>Category</label><p>{selectedItem.category}</p></div>
                <div className="detail-item-inv"><label>Location</label><p>{selectedItem.location}</p></div>
                <div className="detail-item-inv"><label>Total</label><p>{selectedItem.quantity}</p></div>
                <div className="detail-item-inv"><label>Available</label><p>{selectedItem.available}</p></div>
              </div>
            </div>
            <div className="modal-footer-inv">
              <button className="modal-btn-inv secondary" onClick={closeViewModal}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT ITEM MODAL */}
      {showModal && (
        <div className="modal-overlay-inv" onClick={closeFormModal}>
          <div className="modal-content-inv" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-inv">
              <h2>{isEditing ? 'Edit Item' : 'Add New Item'}</h2>
              <button className="close-modal-btn-inv" onClick={closeFormModal}>✕</button>
            </div>

            <div className="modal-body-inv">
              <form className="add-item-form" onSubmit={handleSubmit}>
                <div className="form-row-inv">
                  <div className="form-group-inv">
                    <label>Item Name *</label>
                    <input name="name" type="text" placeholder="Enter name" value={formData.name} onChange={handleInputChange} required />
                  </div>
                  <div className="form-group-inv">
                    <label>Item ID *</label>
                    <input 
                        name="id" type="text" placeholder="INV001" 
                        value={formData.id} onChange={handleInputChange} required 
                        disabled={isEditing} // ID locked during edit
                    />
                  </div>
                </div>

                <div className="form-row-inv">
                  <div className="form-group-inv">
                    <label>Category *</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} required>
                      <option value="">Select Category</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Furniture">Furniture</option>
                      <option value="Classroom">Classroom</option>
                      <option value="Lab">Lab</option>
                      <option value="HVAC">HVAC</option>
                    </select>
                  </div>
                  <div className="form-group-inv">
                    <label>Condition</label>
                    <select name="condition" value={formData.condition} onChange={handleInputChange}>
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                      <option value="Poor">Poor</option>
                    </select>
                  </div>
                </div>

                <div className="form-row-inv">
                  <div className="form-group-inv">
                    <label>Total Quantity *</label>
                    <input name="quantity" type="number" placeholder="0" value={formData.quantity} onChange={handleInputChange} required />
                  </div>
                  <div className="form-group-inv">
                    <label>Minimum Stock Level</label>
                    <input name="minStockLevel" type="number" placeholder="0" value={formData.minStockLevel} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="form-group-inv full-width">
                  <label>Location *</label>
                  <input name="location" type="text" placeholder="e.g. Lab A" value={formData.location} onChange={handleInputChange} required />
                </div>

                <div className="modal-footer-inv">
                  <button type="button" className="modal-btn-inv secondary" onClick={closeFormModal} disabled={submitting}>Cancel</button>
                  <button type="submit" className="modal-btn-inv primary" disabled={submitting}>
                    {submitting ? 'Saving...' : (isEditing ? 'Update Item' : 'Add Item')}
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

export default Inventory;