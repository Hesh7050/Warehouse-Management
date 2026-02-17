import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReturnLayout from './ReturnLayout';
import './FinancialReports.css';

function FinancialReports() {
  const [reportData, setReportData] = useState(null);
  const [supplierPerformance, setSupplierPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    returnType: ''
  });

  useEffect(() => {
    fetchReports();
    fetchSupplierPerformance();
  }, []);

  const fetchReports = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.returnType) params.append('returnType', filters.returnType);

      const response = await axios.get(`/returns/reports/financial-loss?${params}`);
      setReportData(response.data);
    } catch (error) {
      console.error('Error fetching financial reports:', error);
    }
  };

  const fetchSupplierPerformance = async () => {
    try {
      const response = await axios.get('/returns/reports/supplier-performance');
      setSupplierPerformance(response.data.suppliers || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching supplier performance:', error);
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const applyFilters = () => {
    setLoading(true);
    fetchReports();
    setLoading(false);
  };

  const resetFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      returnType: ''
    });
    setTimeout(() => {
      fetchReports();
    }, 100);
  };

  const getPerformanceColor = (successRate) => {
    if (successRate >= 95) return '#4caf50';
    if (successRate >= 85) return '#ff9800';
    return '#f44336';
  };

  //pie chart data generation

  const generatePieChartData = () => {
    if (!reportData || !reportData.lossByType) return null;
    
    const data = Object.entries(reportData.lossByType).map(([type, data], index) => ({
      type,
      value: data.estimatedLoss,
      count: data.count,
      color: ['#ff6b6b', '#4ecdc4', '#45b7d1'][index] || '#95a5a6'
    }));
    
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    let cumulativePercentage = 0;
    return data.map(item => {
      const percentage = total > 0 ? (item.value / total) * 100 : 0;
      const startAngle = cumulativePercentage * 3.6; // 3.6 degrees per 1%
      const endAngle = (cumulativePercentage + percentage) * 3.6;
      cumulativePercentage += percentage;
      
      return {
        ...item,
        percentage: percentage.toFixed(1),
        startAngle,
        endAngle
      };
    });
  };


// Create SVG Path for each Pie Slice

  const createSVGPath = (startAngle, endAngle, radius = 80) => {
    const centerX = 100;
    const centerY = 100;
    
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;
    
    const x1 = centerX + radius * Math.cos(startAngleRad);
    const y1 = centerY + radius * Math.sin(startAngleRad);
    const x2 = centerX + radius * Math.cos(endAngleRad);
    const y2 = centerY + radius * Math.sin(endAngleRad);
    
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
    
    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  const exportToCSV = () => {
    if (!reportData || !reportData.returns) return;

    const csvContent = [
      ['Return ID', 'Type', 'Date', 'Supplier', 'Reason', 'Damage Level', 'Estimated Loss', 'Actual Loss', 'Status'].join(','),
      ...reportData.returns.map(ret => [
        ret._id.slice(-8),
        ret.returnType,
        new Date(ret.date).toLocaleDateString(),
        ret.supplierName || 'N/A',
        ret.reason,
        ret.damageLevel,
        ret.estimatedLoss || 0,
        ret.actualLoss || 0,
        ret.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `returns_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <ReturnLayout>
        <div className="financial-reports">
          <div className="loading">Loading reports...</div>
        </div>
      </ReturnLayout>
    );
  }

  return (
    <ReturnLayout>
      <div className="financial-reports">
      
      <div className="reports-header">
        <h1>Financial Loss Reports</h1>
        <p>Track and analyze financial losses from returns and damages</p>
      </div>

      <div className="filters-section">
        <div className="filter-row">
          <div className="filter-group">
            <label htmlFor="startDate">Start Date</label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="filter-group">
            <label htmlFor="endDate">End Date</label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="filter-group">
            <label htmlFor="returnType">Return Type</label>
            <select
              id="returnType"
              name="returnType"
              value={filters.returnType}
              onChange={handleFilterChange}
            >
              <option value="">All Types</option>
              <option value="Inbound">Inbound</option>
              <option value="In Storage">In Storage</option>
              <option value="Outbound">Outbound</option>
            </select>
          </div>
          
          <div className="filter-actions">
            <button onClick={applyFilters} className="btn btn-primary">
              Apply Filters
            </button>
            <button onClick={resetFilters} className="btn btn-secondary">
              Reset
            </button>
          </div>
        </div>
      </div>

      {reportData && (
        <>
          <div className="summary-cards">
            <div className="summary-card">
              <h3>Total Returns</h3>
              <div className="summary-value">{reportData.summary.totalReturns}</div>
            </div>
            
            <div className="summary-card">
              <h3>Estimated Loss</h3>
              <div className="summary-value">
                ${reportData.summary.totalEstimatedLoss.toFixed(2)}
              </div>
            </div>
            
            <div className="summary-card">
              <h3>Actual Loss</h3>
              <div className="summary-value">
                ${reportData.summary.totalActualLoss.toFixed(2)}
              </div>
            </div>
            
            <div className="summary-card">
              <h3>Average Loss per Return</h3>
              <div className="summary-value">
                ${reportData.summary.totalReturns > 0 
                  ? (reportData.summary.totalEstimatedLoss / reportData.summary.totalReturns).toFixed(2)
                  : '0.00'
                }
              </div>
            </div>
          </div>

          <div className="report-sections">
            <div className="report-section">
              <div className="section-header">
                <h2>Financial Loss Distribution</h2>
                <button onClick={exportToCSV} className="btn btn-info">
                  Export CSV
                </button>
              </div>
              
              <div className="chart-container">
                <div className="pie-chart-section">
                  <h3>Loss by Return Type (Pie Chart)</h3>
                  <div className="pie-chart-wrapper">
                    <div className="pie-chart">
                      {generatePieChartData() && generatePieChartData().length > 0 ? (
                        <svg width="200" height="200" viewBox="0 0 200 200">
                          {generatePieChartData().map((item, index) => (
                            <path
                              key={item.type}
                              d={createSVGPath(item.startAngle, item.endAngle)}
                              fill={item.color}
                              stroke="#fff"
                              strokeWidth="2"
                              className="pie-slice"
                            />
                          ))}
                        </svg>
                      ) : (
                        <div className="no-data-chart">
                          <p>No data available for pie chart</p>
                        </div>
                      )}
                    </div>
                    <div className="pie-chart-legend">
                      {generatePieChartData() && generatePieChartData().length > 0 ? (
                        generatePieChartData().map((item) => (
                          <div key={item.type} className="legend-item">
                            <div 
                              className="legend-color" 
                              style={{ backgroundColor: item.color }}
                            />
                            <div className="legend-text">
                              <span className="legend-label">{item.type}</span>
                              <span className="legend-value">
                                ${item.value.toFixed(2)} ({item.percentage}%)
                              </span>
                              <span className="legend-count">
                                {item.count} returns
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="no-data-legend">
                          <p>No data available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="loss-by-type">
                  <h3>Detailed Breakdown</h3>
                  {Object.entries(reportData.lossByType).map(([type, data]) => (
                    <div key={type} className="type-card">
                      <h4>{type}</h4>
                      <div className="type-stats">
                        <div className="stat">
                          <span className="stat-label">Count:</span>
                          <span className="stat-value">{data.count}</span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Estimated Loss:</span>
                          <span className="stat-value">${data.estimatedLoss.toFixed(2)}</span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Actual Loss:</span>
                          <span className="stat-value">${data.actualLoss.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {Object.keys(reportData.lossBySupplier).length > 0 && (
              <div className="report-section">
                <h2>Loss by Supplier (Inbound Returns)</h2>
                <div className="supplier-losses">
                  {Object.entries(reportData.lossBySupplier).map(([supplier, data]) => (
                    <div key={supplier} className="supplier-card">
                      <h4>{supplier}</h4>
                      <div className="supplier-stats">
                        <div className="stat">
                          <span className="stat-label">Returns:</span>
                          <span className="stat-value">{data.count}</span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Estimated Loss:</span>
                          <span className="stat-value">${data.estimatedLoss.toFixed(2)}</span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Actual Loss:</span>
                          <span className="stat-value">${data.actualLoss.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <div className="report-section">
        <h2>Supplier Performance</h2>
        <div className="supplier-performance">
          {supplierPerformance.length > 0 ? (
            <div className="performance-table">
              <div className="table-header">
                <div className="header-cell">Supplier</div>
                <div className="header-cell">Success Rate</div>
                <div className="header-cell">Total Deliveries</div>
                <div className="header-cell">Defective Deliveries</div>
                <div className="header-cell">Last Updated</div>
              </div>
              
              {supplierPerformance.map(supplier => (
                <div key={supplier._id} className="table-row">
                  <div className="table-cell">{supplier.Name}</div>
                  <div className="table-cell">
                    <span 
                      className="success-rate"
                      style={{ color: getPerformanceColor(supplier.successRate) }}
                    >
                      {supplier.successRate.toFixed(1)}%
                    </span>
                  </div>
                  <div className="table-cell">{supplier.totalDeliveries}</div>
                  <div className="table-cell">{supplier.defectiveDeliveries}</div>
                  <div className="table-cell">
                    {new Date(supplier.lastRatingUpdate).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No supplier performance data available</p>
          )}
        </div>
      </div>

      {reportData && reportData.returns && reportData.returns.length > 0 && (
        <div className="report-section">
          <h2>Recent Returns Details</h2>
          <div className="returns-details">
            {reportData.returns.slice(0, 10).map(returnItem => (
              <div key={returnItem._id} className="return-detail-card">
                <div className="return-detail-header">
                  <span className="return-id">#{returnItem._id.slice(-8)}</span>
                  <span className={`return-type-badge ${returnItem.returnType.toLowerCase().replace(' ', '-')}`}>
                    {returnItem.returnType}
                  </span>
                  <span className="return-date">
                    {new Date(returnItem.date).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="return-detail-body">
                  <p><strong>Reason:</strong> {returnItem.reason}</p>
                  <p><strong>Damage Level:</strong> {returnItem.damageLevel}</p>
                  {returnItem.supplierName && (
                    <p><strong>Supplier:</strong> {returnItem.supplierName}</p>
                  )}
                  <p><strong>Quantity:</strong> {returnItem.quantityAffected}</p>
                  <div className="loss-info">
                    <span><strong>Estimated Loss:</strong> ${(returnItem.estimatedLoss || 0).toFixed(2)}</span>
                    <span><strong>Actual Loss:</strong> ${(returnItem.actualLoss || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </ReturnLayout>
  );
}

export default FinancialReports;
