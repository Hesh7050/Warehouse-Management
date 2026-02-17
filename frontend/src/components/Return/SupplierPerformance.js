import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReturnLayout from './ReturnLayout';
import './SupplierPerformance.css';

function SupplierPerformance() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, excellent, good, fair, poor, critical

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const response = await axios.get('/suppliers');
      setSuppliers(response.data.suppliers || []);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRatingClass = (rating) => {
    if (rating >= 90) return 'excellent';
    if (rating >= 80) return 'good';
    if (rating >= 70) return 'fair';
    if (rating >= 60) return 'poor';
    return 'critical';
  };

  const getRatingLabel = (rating) => {
    if (rating >= 90) return 'Excellent';
    if (rating >= 80) return 'Good';
    if (rating >= 70) return 'Fair';
    if (rating >= 60) return 'Poor';
    return 'Critical';
  };

  const filteredSuppliers = suppliers.filter(supplier => {
    const rating = supplier.successRate || 100;
    switch (filter) {
      case 'excellent':
        return rating >= 90;
      case 'good':
        return rating >= 80 && rating < 90;
      case 'fair':
        return rating >= 70 && rating < 80;
      case 'poor':
        return rating >= 60 && rating < 70;
      case 'critical':
        return rating < 60;
      default:
        return true;
    }
  });

  const sortedSuppliers = filteredSuppliers.sort((a, b) => {
    const ratingA = a.successRate || 100;
    const ratingB = b.successRate || 100;
    return ratingB - ratingA; // Sort by rating descending
  });

  if (loading) {
    return (
      <ReturnLayout>
        <div className="supplier-performance-container">
          <div className="loading">Loading supplier performance data...</div>
        </div>
      </ReturnLayout>
    );
  }

  return (
    <ReturnLayout>
      <div className="supplier-performance-container">
        <div className="performance-header">
          <h1>Supplier Performance Dashboard</h1>
          <p>Monitor supplier ratings and performance metrics</p>
        </div>

        <div className="performance-filters">
          <div className="filter-group">
            <label htmlFor="ratingFilter">Filter by Rating:</label>
            <select
              id="ratingFilter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Suppliers</option>
              <option value="excellent">Excellent (90%+)</option>
              <option value="good">Good (80-89%)</option>
              <option value="fair">Fair (70-79%)</option>
              <option value="poor">Poor (60-69%)</option>
              <option value="critical">Critical (&lt;60%)</option>
            </select>
          </div>
        </div>

        <div className="performance-stats">
          <div className="stat-card">
            <h3>Total Suppliers</h3>
            <span className="stat-number">{suppliers.length}</span>
          </div>
          <div className="stat-card">
            <h3>Average Rating</h3>
            <span className="stat-number">
              {suppliers.length > 0 
                ? Math.round(suppliers.reduce((sum, s) => sum + (s.successRate || 100), 0) / suppliers.length)
                : 0}%
            </span>
          </div>
          <div className="stat-card">
            <h3>Excellent Suppliers</h3>
            <span className="stat-number">
              {suppliers.filter(s => (s.successRate || 100) >= 90).length}
            </span>
          </div>
          <div className="stat-card">
            <h3>Critical Suppliers</h3>
            <span className="stat-number">
              {suppliers.filter(s => (s.successRate || 100) < 60).length}
            </span>
          </div>
        </div>

        <div className="suppliers-list">
          <h2>Supplier Performance ({filteredSuppliers.length} suppliers)</h2>
          
          {sortedSuppliers.length === 0 ? (
            <div className="no-suppliers">
              <p>No suppliers found matching the selected criteria.</p>
            </div>
          ) : (
            <div className="suppliers-grid">
              {sortedSuppliers.map(supplier => {
                const rating = supplier.successRate || 100;
                const ratingClass = getRatingClass(rating);
                const ratingLabel = getRatingLabel(rating);
                
                return (
                  <div key={supplier._id} className={`supplier-card ${ratingClass}`}>
                    <div className="supplier-header">
                      <h3>{supplier.Name}</h3>
                      <div className={`rating-badge ${ratingClass}`}>
                        {rating}%
                      </div>
                    </div>
                    
                    <div className="supplier-details">
                      <div className="detail-item">
                        <span className="label">Material:</span>
                        <span className="value">{supplier.Material}</span>
                      </div>
                      
                      <div className="detail-item">
                        <span className="label">Rating:</span>
                        <span className={`value rating-${ratingClass}`}>{ratingLabel}</span>
                      </div>
                      
                      <div className="detail-item">
                        <span className="label">Total Deliveries:</span>
                        <span className="value">{supplier.totalDeliveries || 0}</span>
                      </div>
                      
                      <div className="detail-item">
                        <span className="label">Defective Deliveries:</span>
                        <span className="value">{supplier.defectiveDeliveries || 0}</span>
                      </div>
                      
                      <div className="detail-item">
                        <span className="label">Last Updated:</span>
                        <span className="value">
                          {supplier.lastRatingUpdate 
                            ? new Date(supplier.lastRatingUpdate).toLocaleDateString()
                            : 'Never'
                          }
                        </span>
                      </div>
                    </div>
                    
                    <div className="supplier-actions">
                      <button className="btn btn-primary">
                        View Details
                      </button>
                      <button className="btn btn-secondary">
                        Contact Supplier
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ReturnLayout>
  );
}

export default SupplierPerformance;
