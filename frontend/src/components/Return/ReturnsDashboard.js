import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ReturnLayout from './ReturnLayout';
import './ReturnsDashboard.css';

function ReturnsDashboard() {
  const [returns, setReturns] = useState([]);
  const [filteredReturns, setFilteredReturns] = useState([]);
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReturns();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [returns, filterType, filterStatus]);

  const fetchReturns = async () => {
    try {
      const response = await axios.get('/returns');
      setReturns(response.data.returns || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching returns:', error);
      setReturns([]);
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = returns;

    if (filterType !== 'All') {
      filtered = filtered.filter(ret => ret.returnType === filterType);
    }

    if (filterStatus !== 'All') {
      filtered = filtered.filter(ret => ret.status === filterStatus);
    }

    setFilteredReturns(filtered);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': '#ffa500',
      'Under Review': '#2196f3',
      'Approved': '#4caf50',
      'Rejected': '#f44336',
      'Processed': '#9c27b0',
      'Completed': '#4caf50'
    };
    return colors[status] || '#757575';
  };

  const getTypeColor = (type) => {
    const colors = {
      'Inbound': '#e3f2fd',
      'In Storage': '#fff3e0',
      'Outbound': '#f3e5f5'
    };
    return colors[type] || '#f5f5f5';
  };

  if (loading) {
    return (
      <ReturnLayout>
        <div className="returns-dashboard">
          <div className="loading">Loading returns...</div>
        </div>
      </ReturnLayout>
    );
  }

  return (
    <ReturnLayout>
      <div className="returns-dashboard">
      
      <div className="dashboard-header">
        <h1>Returns Management Dashboard</h1>
        <div className="quick-actions">
          <Link to="/returns/inbound/add" className="btn btn-primary">
            Report Inbound Return
          </Link>
          <Link to="/returns/storage/add" className="btn btn-warning">
            Report Storage Damage
          </Link>
          <Link to="/returns/outbound/add" className="btn btn-info">
            Process Customer Return
          </Link>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Returns</h3>
          <p className="stat-number">{returns.length}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Review</h3>
          <p className="stat-number">
            {returns.filter(r => r.status === 'Pending' || r.status === 'Under Review').length}
          </p>
        </div>
        <div className="stat-card">
          <h3>Estimated Loss</h3>
          <p className="stat-number">
            ${returns.reduce((sum, r) => sum + (r.estimatedLoss || 0), 0).toFixed(2)}
          </p>
        </div>
        <div className="stat-card">
          <h3>This Month</h3>
          <p className="stat-number">
            {returns.filter(r => 
              new Date(r.date).getMonth() === new Date().getMonth() &&
              new Date(r.date).getFullYear() === new Date().getFullYear()
            ).length}
          </p>
        </div>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Filter by Type:</label>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="All">All Types</option>
            <option value="Inbound">Inbound</option>
            <option value="In Storage">In Storage</option>
            <option value="Outbound">Outbound</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Filter by Status:</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Processed">Processed</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="filter-group">
          <Link to="/returns/reports" className="btn btn-secondary">
            View Reports
          </Link>
        </div>
      </div>

      <div className="returns-list">
        {filteredReturns.length > 0 ? (
          filteredReturns.map((returnItem) => (
            <div 
              key={returnItem._id} 
              className="return-card"
              style={{ backgroundColor: getTypeColor(returnItem.returnType) }}
            >
              <div className="return-header">
                <span className="return-type-badge">{returnItem.returnType}</span>
                <span 
                  className="return-status-badge"
                  style={{ backgroundColor: getStatusColor(returnItem.status) }}
                >
                  {returnItem.status}
                </span>
              </div>
              
              <div className="return-details">
                <div className="detail-row">
                  <strong>Return ID:</strong> {returnItem._id.slice(-8)}
                </div>
                
                {returnItem.orderId && (
                  <div className="detail-row">
                    <strong>Order ID:</strong> {returnItem.orderId}
                  </div>
                )}
                
                {returnItem.supplierName && (
                  <div className="detail-row">
                    <strong>Supplier:</strong> {returnItem.supplierName}
                  </div>
                )}
                
                <div className="detail-row">
                  <strong>Reason:</strong> {returnItem.reason}
                </div>
                
                <div className="detail-row">
                  <strong>Damage Level:</strong> {returnItem.damageLevel}
                </div>
                
                <div className="detail-row">
                  <strong>Quantity:</strong> {returnItem.quantityAffected}
                </div>
                
                {returnItem.estimatedLoss > 0 && (
                  <div className="detail-row">
                    <strong>Estimated Loss:</strong> ${returnItem.estimatedLoss.toFixed(2)}
                  </div>
                )}
                
                <div className="detail-row">
                  <strong>Date:</strong> {new Date(returnItem.date).toLocaleDateString()}
                </div>
                
                <div className="detail-row">
                  <strong>Reported By:</strong> {returnItem.reportedBy}
                </div>
              </div>
              
              <div className="return-actions">
                <Link to={`/returns/view/${returnItem._id}`} className="btn btn-sm btn-primary">
                  View Details
                </Link>
                {returnItem.status === 'Pending' && (
                  <Link to={`/returns/edit/${returnItem._id}`} className="btn btn-sm btn-warning">
                    Edit
                  </Link>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="no-returns">
            <p>No returns found matching your filters.</p>
            <Link to="/returns/inbound/add" className="btn btn-primary">
              Create First Return
            </Link>
          </div>
        )}
      </div>
      </div>
    </ReturnLayout>
  );
}

export default ReturnsDashboard;
