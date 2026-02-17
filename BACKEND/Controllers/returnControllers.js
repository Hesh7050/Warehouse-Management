const Return = require("../Model/returnsModel");
const Supplier = require("../Model/suppliermodel");
const Inventory = require("../Model/inventoryModel");
const Order = require("../Model/orderModel");

// GET ALL RETURNS
const getAllReturns = async (req, res) => {
  try {
    const { returnType, status } = req.query;
    let filter = {};
    
    if (returnType) filter.returnType = returnType;
    if (status) filter.status = status;
    
    const returnsList = await Return.find(filter)
      .populate('supplierId', 'Name successRate')
      .sort({ date: -1 });
      
    if (!returnsList || returnsList.length === 0) {
      return res.status(404).json({ message: "No returns found" });
    }
    return res.status(200).json({ returns: returnsList });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

// ADD RETURNS - Enhanced with business logic
const addReturns = async (req, res) => {
  try {
    const {
      returnType,
      orderId,
      productId,
      itemSku,
      reason,
      damageLevel,
      estimatedLoss,
      supplierId,
      supplierName,
      inventoryAction,
      quantityAffected,
      reportedBy,
      description,
      location,
      batchNumber,
      images
    } = req.body;

    // Validate required fields based on return type
    if (returnType === "Inbound" && !supplierId) {
      return res.status(400).json({ message: "Supplier ID is required for Inbound returns" });
    }
    
    if (returnType === "Outbound" && !orderId) {
      return res.status(400).json({ message: "Order ID is required for Outbound returns" });
    }

    // Create the return record
    const returnData = {
      returnType,
      orderId,
      productId,
      itemSku,
      reason,
      damageLevel,
      estimatedLoss: estimatedLoss || 0,
      supplierId,
      supplierName,
      inventoryAction,
      quantityAffected,
      reportedBy,
      description,
      location,
      batchNumber,
      images: images || []
    };

    const newReturn = new Return(returnData);
    await newReturn.save();

    // Handle business logic based on return type
    await handleReturnBusinessLogic(newReturn);

    // Populate supplier info for response
    await newReturn.populate('supplierId', 'Name successRate');

    return res.status(201).json({ 
      message: "Return created successfully",
      return: newReturn 
    });
  } catch (err) {
    console.error("Error adding return:", err);
    return res.status(500).json({ 
      message: "Unable to add return", 
      error: err.message 
    });
  }
};

// GET BY ID
const getById = async (req, res) => {
  try {
    const returns = await Return.findById(req.params.id)
      .populate('supplierId', 'Name successRate Email ContactNumber');
    if (!returns) {
      return res.status(404).json({ message: "No returns available" });
    }
    return res.status(200).json({ returns });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

// UPDATE RETURNS
const updateReturns = async (req, res) => {
  const { orderId, productId, reason, status, date } = req.body;
  try {
    const returns = await Return.findByIdAndUpdate(
      req.params.id,
      { orderId, productId, reason, status, date },
      { new: true } // ✅ return updated doc
    );
    if (!returns) {
      return res.status(404).json({ message: "Unable to update returns" });
    }
    return res.status(200).json({ returns });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

// DELETE RETURNS
const deleteReturns = async (req, res) => {
  try {
    const returns = await Return.findByIdAndDelete(req.params.id);
    if (!returns) {
      return res.status(404).json({ message: "Unable to delete" });
    }
    return res.status(200).json({ message: "Deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

// Business logic handler for different return types
const handleReturnBusinessLogic = async (returnRecord) => {
  try {
    switch (returnRecord.returnType) {
      case "Inbound":
        await handleInboundReturn(returnRecord);
        break;
      case "In Storage":
        await handleInStorageReturn(returnRecord);
        break;
      case "Outbound":
        await handleOutboundReturn(returnRecord);
        break;
    }
  } catch (error) {
    console.error("Error in return business logic:", error);
    throw error;
  }
};

// Handle Inbound returns (damaged raw materials from suppliers)
const handleInboundReturn = async (returnRecord) => {
  // Update supplier success rate based on damage level
  if (returnRecord.supplierId) {
    const supplier = await Supplier.findById(returnRecord.supplierId);
    if (supplier) {
      // Calculate rating decrease based on damage level
      let ratingDecrease = 0;
      switch (returnRecord.damageLevel) {
        case 'Minor':
          ratingDecrease = 2; // 2% decrease for minor damage
          break;
        case 'Major':
          ratingDecrease = 5; // 5% decrease for major damage
          break;
        case 'Total Loss':
          ratingDecrease = 10; // 10% decrease for total loss
          break;
        default:
          ratingDecrease = 2;
      }

      // Update supplier statistics
      supplier.defectiveDeliveries += 1;
      supplier.totalDeliveries = Math.max(supplier.totalDeliveries, supplier.defectiveDeliveries);
      
      // Apply rating decrease
      const currentRating = supplier.successRate || 100;
      supplier.successRate = Math.max(0, currentRating - ratingDecrease);
      supplier.lastRatingUpdate = new Date();
      
      // Log the rating change
      console.log(`Supplier ${supplier.Name} rating decreased by ${ratingDecrease}% due to ${returnRecord.damageLevel} damage. New rating: ${supplier.successRate}%`);
      
      await supplier.save();
    }
  }

  // Update inventory based on action
  if (returnRecord.itemSku && returnRecord.inventoryAction) {
    await updateInventoryForReturn(returnRecord);
  }
};

// Handle In Storage returns (damaged during storage)
const handleInStorageReturn = async (returnRecord) => {
  // Update inventory
  if (returnRecord.itemSku && returnRecord.inventoryAction) {
    await updateInventoryForReturn(returnRecord);
  }
};

// Handle Outbound returns (customer returns)
const handleOutboundReturn = async (returnRecord) => {
  // Update order status
  if (returnRecord.orderId) {
    const order = await Order.findOne({ order_id: returnRecord.orderId });
    if (order) {
      // You might want to add a "RETURNED" status to your order model
      // For now, we'll keep it as is or set to "PENDING" for review
      order.order_Status = "PENDING";
      await order.save();
    }
  }

  // Update inventory if item is being restocked
  if (returnRecord.inventoryAction === "Adjust" && returnRecord.itemSku) {
    await updateInventoryForReturn(returnRecord);
  }
};

// Helper function to update inventory
const updateInventoryForReturn = async (returnRecord) => {
  const inventoryItem = await Inventory.findOne({ sku: returnRecord.itemSku });
  if (inventoryItem) {
    switch (returnRecord.inventoryAction) {
      case "Remove":
        await inventoryItem.adjustStock(-returnRecord.quantityAffected);
        break;
      case "Adjust":
        // For returns that can be restocked
        await inventoryItem.adjustStock(returnRecord.quantityAffected);
        break;
      case "Dispose":
        await inventoryItem.adjustStock(-returnRecord.quantityAffected);
        break;
      // "Return to Supplier" doesn't change inventory immediately
    }
  }
};

// GET FINANCIAL LOSS REPORT
const getFinancialLossReport = async (req, res) => {
  try {
    const { startDate, endDate, returnType } = req.query;
    let filter = {};
    
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (returnType) {
      filter.returnType = returnType;
    }

    const returns = await Return.find(filter)
      .populate('supplierId', 'Name')
      .sort({ date: -1 });

    // Calculate totals
    const totalEstimatedLoss = returns.reduce((sum, ret) => sum + (ret.estimatedLoss || 0), 0);
    const totalActualLoss = returns.reduce((sum, ret) => sum + (ret.actualLoss || 0), 0);
    
    // Group by return type
    const lossByType = returns.reduce((acc, ret) => {
      if (!acc[ret.returnType]) {
        acc[ret.returnType] = { count: 0, estimatedLoss: 0, actualLoss: 0 };
      }
      acc[ret.returnType].count += 1;
      acc[ret.returnType].estimatedLoss += ret.estimatedLoss || 0;
      acc[ret.returnType].actualLoss += ret.actualLoss || 0;
      return acc;
    }, {});

    // Group by supplier (for Inbound returns)
    const lossBySupplier = returns
      .filter(ret => ret.returnType === "Inbound" && ret.supplierId)
      .reduce((acc, ret) => {
        const supplierName = ret.supplierName || ret.supplierId.Name;
        if (!acc[supplierName]) {
          acc[supplierName] = { count: 0, estimatedLoss: 0, actualLoss: 0 };
        }
        acc[supplierName].count += 1;
        acc[supplierName].estimatedLoss += ret.estimatedLoss || 0;
        acc[supplierName].actualLoss += ret.actualLoss || 0;
        return acc;
      }, {});

    return res.status(200).json({
      summary: {
        totalReturns: returns.length,
        totalEstimatedLoss,
        totalActualLoss
      },
      lossByType,
      lossBySupplier,
      returns
    });
  } catch (err) {
    console.error("Error generating financial report:", err);
    return res.status(500).json({ message: "Error generating report" });
  }
};

// GET SUPPLIER PERFORMANCE REPORT
const getSupplierPerformanceReport = async (req, res) => {
  try {
    const suppliers = await Supplier.find()
      .select('Name successRate totalDeliveries defectiveDeliveries lastRatingUpdate')
      .sort({ successRate: -1 });

    return res.status(200).json({ suppliers });
  } catch (err) {
    console.error("Error getting supplier performance:", err);
    return res.status(500).json({ message: "Error getting supplier performance" });
  }
};

exports.getAllReturns = getAllReturns;
exports.addReturns = addReturns;
exports.getById = getById;
exports.updateReturns = updateReturns;
exports.deleteReturns = deleteReturns;
exports.getFinancialLossReport = getFinancialLossReport;
exports.getSupplierPerformanceReport = getSupplierPerformanceReport;
