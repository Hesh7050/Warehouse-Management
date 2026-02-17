import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReturnLayout from './ReturnLayout';
import './ReturnForm.css';

function InStorageReturnForm() {
  const navigate = useNavigate();
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [formData, setFormData] = useState({
    returnType: 'In Storage',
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
    fetchInventoryItems();
  }, []);

  const fetchInventoryItems = async () => {
    try {
      const response = await axios.get('/inventory');
      setInventoryItems(response.data.inventory || []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  const validateField = (name, value) => {
    let error = "";
    
    if (name === "itemSku") {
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
        error = "Please select a reason for the damage";
      }
    } else if (name === "reportedBy") {
      if (!value.trim()) {
        error = "Please enter who is reporting this damage";
      } else if (value.trim().length < 2) {
        error = "Name must be at least 2 characters";
      }
    } else if (name === "estimatedLoss") {
      if (value && (isNaN(value) || parseFloat(value) < 0)) {
        error = "Estimated loss must be a positive number";
      }
    } else if (name === "description") {
      if (!value.trim()) {
        error = "Please provide a detailed description of the damage";
      } else if (value.length < 10) {
        error = "Description must be at least 10 characters";
      } else if (value.length > 500) {
        error = "Description cannot exceed 500 characters";
      }
    } else if (name === "location") {
      if (!value.trim()) {
        error = "Please enter the storage location";
      }
    }
    
    return error;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Update form data first
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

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
      'itemSku', 'quantityAffected', 'reason', 'reportedBy', 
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
        alert('Storage damage recorded successfully!');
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
          <h1>Report Storage Damage</h1>
          <p>Record items damaged during storage</p>
        </div>

      <form onSubmit={handleSubmit} className="return-form">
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
                    {item.itemName} ({item.sku}) - {item.category} - {item.type}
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
                placeholder="Enter batch or lot number if available (e.g., BATCH-2024-001)"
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
              <label htmlFor="location">Storage Location *</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Set your location - warehouse section, shelf, bin number"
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
              <label htmlFor="reason">Reason for Damage *</label>
              <select
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                required
              >
                <option value="">Select reason for damage</option>
                <option value="Water Damage">Water Damage</option>
                <option value="Fire Damage">Fire Damage</option>
                <option value="Pest Damage">Pest Damage</option>
                <option value="Temperature Damage">Temperature Damage</option>
                <option value="Humidity Damage">Humidity Damage</option>
                <option value="Physical Damage">Physical Damage</option>
                <option value="Contamination">Contamination</option>
                <option value="Deterioration">Natural Deterioration</option>
                <option value="Theft">Theft</option>
                <option value="Mishandling">Mishandling</option>
                <option value="Equipment Failure">Equipment Failure</option>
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
                <option value="Dispose">Dispose</option>
                <option value="Adjust">Adjust Quantity</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Detailed Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="4"
              placeholder="Describe how the damage occurred, when it was discovered, and what preventive measures are needed"
              required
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
                placeholder="Enter your name or the person reporting this damage"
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

        <div className="form-section">
          <h3>Prevention Measures</h3>
          <div className="alert alert-warning">
            <strong>Important:</strong> Please consider what preventive measures can be taken to avoid similar damage in the future.
          </div>
          
          <div className="form-group">
            <label>Common Prevention Measures:</label>
            <ul style={{ marginTop: '10px', color: '#666' }}>
              <li>Improve storage conditions (temperature, humidity control)</li>
              <li>Better packaging or protective covering</li>
              <li>Regular inspection schedules</li>
              <li>Pest control measures</li>
              <li>Staff training on proper handling</li>
              <li>Equipment maintenance</li>
              <li>Security improvements</li>
            </ul>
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
            className="btn btn-warning"
          >
            {loading ? 'Recording...' : 'Record Damage'}
          </button>
        </div>
      </form>
      </div>
    </ReturnLayout>
  );
}

export default InStorageReturnForm;
