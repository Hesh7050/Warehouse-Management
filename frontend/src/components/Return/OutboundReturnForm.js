import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReturnLayout from './ReturnLayout';
import './ReturnForm.css';

function OutboundReturnForm() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [formData, setFormData] = useState({
    returnType: 'Outbound',
    orderId: '',
    productId: '',
    itemSku: '',
    reason: '',
    damageLevel: 'Minor',
    estimatedLoss: 0,
    inventoryAction: 'Remove',
    quantityAffected: 1,
    reportedBy: '',
    description: '',
    location: 'Customer Location',
    images: []
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/orders');
      console.log('Orders response:', response.data);
      
      // Get all orders first
      const allOrders = response.data.orders || [];
      console.log('All orders:', allOrders);
      
      // Filter for delivered orders that can be returned
      const deliveredOrders = allOrders.filter(order => 
        order.order_Status === 'DELIVERED' || order.order_Status === 'SUCCESSFUL'
      );
      
      console.log('Delivered orders:', deliveredOrders);
      
      // If no delivered orders, show all orders for debugging
      if (deliveredOrders.length === 0) {
        console.log('No delivered orders found, showing all orders');
        setOrders(allOrders);
      } else {
        setOrders(deliveredOrders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      // Set empty array on error to prevent issues
      setOrders([]);
    }
  };

  const validateField = (name, value) => {
    let error = "";
    
    if (name === "orderId") {
      if (!value) {
        error = "Please select an order";
      }
    } else if (name === "productId") {
      if (!value) {
        error = "Please select a product from the order";
      }
    } else if (name === "quantityAffected") {
      if (!value || value < 1) {
        error = "Quantity must be at least 1";
      } else if (value > 1000) {
        error = "Quantity cannot exceed 1000 units";
      } else if (!Number.isInteger(parseFloat(value))) {
        error = "Quantity must be a whole number";
      } else if (selectedOrder && formData.productId) {
        const selectedProduct = selectedOrder.order_Items?.find(item => item.product_Name === formData.productId);
        if (selectedProduct && parseInt(value) > selectedProduct.quantity) {
          error = `Quantity cannot exceed ${selectedProduct.quantity} (available in order)`;
        }
      }
    } else if (name === "itemSku") {
      if (formData.inventoryAction === "Adjust" && !value) {
        error = "Inventory SKU is required when restocking to inventory";
      } else if (value && !/^pro\d{3,}$/.test(value)) {
        error = "Product ID must be in format pro123 (e.g., pro123, pro1234)";
      }
    } else if (name === "reason") {
      if (!value) {
        error = "Please select a reason for the return";
      }
    } else if (name === "reportedBy") {
      if (!value.trim()) {
        error = "Please enter who is processing this return";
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

    // When order is selected, populate order details
    if (name === 'orderId') {
      console.log('Order ID selected:', value);
      const order = orders.find(o => o.order_id === value);
      console.log('Found order:', order);
      setSelectedOrder(order);
      
      // Reset product selection when order changes
      setFormData(prev => ({
        ...prev,
        [name]: value,
        productId: '', // Reset product selection
        quantityAffected: 1 // Reset quantity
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
      'orderId', 'productId', 'quantityAffected', 'reason', 'reportedBy', 
      'itemSku', 'estimatedLoss', 'description'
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
        alert('Customer return processed successfully!');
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
          <h1>Process Customer Return</h1>
          <p>Handle outbound returns from customers</p>
          
          {/* Debug information - remove in production */}
          <div style={{ 
            background: '#f0f0f0', 
            padding: '10px', 
            margin: '10px 0', 
            borderRadius: '5px',
            fontSize: '12px'
          }}>
            <strong>Debug Info:</strong><br/>
            Orders loaded: {orders.length}<br/>
            Selected order: {selectedOrder ? selectedOrder.order_id : 'None'}<br/>
            Order items: {selectedOrder?.order_Items?.length || 0}<br/>
            Selected product: {formData.productId || 'None'}
          </div>
        </div>

      <form onSubmit={handleSubmit} className="return-form">
        <div className="form-section">
          <h3>Order Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="orderId">Order Number *</label>
              <select
                id="orderId"
                name="orderId"
                value={formData.orderId}
                onChange={handleInputChange}
                required
                className={validationErrors.orderId ? 'error' : ''}
              >
                <option value="">
                  {orders.length === 0 
                    ? "No orders available" 
                    : "Select an order to process return"
                  }
                </option>
                {orders.map(order => (
                  <option key={order._id} value={order.order_id}>
                    {order.order_id} - {order.customer_Name} - ${order.sub_Total} - {order.order_Status}
                  </option>
                ))}
              </select>
              {validationErrors.orderId && (
                <div className="error-message">
                  {validationErrors.orderId}
                </div>
              )}
            </div>
          </div>

          {selectedOrder && (
            <div className="order-details">
              <h4>Order Details</h4>
              <div className="order-info">
                <p><strong>Customer:</strong> {selectedOrder.customer_Name}</p>
                <p><strong>Email:</strong> {selectedOrder.email}</p>
                <p><strong>Phone:</strong> {selectedOrder.contact_No}</p>
                <p><strong>Order Date:</strong> {new Date(selectedOrder.order_Date).toLocaleDateString()}</p>
                <p><strong>Status:</strong> {selectedOrder.order_Status}</p>
                <p><strong>Total:</strong> ${selectedOrder.sub_Total}</p>
                <p><strong>Items in Order:</strong> {selectedOrder.order_Items?.length || 0}</p>
              </div>
            </div>
          )}
        </div>

        <div className="form-section">
          <h3>Product Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="productId">Product *</label>
              <select
                id="productId"
                name="productId"
                value={formData.productId}
                onChange={handleInputChange}
                required
                disabled={!selectedOrder || !selectedOrder.order_Items || selectedOrder.order_Items.length === 0}
                className={validationErrors.productId ? 'error' : ''}
              >
                <option value="">
                  {!selectedOrder 
                    ? "Select an order first" 
                    : !selectedOrder.order_Items || selectedOrder.order_Items.length === 0
                    ? "No items in this order"
                    : "Select a product from the order"
                  }
                </option>
                {selectedOrder?.order_Items?.map((item, index) => (
                  <option key={index} value={item.product_Name}>
                    {item.product_Name} - ${item.price} x {item.quantity}
                    {item.size && ` (Size: ${item.size})`}
                    {item.color && ` (Color: ${item.color})`}
                  </option>
                ))}
              </select>
              {validationErrors.productId && (
                <div className="error-message">
                  {validationErrors.productId}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="quantityAffected">Quantity Being Returned *</label>
              <input
                type="number"
                id="quantityAffected"
                name="quantityAffected"
                value={formData.quantityAffected}
                onChange={handleInputChange}
                min="1"
                max={Math.min(1000, selectedOrder?.order_Items.find(item => item.product_Name === formData.productId)?.quantity || 1)}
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
              <label htmlFor="itemSku">Inventory SKU (if restocking)</label>
              <input
                type="text"
                id="itemSku"
                name="itemSku"
                value={formData.itemSku}
                onChange={handleInputChange}
                placeholder="Enter inventory SKU if item will be restocked (e.g., pro123)"
                className={validationErrors.itemSku ? 'error' : ''}
              />
              {validationErrors.itemSku && (
                <div className="error-message">
                  {validationErrors.itemSku}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="location">Return Location</label>
              <select
                id="location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
              >
                <option value="">Select return location</option>
                <option value="Customer Location">Customer Location</option>
                <option value="Warehouse">Warehouse</option>
                <option value="Store">Store</option>
                <option value="Delivery Point">Delivery Point</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Return Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reason">Reason for Return *</label>
              <select
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                required
                className={validationErrors.reason ? 'error' : ''}
              >
                <option value="">Select reason for return</option>
                <option value="Defective Product">Defective Product</option>
                <option value="Wrong Size">Wrong Size</option>
                <option value="Wrong Color">Wrong Color</option>
                <option value="Wrong Item">Wrong Item</option>
                <option value="Damaged in Transit">Damaged in Transit</option>
                <option value="Not as Described">Not as Described</option>
                <option value="Customer Changed Mind">Customer Changed Mind</option>
                <option value="Quality Issues">Quality Issues</option>
                <option value="Late Delivery">Late Delivery</option>
                <option value="Duplicate Order">Duplicate Order</option>
                <option value="Other">Other</option>
              </select>
              {validationErrors.reason && (
                <div className="error-message">
                  {validationErrors.reason}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="damageLevel">Condition of Returned Item *</label>
              <select
                id="damageLevel"
                name="damageLevel"
                value={formData.damageLevel}
                onChange={handleInputChange}
                required
              >
                <option value="Minor">Good Condition (Minor issues)</option>
                <option value="Major">Poor Condition (Major issues)</option>
                <option value="Total Loss">Unusable (Total loss)</option>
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
                <option value="Adjust">Restock to Inventory</option>
                <option value="Remove">Remove (Cannot be resold)</option>
                <option value="Dispose">Dispose</option>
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
              placeholder="Describe the return details, customer feedback, item condition, and any other relevant information"
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Processing Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reportedBy">Processed By *</label>
              <input
                type="text"
                id="reportedBy"
                name="reportedBy"
                value={formData.reportedBy}
                onChange={handleInputChange}
                placeholder="Enter your name or staff member processing this return"
                required
                className={validationErrors.reportedBy ? 'error' : ''}
              />
              {validationErrors.reportedBy && (
                <div className="error-message">
                  {validationErrors.reportedBy}
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="images">Upload Images (Proof of Return/Condition)</label>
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
          <h3>Refund Information</h3>
          <div className="alert alert-warning">
            <strong>Note:</strong> This return will update the order status. Refund processing should be handled separately through your payment system.
          </div>
          
          {selectedOrder && (
            <div className="refund-calculation">
              <p><strong>Original Item Price:</strong> $
                {selectedOrder.order_Items.find(item => item.product_Name === formData.productId)?.price || 0}
              </p>
              <p><strong>Quantity:</strong> {formData.quantityAffected}</p>
              <p><strong>Potential Refund:</strong> $
                {((selectedOrder.order_Items.find(item => item.product_Name === formData.productId)?.price || 0) * formData.quantityAffected).toFixed(2)}
              </p>
            </div>
          )}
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
            className="btn btn-info"
          >
            {loading ? 'Processing...' : 'Process Return'}
          </button>
        </div>
      </form>
      </div>
    </ReturnLayout>
  );
}

export default OutboundReturnForm;
