const mongoose = require("mongoose");

const returnSchema = new mongoose.Schema({
  // Basic return information
  orderId: { type: String }, // Optional for some return types
  productId: { type: String }, // For finished goods
  itemSku: { type: String }, // For raw materials/inventory items
  
  // Return type classification
  returnType: {
    type: String,
    enum: ["Inbound", "In Storage", "Outbound"],
    required: true
  },
  
  // Damage and reason details
  reason: { type: String, required: true },
  damageLevel: {
    type: String,
    enum: ["Minor", "Major", "Total Loss"],
    required: true
  },
  
  // Financial tracking
  estimatedLoss: { type: Number, default: 0 }, // Financial loss amount
  actualLoss: { type: Number, default: 0 }, // Confirmed loss after assessment
  
  // Supplier information (for Inbound returns)
  supplierId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "suppliermodel",
    required: function() { return this.returnType === "Inbound"; }
  },
  supplierName: { type: String }, // For quick reference
  
  // Inventory impact
  inventoryAction: {
    type: String,
    enum: ["Remove", "Adjust", "Return to Supplier", "Dispose"],
    required: true
  },
  quantityAffected: { type: Number, required: true },
  
  // Status and workflow
  status: { 
    type: String, 
    enum: ["Pending", "Under Review", "Approved", "Rejected", "Processed", "Completed"],
    default: "Pending" 
  },
  
  // Personnel information
  reportedBy: { type: String, required: true }, // Who reported the return
  reviewedBy: { type: String }, // Who reviewed/approved
  processedBy: { type: String }, // Who processed the return
  
  // Documentation
  description: { type: String }, // Detailed description
  images: [{ type: String }], // Array of image URLs for proof
  
  // Dates
  date: { type: Date, default: Date.now },
  reviewDate: { type: Date },
  processedDate: { type: Date },
  
  // Additional metadata
  location: { type: String }, // Where the damage occurred
  batchNumber: { type: String }, // For tracking specific batches
  
}, { timestamps: true });

// Index for better query performance
returnSchema.index({ returnType: 1, status: 1 });
returnSchema.index({ supplierId: 1 });
returnSchema.index({ date: -1 });

module.exports = mongoose.model("Return", returnSchema);
