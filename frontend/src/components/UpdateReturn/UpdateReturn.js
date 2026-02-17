import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useParams, useNavigate } from 'react-router-dom';
import ReturnsNav from '../ReturnsNav/ReturnsNav';


function UpdateReturn() {
    const [inputs, setInputs] = useState({
        orderId: "",
        productId: "",
        reason: "",
        status: "Pending",
        date: ""
    });
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [validationErrors, setValidationErrors] = useState({});
    const history = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        const fetchHandler = async () => {
            try {
                const response = await axios.get(`/returns/${id}`);
                const returnData = response.data.returns;
                setInputs({
                    orderId: returnData.orderId || "",
                    productId: returnData.productId || "",
                    reason: returnData.reason || "",
                    status: returnData.status || "Pending",
                    date: returnData.date ? new Date(returnData.date).toISOString().split('T')[0] : ""
                });
            } catch (err) {
                console.error("Error fetching return:", err);
                setError("Failed to load return data");
            } finally {
                setLoading(false);
            }
        };
        
        if (id) {
            fetchHandler();
        }
    }, [id]);

    const validateField = (name, value) => {
        let error = "";
        
        if (name === "orderId") {
            if (value && !/^ORD-\d{3,}$/.test(value)) {
                error = "Order ID must be in format ORD-123 (e.g., ORD-123, ORD-1234)";
            }
        }
        
        if (name === "productId") {
            if (value && !/^pro\d{3,}$/.test(value)) {
                error = "Product ID must be in format pro123 (e.g., pro123, pro1234)";
            }
        }
        
        return error;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        setInputs((prevState) => ({
            ...prevState,
            [name]: value
        }));
        
        // Validate the field
        const fieldError = validateField(name, value);
        setValidationErrors(prev => ({
            ...prev,
            [name]: fieldError
        }));
        
        // Clear general error when user starts typing
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validate all fields before submission
        const newValidationErrors = {};
        const orderIdError = validateField("orderId", inputs.orderId);
        const productIdError = validateField("productId", inputs.productId);
        
        if (orderIdError) newValidationErrors.orderId = orderIdError;
        if (productIdError) newValidationErrors.productId = productIdError;
        
        setValidationErrors(newValidationErrors);
        
        // Check if there are any validation errors
        if (Object.keys(newValidationErrors).length > 0) {
            setError("Please fix the validation errors before submitting.");
            return;
        }
        
        setIsSubmitting(true);
        setError("");

        try {
            console.log("Updating with:", inputs);
            await sendRequest();
            history("/Return"); // Navigate to home page after successful update
        } catch (err) {
            console.error("Error updating return:", err);
            setError("Failed to update return. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const sendRequest = async () => {
        const response = await axios.put(`/returns/${id}`, {
            orderId: String(inputs.orderId),
            productId: String(inputs.productId),
            reason: String(inputs.reason),
            status: String(inputs.status),
            date: new Date(inputs.date),
        });
        return response.data;
    };

    const handleReset = () => {
        setInputs({
            orderId: "",
            productId: "",
            reason: "",
            status: "Pending",
            date: ""
        });
        setError("");
    };

    if (loading) {
        return (
            <div>
              
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <h2>Loading...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className='dddash'>
            <ReturnsNav/>
            <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
                <h1>Update Return</h1>
                
                {error && (
                    <div style={{ 
                        color: 'red', 
                        backgroundColor: '#ffe6e6', 
                        padding: '10px', 
                        borderRadius: '5px', 
                        marginBottom: '20px' 
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
                    <div style={{ marginBottom: '15px' }}>
                        <label htmlFor="orderId" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                            Order ID *
                        </label>
                        <input
                            type="text"
                            id="orderId"
                            name="orderId"
                            onChange={handleChange}
                            value={inputs.orderId}
                            required
                            style={{ 
                                width: '100%', 
                                padding: '8px', 
                                border: validationErrors.orderId ? '2px solid #dc3545' : '1px solid #ddd', 
                                borderRadius: '4px' 
                            }}
                            placeholder="Enter Order ID (e.g., ORD-123)"
                        />
                        {validationErrors.orderId && (
                            <div style={{ color: '#dc3545', fontSize: '12px', marginTop: '5px' }}>
                                {validationErrors.orderId}
                            </div>
                        )}
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label htmlFor="productId" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                            Product ID *
                        </label>
                        <input
                            type="text"
                            id="productId"
                            name="productId"
                            onChange={handleChange}
                            value={inputs.productId}
                            required
                            style={{ 
                                width: '100%', 
                                padding: '8px', 
                                border: validationErrors.productId ? '2px solid #dc3545' : '1px solid #ddd', 
                                borderRadius: '4px' 
                            }}
                            placeholder="Enter Product ID (e.g., pro123)"
                        />
                        {validationErrors.productId && (
                            <div style={{ color: '#dc3545', fontSize: '12px', marginTop: '5px' }}>
                                {validationErrors.productId}
                            </div>
                        )}
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label htmlFor="reason" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                            Reason for Return *
                        </label>
                        <textarea
                            id="reason"
                            name="reason"
                            onChange={handleChange}
                            value={inputs.reason}
                            required
                            rows="3"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', resize: 'vertical' }}
                            placeholder="Enter reason for return"
                        />
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label htmlFor="status" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                            Status *
                        </label>
                        <select
                            id="status"
                            name="status"
                            onChange={handleChange}
                            value={inputs.status}
                            required
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                        >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Processing">Processing</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label htmlFor="date" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                            Return Date *
                        </label>
                        <input
                            type="date"
                            id="date"
                            name="date"
                            onChange={handleChange}
                            value={inputs.date}
                            required
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                            type="submit" 
                            disabled={isSubmitting}
                            style={{ 
                                backgroundColor: isSubmitting ? '#ccc' : '#28a745', 
                                color: 'white', 
                                padding: '10px 20px', 
                                border: 'none', 
                                borderRadius: '4px', 
                                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                flex: 1
                            }}
                        >
                            {isSubmitting ? 'Updating...' : 'Update Return'}
                        </button>
                        <button 
                            type="button" 
                            onClick={handleReset}
                            style={{ 
                                backgroundColor: '#ffc107', 
                                color: 'black', 
                                padding: '10px 20px', 
                                border: 'none', 
                                borderRadius: '4px', 
                                cursor: 'pointer',
                                flex: 1
                            }}
                        >
                            Reset
                        </button>
                        <button 
                            type="button" 
                            onClick={() => history("/")}
                            style={{ 
                                backgroundColor: '#6c757d', 
                                color: 'white', 
                                padding: '10px 20px', 
                                border: 'none', 
                                borderRadius: '4px', 
                                cursor: 'pointer',
                                flex: 1
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default UpdateReturn
