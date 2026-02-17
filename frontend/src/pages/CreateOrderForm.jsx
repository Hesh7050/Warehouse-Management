import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { addOrder } from "../services/orderService";
import "./CreateOrderForm.css";
import { getAllClothingItems } from "../services/clothingItemService";

function CreateOrderForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    customer_Name: "",
    email: "",
    contact_No: "",
    order_type: "sales_Order",
    order_Status: "CONFIRMED", // fixed
    description: "",
    delivery_Address: {
      street: "",
      city: "",
      district: "",
    },
    order_Items: [],
    sub_Total: 0,
    tax: 0,
    discount: 0,
    grand_Total: 0,
  });

  const [itemForms, setItemForms] = useState([
    { product_Name: "", size: "", color: "", quantity: 1, price: 0 },
  ]);

  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const [availableItems, setAvailableItems] = useState([]);
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);

  // ✅ Sri Lankan Districts
  const districts = [
    "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya",
    "Galle", "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar",
    "Vavuniya", "Mullaitivu", "Batticaloa", "Ampara", "Trincomalee",
    "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa", "Badulla",
    "Monaragala", "Ratnapura", "Kegalle"
  ];

  // Fetch available clothing items
  useEffect(() => {
    const fetchAvailableItems = async () => {
      try {
        const response = await getAllClothingItems();
        setAvailableItems(response.data || []);
      } catch (err) {
        console.error("Error fetching available items:", err);
      }
    };
    fetchAvailableItems();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      delivery_Address: {
        ...prev.delivery_Address,
        [name]: value,
      },
    }));
  };

  const handleItemFormChange = (index, e) => {
    const { name, value } = e.target;
    const updated = [...itemForms];
    updated[index][name] =
      name === "quantity" || name === "price" ? Number(value) : value;
    setItemForms(updated);
  };

  const addItemSection = () => {
    setItemForms((prev) => [
      ...prev,
      { product_Name: "", size: "", color: "", quantity: 1, price: 0 },
    ]);
  };

  const removeItem = (index) => {
    setItemForms((prev) => prev.filter((_, i) => i !== index));
  };

  // Auto calculate totals
  useEffect(() => {
    const subTotal = itemForms.reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
      0
    );
    const tax = subTotal * 0.1;
    const discount = subTotal > 100 ? subTotal * 0.05 : 0;
    const grandTotal = subTotal + tax - discount;

    setFormData((prev) => ({
      ...prev,
      order_Items: itemForms,
      sub_Total: subTotal,
      tax,
      discount,
      grand_Total: grandTotal,
    }));
  }, [itemForms]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addOrder(formData);
      setStatusMessage("Order created successfully!");
      setErrorMessage(null);
      setTimeout(() => navigate("/orders"), 1500);
    } catch (err) {
      console.error("Error creating order:", err);
      setErrorMessage("Failed to create order.");
      setStatusMessage(null);
    }
  };

  return (
    <div className="order-form-wrapper">
      <h1 className="order-form-title">Create New Order</h1>

      {statusMessage && (
        <div className="order-banner success">{statusMessage}</div>
      )}
      {errorMessage && <div className="order-banner error">{errorMessage}</div>}

      <form onSubmit={handleSubmit} className="order-form">
        {/* Date */}
        <div className="order-section">
          <label>Date</label>
          <input
            type="text"
            value={new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
            readOnly
            className="readonly-input"
          />
        </div>

        {/* Customer info */}
        <div className="order-section">
          <label>Customer Name</label>
          <input
            type="text"
            name="customer_Name"
            value={formData.customer_Name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="order-section">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="order-section">
          <label>Contact No</label>
          <input
            type="text"
            name="contact_No"
            value={formData.contact_No}
            onChange={handleChange}
            required
          />
        </div>

        <div className="order-section">
          <label>Order Type</label>
          <select
            name="order_type"
            value={formData.order_type}
            onChange={handleChange}
          >
            <option value="sales_Order">Sales</option>
            <option value="purchase_Order">Purchase</option>
          </select>
        </div>

        {/* Fixed Status */}
        <div className="order-section">
          <label>Status</label>
          <input
            type="text"
            name="order_Status"
            value="CONFIRMED"
            readOnly
            className="readonly-input"
          />
        </div>

        {/* Description */}
        <div className="order-section">
          <label>Description</label>
          <textarea
            name="description"
            placeholder="Enter order description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
          />
        </div>

        {/* Delivery Address */}
        <div className="order-subsection delivery-address-section">
          <h2>Delivery Address</h2>
          <div className="delivery-grid">
            <div className="delivery-field">
              <label>Street</label>
              <input
                type="text"
                name="street"
                placeholder="Street"
                value={formData.delivery_Address.street}
                onChange={handleAddressChange}
                required
              />
            </div>
            <div className="delivery-field">
              <label>City</label>
              <input
                type="text"
                name="city"
                placeholder="City"
                value={formData.delivery_Address.city}
                onChange={handleAddressChange}
                required
              />
            </div>
            <div className="delivery-field full-width">
              <label>District</label>
              <select
                name="district"
                value={formData.delivery_Address.district}
                onChange={handleAddressChange}
                required
              >
                <option value="">Select District</option>
                {districts.map((d, idx) => (
                  <option key={idx} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Available Items */}
        <div className="available-items-section">
          <h2>Available Items</h2>
          <div className="available-items-grid">
            {availableItems.map((item, index) => (
              <div
                key={item._id}
                className={`item-card ${
                  selectedItemIndex === index ? "item-selected" : ""
                }`}
                onClick={() => {
                  setItemForms((prev) => {
                    const newItem = {
                      product_Name: item.name,
                      size: item.size || "",
                      color: item.color || "",
                      quantity: 1,
                      price: item.price,
                    };
                    const emptyIndex = prev.findIndex(
                      (row) => !row.product_Name
                    );
                    if (emptyIndex !== -1) {
                      const updated = [...prev];
                      updated[emptyIndex] = newItem;
                      return updated;
                    } else {
                      return [...prev, newItem];
                    }
                  });
                  setSelectedItemIndex(index);
                }}
              >
                <p className="item-name">{item.name}</p>
                <p className="item-price">${item.price.toFixed(2)}</p>
                {selectedItemIndex === index && (
                  <span className="item-badge">Selected</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Order Items */}
        <div className="order-subsection">
          <h2>Order Items</h2>
          {itemForms.map((item, index) => (
            <div key={index} className="order-item-form">
              <input
                type="text"
                name="product_Name"
                placeholder="Product Name"
                value={item.product_Name}
                onChange={(e) => handleItemFormChange(index, e)}
              />
              <select
                name="size"
                value={item.size}
                onChange={(e) => handleItemFormChange(index, e)}
              >
                <option value="">Select Size</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
              </select>
              <select
                name="color"
                value={item.color}
                onChange={(e) => handleItemFormChange(index, e)}
              >
                <option value="">Select Color</option>
                <option value="Black">Black</option>
                <option value="Gray">Gray</option>
                <option value="Navy">Navy</option>
                <option value="White">White</option>
                <option value="Blue">Blue</option>
                <option value="Red">Red</option>
                <option value="Pink">Pink</option>
              </select>
              <input
                type="number"
                name="quantity"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => handleItemFormChange(index, e)}
              />
              <input
                type="number"
                name="price"
                placeholder="Price"
                value={item.price}
                onChange={(e) => handleItemFormChange(index, e)}
              />
              <button
                type="button"
                className="btn-remove"
                onClick={() => removeItem(index)}
              >
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="btn-add" onClick={addItemSection}>
            + Add Another Item
          </button>
        </div>

        {/* Summary */}
        <div className="order-summary">
          <p><strong>Subtotal:</strong> ${formData.sub_Total.toFixed(2)}</p>
          <p><strong>Tax (10%):</strong> ${formData.tax.toFixed(2)}</p>
          <p><strong>Discount:</strong> -${formData.discount.toFixed(2)}</p>
          <p><strong>Grand Total:</strong> ${formData.grand_Total.toFixed(2)}</p>
          {formData.description && (
            <p><strong>Description:</strong> {formData.description}</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="order-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate("/orders")}
          >
            Cancel Order
          </button>
          <button type="submit" className="btn-submit">
            Submit Order
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateOrderForm;