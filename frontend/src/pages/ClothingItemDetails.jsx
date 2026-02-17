import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getClothingItemById } from "../services/clothingItemService";
import "./ClothingItemDetails.css";

function ClothingItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await getClothingItemById(id);
        setItem(response.data);
      } catch (err) {
        console.error("Error fetching item:", err);
        setErrorMessage("Failed to load item details.");
      }
    };

    fetchItem();
  }, [id]);

  if (!item) {
    return <div className="details-loading">Loading item...</div>;
  }

  const totalMaterialCost =
    item.materials?.reduce((sum, mat) => sum + (mat.cost ?? 0), 0) ?? 0;
  const profit = (item.price ?? 0) - totalMaterialCost;
  const margin = item.price ? ((profit / item.price) * 100).toFixed(2) : "0.00";

  return (
    <div className="details-wrapper">
      <h1 className="details-title">Clothing Item Details</h1>

      {errorMessage && (
        <div className="details-banner error">{errorMessage}</div>
      )}

      <div className="details-card">
        <p>
          <strong>Name:</strong> {item.name}
        </p>
        <p>
          <strong>Category:</strong> {item.category}
        </p>
        <p>
          <strong>Description:</strong> {item.description || "—"}
        </p>
        <p>
          <strong>Price:</strong> ${Number(item.price ?? 0).toFixed(2)}
        </p>
        <p>
          <strong>Stock:</strong> {item.inStock ? "Available" : "Out of Stock"}
        </p>
        <p>
          <strong>Sizes:</strong> {item.sizes?.join(", ") || "—"}
        </p>
        <p>
          <strong>Colors:</strong> {item.colors?.join(", ") || "—"}
        </p>

        <p>
          <strong>Created:</strong> {new Date(item.createdAt).toLocaleString()}
        </p>
        <p>
          <strong>Updated:</strong> {new Date(item.updatedAt).toLocaleString()}
        </p>
      </div>

      <div className="details-subsection">
        <h2>Materials</h2>
        {item.materials?.length > 0 ? (
          <table className="details-table">
            <thead>
              <tr>
                <th>Material</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              {item.materials.map((mat, index) => (
                <tr key={index}>
                  <td>{mat.name}</td>
                  <td>${Number(mat.cost ?? 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No materials listed.</p>
        )}
      </div>

      <div className="details-summary">
        <p>
          <strong>Total Material Cost:</strong> ${totalMaterialCost.toFixed(2)}
        </p>
        <p>
          <strong>Profit:</strong> ${profit.toFixed(2)}
        </p>
        <p>
          <strong>Margin:</strong> {margin}%
        </p>
      </div>

      <div className="details-actions">
        <button
          className="btn-edit"
          onClick={() => navigate(`/clothing-items/edit/${id}`)}
        >
          Edit
        </button>
        <button
          className="btn-back"
          onClick={() => navigate("/clothing-items")}
        >
          Back
        </button>
      </div>
    </div>
  );
}

export default ClothingItemDetails;
