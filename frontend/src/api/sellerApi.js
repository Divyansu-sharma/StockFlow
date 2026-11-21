
import api from "./axiosConfig";

// Get all sellers with pagination
export const getAllSellers = async (page = 0, size = 10) => {
    const response = await api.get("/sellers", {
        params: { page, size }
    });
    return response.data;
};

// Get seller by ID
export const getSellerById = async (id) => {
    const response = await api.get(`/sellers/${id}`);
    return response.data;
};

// Create seller
export const createSeller = async (sellerData) => {
    const response = await api.post("/sellers", sellerData);
    return response.data;
};

// Update seller
export const updateSeller = async (id, sellerData) => {
    const response = await api.put(`/sellers/${id}`, sellerData);
    return response.data;
};

// Delete seller
export const deleteSeller = async (id) => {
    const response = await api.delete(`/sellers/${id}`);
    return response.data;
};
