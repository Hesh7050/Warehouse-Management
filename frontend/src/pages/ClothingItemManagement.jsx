import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAllClothingItems,
  deleteClothingItem,
  importInitialClothingItems,
} from "../services/clothingItemService";
import "./ClothingItemManagement.css";
import OrderSidebar from "../components/OrderSidebar"; // 👈 new sidebar

function ClothingItemManagement() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [migrationStatus, setMigrationStatus] = useState(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await getAllClothingItems();
      setItems(response.data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching clothing items:", err);
      setError("Failed to load clothing items.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteClothingItem(id);
      fetchItems();
    } catch (err) {
      console.error("Error deleting item:", err);
      setError("Failed to delete item.");
    }
  };

  const handleMigrate = async () => {
    try {
      const sampleData = [
        {
          name: "Classic Tee",
          category: "Tops",
          size: "M",
          color: "Black",
          quantity: 25,
          price: 19.99,
          description: "A timeless black tee for everyday wear.",
          materials: [{ name: "Cotton", percentage: 100 }],
        },
        {
          name: "Denim Jacket",
          category: "Outerwear",
          size: "L",
          color: "Blue",
          quantity: 10,
          price: 59.99,
          description: "Stylish blue denim jacket with button closure.",
          materials: [
            { name: "Denim", percentage: 90 },
            { name: "Polyester", percentage: 10 },
          ],
        },
      ];

      const response = await importInitialClothingItems(sampleData);
      setMigrationStatus({ success: true, message: response.message });
      fetchItems();
    } catch (err) {
      console.error("Migration error:", err);
      setMigrationStatus({ success: false, message: "Migration failed." });
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter
      ? item.category === categoryFilter
      : true;
    return matchesSearch && matchesCategory;
  });

  const uniqueCategories = [...new Set(items.map((item) => item.category))];

  return (
     <div className="order-layout">
          {/* Sidebar */}
          <OrderSidebar />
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
        <div className="clothing-header">
          <h1 className="clothing-title">Clothing Inventory</h1>
          <Link to="/clothing-items/create" className="btn-create">
            + Add Item
          </Link>
        </div>

        {migrationStatus && (
          <div
            className={`clothing-banner ${
              migrationStatus.success ? "banner-success" : "banner-error"
            }`}
          >
            {migrationStatus.message}
          </div>
        )}

        {error && <div className="clothing-error">{error}</div>}

        {items.length === 0 ? (
          <div className="clothing-empty">
            <p>No clothing items found.</p>
            <button onClick={handleMigrate} className="btn-create-small">
              Import Sample Items
            </button>
          </div>
        ) : (
          <>
            <div className="clothing-filters">
              <div className="clothing-search">
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="clothing-category">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {uniqueCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="clothing-table-wrapper">
              <table className="clothing-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Size</th>
                    <th>Color</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Materials</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => (
                    <tr key={item._id}>
                      <td>{item.name}</td>
                      <td>{item.category}</td>
                      <td>{item.size}</td>
                      <td>{item.color}</td>
                      <td>
                        {item.quantity > 0 ? (
                          <span className="stock-indicator stock-green">
                            {item.quantity}
                          </span>
                        ) : (
                          <span className="stock-indicator stock-red">
                            Out of stock
                          </span>
                        )}
                      </td>
                      <td>${item.price.toFixed(2)}</td>
                      <td>{item.materials?.length || 0}</td>
                      <td>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <Link
                            to={`/clothing-items/${item._id}`}
                            className="btn-view"
                          >
                            View
                          </Link>
                          <Link
                            to={`/clothing-items/edit/${item._id}`}
                            className="btn-edit"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="btn-delete"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ClothingItemManagement;