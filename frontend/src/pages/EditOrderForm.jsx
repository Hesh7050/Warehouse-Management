import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getOrderById, updateOrder } from "../services/orderService";
import "./EditOrderForm.css";

function EditOrderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [newItem, setNewItem] = useState({
    product_Name: "",
    size: "",
    color: "",
    quantity: 1,
    price: 0,
  });
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await getOrderById(id);
        setFormData(response.data);
      } catch (err) {
        console.error("Error fetching order:", err);
        setErrorMessage("Failed to load order.");
      }
    };
    fetchOrder();
  }, [id]);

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

  const handleItemChange = (e) => {
    const { name, value } = e.target;
    setNewItem((prev) => ({
      ...prev,
      [name]: name === "quantity" || name === "price" ? Number(value) : value,
    }));
  };

  const recalculateTotals = (items) => {
    const subTotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const tax = subTotal * 0.1;
    const discount = subTotal > 100 ? subTotal * 0.05 : 0;
    const grandTotal = subTotal + tax - discount;
    return { sub_Total: subTotal, tax, discount, grand_Total: grandTotal };
  };

  const addItem = () => {
    if (
      !newItem.product_Name ||
      !newItem.size ||
      !newItem.color ||
      newItem.quantity <= 0 ||
      newItem.price <= 0
    ) {
      setErrorMessage("Please fill out all item fields correctly.");
      return;
    }

    const updatedItems = [...formData.order_Items, newItem];
    const totals = recalculateTotals(updatedItems);

    setFormData((prev) => ({
      ...prev,
      order_Items: updatedItems,
      ...totals,
    }));

    setNewItem({
      product_Name: "",
      size: "",
      color: "",
      quantity: 1,
      price: 0,
    });

    setErrorMessage(null);
  };

  const removeItem = (index) => {
    const updatedItems = formData.order_Items.filter((_, i) => i !== index);
    const totals = recalculateTotals(updatedItems);

    setFormData((prev) => ({
      ...prev,
      order_Items: updatedItems,
      ...totals,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateOrder(id, formData);
      setStatusMessage("Order updated successfully!");
      setErrorMessage(null);
      setTimeout(() => navigate("/orders"), 1500);
    } catch (err) {
      console.error("Error updating order:", err);
      setErrorMessage("Failed to update order.");
      setStatusMessage(null);
    }
  };

  if (!formData) {
    return <div className="edit-loading">Loading order...</div>;
  }

  return (
    <div className="edit-form-wrapper">
      <h1 className="edit-form-title">Edit Order</h1>

      {statusMessage && (
        <div className="edit-banner success">{statusMessage}</div>
      )}
      {errorMessage && <div className="edit-banner error">{errorMessage}</div>}

      <form onSubmit={handleSubmit} className="edit-form">
        {/* ✅ Customer Name (READ-ONLY) */}
        <div className="edit-section">
          <label>Customer Name</label>
          <input
            type="text"
            name="customer_Name"
            value={formData.customer_Name}
            readOnly
            className="readonly-input"
          />
        </div>

        <div className="edit-section">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="edit-section">
          <label>Contact No</label>
          <input
            type="text"
            name="contact_No"
            value={formData.contact_No}
            onChange={handleChange}
            required
          />
        </div>

        <div className="edit-section">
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

        <div className="edit-section">
          <label>Status</label>
          <select
            name="order_Status"
            value={formData.order_Status}
            onChange={handleChange}
          >
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SUCCESSFUL">Successful</option>
          </select>
        </div>

        <div className="edit-subsection">
          <h2>Delivery Address</h2>
          <input
            type="text"
            name="street"
            placeholder="Street"
            value={formData.delivery_Address.street}
            onChange={handleAddressChange}
            required
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            value={formData.delivery_Address.city}
            onChange={handleAddressChange}
            required
          />
          <input
            type="text"
            name="district"
            placeholder="District"
            value={formData.delivery_Address.district}
            onChange={handleAddressChange}
            required
          />
        </div>

        <div className="edit-subsection">
          <h2>Order Items</h2>
          <div className="edit-item-form">
            <input
              type="text"
              name="product_Name"
              placeholder="Product Name"
              value={newItem.product_Name}
              onChange={handleItemChange}
            />
            <input
              type="text"
              name="size"
              placeholder="Size"
              value={newItem.size}
              onChange={handleItemChange}
            />
            <input
              type="text"
              name="color"
              placeholder="Color"
              value={newItem.color}
              onChange={handleItemChange}
            />
            <input
              type="number"
              name="quantity"
              placeholder="Qty"
              value={newItem.quantity}
              onChange={handleItemChange}
            />
            <input
              type="number"
              name="price"
              placeholder="Price"
              value={newItem.price}
              onChange={handleItemChange}
            />
            <button type="button" onClick={addItem} className="btn-add">
              Add Item
            </button>
          </div>

          {formData.order_Items.length > 0 && (
            <table className="edit-items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Size</th>
                  <th>Color</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Remove</th>
                </tr>
              </thead>
              <tbody>
                {formData.order_Items.map((item, index) => (
                  <tr key={index}>
                    <td>{item.product_Name}</td>
                    <td>{item.size}</td>
                    <td>{item.color}</td>
                    <td>{item.quantity}</td>
                    <td>${Number(item.price ?? 0).toFixed(2)}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="btn-remove"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="edit-summary">
          <p><strong>Subtotal:</strong> ${Number(formData.sub_Total ?? 0).toFixed(2)}</p>
          <p><strong>Tax (10%):</strong> ${Number(formData.tax ?? 0).toFixed(2)}</p>
          <p><strong>Discount:</strong> -${Number(formData.discount ?? 0).toFixed(2)}</p>
          <p><strong>Grand Total:</strong> ${Number(formData.grand_Total ?? 0).toFixed(2)}</p>
        </div>

        {/* === Actions === */}
        <div className="edit-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate("/orders")}
          >
            Cancel
          </button>
          <button type="submit" className="btn-submit">Update Order</button>
        </div>
      </form>
    </div>
  );
}

export default EditOrderForm;