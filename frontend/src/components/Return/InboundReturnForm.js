import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReturnLayout from './ReturnLayout';
import './ReturnForm.css';

function InboundReturnForm() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [formData, setFormData] = useState({
    returnType: 'Inbound',
    supplierId: '',
    supplierName: '',
    itemSku: '',
    reason: '',
    damageLevel: 'Minor',
    estimatedLoss: 0,
    inventoryAction: 'Remove',
    quantityAffected: 1,
    reportedBy: '',
    description: '',
    location: '',
    batchNumber: '',
    images: []
  });

  useEffect(() => {
    fetchSuppliers();
    fetchInventoryItems();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const response = await axios.get('/suppliers');
      setSuppliers(response.data.suppliers || []);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    }
  };

  const fetchInventoryItems = async () => {
    try {
      const response = await axios.get('/inventory');
      // Filter for raw materials only
      const rawMaterials = response.data.inventory?.filter(item => 
        item.type === 'RawMaterial'
      ) || [];
      setInventoryItems(rawMaterials);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  const validateField = (name, value) => {
    let error = "";
    
    if (name === "supplierId") {
      if (!value) {
        error = "Please select a supplier";
      }
    } else if (name === "itemSku") {
      if (!value) {
        error = "Please select an inventory item";
      } else if (value && !/^pro\d{3,}$/.test(value)) {
        error = "Product ID must be in format pro123 (e.g., pro123, pro1234)";
      }
    } else if (name === "quantityAffected") {
      if (!value || value < 1) {
        error = "Quantity must be at least 1";
      } else if (value > 1000) {
        error = "Quantity cannot exceed 1000 units";
      } else if (!Number.isInteger(parseFloat(value))) {
        error = "Quantity must be a whole number";
      }
    } else if (name === "batchNumber") {
      if (value && value.length < 3) {
        error = "Batch number must be at least 3 characters";
      } else if (value && value.length > 20) {
        error = "Batch number cannot exceed 20 characters";
      } else if (value && !/^[A-Za-z0-9\-_]+$/.test(value)) {
        error = "Batch number can only contain letters, numbers, hyphens, and underscores";
      }
    } else if (name === "reason") {
      if (!value) {
        error = "Please select a reason for the return";
      }
    } else if (name === "reportedBy") {
      if (!value.trim()) {
        error = "Please enter who is reporting this return";
      } else if (value.trim().length < 2) {
        error = "Name must be at least 2 characters";
      }
    } else if (name === "estimatedLoss") {
      if (value && (isNaN(value) || parseFloat(value) < 0)) {
        error = "Estimated loss must be a positive number";
      }
    } else if (name === "description") {
      if (value && value.length > 500) {
        error = "Description cannot exceed 500 characters";
      }
    } else if (name === "location") {
      if (!value.trim()) {
        error = "Please enter the location where damage was discovered";
      }
    }
    
    return error;
  };

  const calculateRatingDecrease = (damageLevel) => {
    switch (damageLevel) {
      case 'Minor':
        return 2; // 2% decrease for minor damage
      case 'Major':
        return 5; // 5% decrease for major damage
      case 'Total Loss':
        return 10; // 10% decrease for total loss
      default:
        return 2;
    }
  };

  const getRatingClass = (rating) => {
    if (rating >= 90) return 'excellent';
    if (rating >= 80) return 'good';
    if (rating >= 70) return 'fair';
    if (rating >= 60) return 'poor';
    return 'critical';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Update form data first
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-fill supplier name when supplier is selected
    if (name === 'supplierId') {
      const supplier = suppliers.find(s => s._id === value);
      setSelectedSupplier(supplier);
      setFormData(prev => ({
        ...prev,
        supplierName: supplier ? supplier.Name : ''
      }));
    }

    // Validate the field after a short delay to allow state to update
    setTimeout(() => {
      const fieldError = validateField(name, value);
      setValidationErrors(prev => ({
        ...prev,
        [name]: fieldError
      }));
    }, 100);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    // In a real application, you would upload these to a server
    // For now, we'll just store the file names
    const imageNames = files.map(file => file.name);
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...imageNames]
    }));
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields before submission
    const newValidationErrors = {};
    
    // Validate all required fields
    const fieldsToValidate = [
      'supplierId', 'itemSku', 'quantityAffected', 'reason', 'reportedBy', 
      'estimatedLoss', 'description', 'location'
    ];
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newValidationErrors[field] = error;
      }
    });
    
    setValidationErrors(newValidationErrors);
    
    // Check if there are any validation errors
    if (Object.keys(newValidationErrors).length > 0) {
      alert("Please fix the validation errors before submitting.");
      return;
    }
    
    setLoading(true);

    try {

      const response = await axios.post('/returns', formData);
      
      if (response.status === 201) {
        alert('Inbound return recorded successfully!');
        navigate('/returns');
      }
    } catch (error) {
      console.error('Error submitting return:', error);
      alert('Error submitting return: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ReturnLayout>
      <div className="return-form-container">
        <div className="form-header">
          <h1>Report Inbound Return</h1>
          <p>Record damaged or wrong raw materials from suppliers</p>
        </div>

      <form onSubmit={handleSubmit} className="return-form">
        <div className="form-section">
          <h3>Supplier Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="supplierId">Supplier *</label>
              <select
                id="supplierId"
                name="supplierId"
                value={formData.supplierId}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a supplier</option>
                {suppliers.map(supplier => (
                  <option key={supplier._id} value={supplier._id}>
                    {supplier.Name} - {supplier.Material}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedSupplier && (
            <div className="supplier-rating-info">
              <h4>Supplier Performance Impact</h4>
              <div className="rating-display">
                <div className="current-rating">
                  <strong>Current Rating:</strong> 
                  <span className={`rating-badge ${getRatingClass(selectedSupplier.successRate || 100)}`}>
                    {selectedSupplier.successRate || 100}%
                  </span>
                </div>
                <div className="rating-impact">
                  <strong>Impact of This Return:</strong>
                  <div className="impact-details">
                    <div className="impact-item">
                      <span>Rating will decrease by:</span>
                      <span className="decrease-amount">
                        {calculateRatingDecrease(formData.damageLevel)}%
                      </span>
                    </div>
                    <div className="impact-item">
                      <span>New rating will be:</span>
                      <span className={`new-rating ${getRatingClass((selectedSupplier.successRate || 100) - calculateRatingDecrease(formData.damageLevel))}`}>
                        {(selectedSupplier.successRate || 100) - calculateRatingDecrease(formData.damageLevel)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="rating-warning">
                  <i className="warning-icon">⚠️</i>
                  <span>This return will negatively impact the supplier's performance rating</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="form-section">
          <h3>Item Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="itemSku">Inventory Item *</label>
              <select
                id="itemSku"
                name="itemSku"
                value={formData.itemSku}
                onChange={handleInputChange}
                required
                className={validationErrors.itemSku ? 'error' : ''}
              >
                <option value="">Select an inventory item</option>
                {inventoryItems.map(item => (
                  <option key={item._id} value={item.sku}>
                    {item.itemName} ({item.sku}) - {item.category}
                  </option>
                ))}
              </select>
              {validationErrors.itemSku && (
                <div className="error-message">
                  {validationErrors.itemSku}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="quantityAffected">Quantity Affected *</label>
              <input
                type="number"
                id="quantityAffected"
                name="quantityAffected"
                value={formData.quantityAffected}
                onChange={handleInputChange}
                min="1"
                max="1000"
                required
                className={validationErrors.quantityAffected ? 'error' : ''}
              />
              {validationErrors.quantityAffected && (
                <div className="error-message">
                  {validationErrors.quantityAffected}
                </div>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="batchNumber">Batch/Lot Number</label>
              <input
                type="text"
                id="batchNumber"
                name="batchNumber"
                value={formData.batchNumber}
                onChange={handleInputChange}
                placeholder="Enter batch or lot number from supplier (e.g., BATCH-2024-001)"
                maxLength="20"
                className={validationErrors.batchNumber ? 'error' : ''}
              />
              {validationErrors.batchNumber && (
                <div className="error-message">
                  {validationErrors.batchNumber}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="location">Location *</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Set your location - where was the damage discovered?"
                required
                className={validationErrors.location ? 'error' : ''}
              />
              {validationErrors.location && (
                <div className="error-message">
                  {validationErrors.location}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Damage Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reason">Reason for Return *</label>
              <select
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                required
              >
                <option value="">Select reason for return</option>
                <option value="Damaged on Arrival">Damaged on Arrival</option>
                <option value="Wrong Item Delivered">Wrong Item Delivered</option>
                <option value="Quality Issues">Quality Issues</option>
                <option value="Incorrect Specifications">Incorrect Specifications</option>
                <option value="Defective Material">Defective Material</option>
                <option value="Packaging Issues">Packaging Issues</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="damageLevel">Damage Level *</label>
              <select
                id="damageLevel"
                name="damageLevel"
                value={formData.damageLevel}
                onChange={handleInputChange}
                required
              >
                <option value="Minor">Minor</option>
                <option value="Major">Major</option>
                <option value="Total Loss">Total Loss</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="estimatedLoss">Estimated Financial Loss ($)</label>
              <input
                type="number"
                id="estimatedLoss"
                name="estimatedLoss"
                value={formData.estimatedLoss}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                placeholder="Enter estimated financial loss amount"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="inventoryAction">Inventory Action *</label>
              <select
                id="inventoryAction"
                name="inventoryAction"
                value={formData.inventoryAction}
                onChange={handleInputChange}
                required
              >
                <option value="Remove">Remove from Inventory</option>
                <option value="Return to Supplier">Return to Supplier</option>
                <option value="Dispose">Dispose</option>
                <option value="Adjust">Adjust Quantity</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Detailed Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="4"
              placeholder="Describe the damage details, quality issues, and any other relevant information about the supplier delivery"
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Documentation</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reportedBy">Reported By *</label>
              <input
                type="text"
                id="reportedBy"
                name="reportedBy"
                value={formData.reportedBy}
                onChange={handleInputChange}
                placeholder="Enter your name or the person reporting this issue"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="images">Upload Images (Proof of Damage)</label>
            <input
              type="file"
              id="images"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="file-input"
            />
            {formData.images.length > 0 && (
              <div className="uploaded-images">
                <p>Uploaded Images:</p>
                {formData.images.map((image, index) => (
                  <div key={index} className="image-item">
                    <span>{image}</span>
                    <button 
                      type="button" 
                      onClick={() => removeImage(index)}
                      className="remove-image-btn"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={() => navigate('/returns')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Submitting...' : 'Submit Return'}
          </button>
        </div>
      </form>
      </div>
    </ReturnLayout>
  );
}

export default InboundReturnForm;
