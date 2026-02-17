import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  getClothingItemById,
  createClothingItem,
  updateClothingItem,
} from "../services/clothingItemService";
import "./ClothingItemForm.css";

function ClothingItemForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    size: "",
    color: "",
    quantity: 0,
    price: 0,
    description: "",
    materials: [{ name: "", cost: 0 }],
    sizes: [],
    colors: [],
    inStock: false,
    stockQuantity: 0,
  });

  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (isEditMode) {
      const fetchItem = async () => {
        try {
          const response = await getClothingItemById(id);
          setFormData(response.data);
        } catch (err) {
          console.error("Error fetching item:", err);
          setErrorMessage("Failed to load item.");
        }
      };
      fetchItem();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let parsedValue = value;
    if (type === "checkbox") parsedValue = checked;
    if (["quantity", "price", "stockQuantity"].includes(name)) {
      parsedValue = Number(value);
    }
    setFormData((prev) => ({
      ...prev,
      [name]: parsedValue,
    }));
  };

  const handleMaterialChange = (index, field, value) => {
    const updatedMaterials = [...formData.materials];
    updatedMaterials[index][field] = field === "cost" ? Number(value) : value;
    setFormData((prev) => ({
      ...prev,
      materials: updatedMaterials,
    }));
  };

  const addMaterial = () => {
    setFormData((prev) => ({
      ...prev,
      materials: [...prev.materials, { name: "", cost: 0 }],
    }));
  };

  const removeMaterial = (index) => {
    const updatedMaterials = formData.materials.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      materials: updatedMaterials,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await updateClothingItem(id, formData);
        setStatusMessage("Item updated successfully!");
      } else {
        await createClothingItem(formData);
        setStatusMessage("Item created successfully!");
      }
      setErrorMessage(null);
      setTimeout(() => navigate("/clothing-items"), 1500);
    } catch (err) {
      console.error("Error saving item:", err);
      setErrorMessage("Failed to save item.");
      setStatusMessage(null);
    }
  };

  return (
    <div className="clothing-layout">
      {/* ✅ Sidebar */}
      <aside className="clothing-sidebar">
        <h2>👕 Clothing Items</h2>
        <ul>
          <li>
            <Link to="/clothing-items">All Items</Link>
          </li>
          <li>
            <Link to="/clothing-items/create">➕ Add Item</Link>
          </li>
        </ul>
      </aside>

      {/* ✅ Main Content */}
      <div className="clothing-main">
        {/* 🔹 Back Button */}
        <div className="top-nav">
          <button
            className="btn-back"
            onClick={() => navigate("/clothing-items")}
          >
            ← Back to Clothing Items
          </button>
        </div>

        {/* 🔹 Title */}
        <h1 className="form-title">
          {isEditMode ? "Edit Clothing Item" : "Add Clothing Item"}
        </h1>

        {statusMessage && (
          <div className="form-banner success">{statusMessage}</div>
        )}
        {errorMessage && <div className="form-banner error">{errorMessage}</div>}

        <form onSubmit={handleSubmit} className="form-content">
          {/* Name */}
          <div className="form-section">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Category Dropdown */}
          <div className="form-section">
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              <option value="Tops">Tops</option>
              <option value="Bottoms">Bottoms</option>
              <option value="Outerwear">Outerwear</option>
              <option value="Full Body">Full Body</option>
              <option value="Accessories">Accessories</option>
              <option value="Footwear">Footwear</option>
            </select>
          </div>

          {/* Sizes */}
          <div className="form-section">
            <label>Sizes</label>
            <div className="size-selector">
              {["XS", "S", "M", "L", "XL", "XXL", "XXXL"].map((size) => (
                <button
                  type="button"
                  key={size}
                  className={`size-chip ${
                    formData.sizes?.includes(size) ? "selected" : ""
                  }`}
                  onClick={() => {
                    const sizes = formData.sizes || [];
                    const updated = sizes.includes(size)
                      ? sizes.filter((s) => s !== size)
                      : [...sizes, size];
                    setFormData((prev) => ({ ...prev, sizes: updated }));
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
            <small className="size-helper">Click to select multiple sizes</small>
          </div>

          {/* Colors */}
          <div className="form-section">
            <label>Colors (comma-separated)</label>
            <input
              type="text"
              name="colors"
              value={formData.colors?.join(", ") || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  colors: e.target.value
                    .split(",")
                    .map((c) => c.trim())
                    .filter(Boolean),
                }))
              }
              placeholder="Red, Blue, Black"
            />
          </div>

          {/* Quantity */}
          <div className="form-section">
            <label>Quantity</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
            />
          </div>

          {/* Price */}
          <div className="form-section">
            <label>Price</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>

          {/* Description */}
          <div className="form-section">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
            />
          </div>

          {/* In Stock Toggle */}
          <div className="form-section">
            <label className="toggle-label">
              In Stock
              <input
                type="checkbox"
                name="inStock"
                checked={formData.inStock}
                onChange={handleChange}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          {/* Stock Quantity */}
          {formData.inStock && (
            <div className="form-section">
              <label>Stock Quantity</label>
              <input
                type="number"
                name="stockQuantity"
                value={formData.stockQuantity}
                onChange={handleChange}
                min={0}
              />
            </div>
          )}

          {/* Materials */}
          <div className="form-subsection">
            <h2>Materials</h2>
            {formData.materials.map((mat, index) => (
              <div key={index} className="material-row">
                <input
                  type="text"
                  placeholder="Material Name"
                  value={mat.name}
                  onChange={(e) =>
                    handleMaterialChange(index, "name", e.target.value)
                  }
                />
                <input
                  type="number"
                  placeholder="Cost"
                  value={mat.cost}
                  onChange={(e) =>
                    handleMaterialChange(index, "cost", e.target.value)
                  }
                />
                <button
                  type="button"
                  onClick={() => removeMaterial(index)}
                  className="btn-remove"
                >
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addMaterial} className="btn-add">
              + Add Material
            </button>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate("/clothing-items")}
            >
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              {isEditMode ? "Update Clothing Item" : "Create Clothing Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ClothingItemForm;