
import api from "./axiosConfig";

// Get all products with pagination
export const getAllProducts = async (page = 0, size = 10) => {
    const response = await api.get("/products", {
        params: { page, size }
    });
    return response.data;
};

// Get product by ID
export const getProductById = async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
};

// Create product
export const createProduct = async (productData) => {
    const response = await api.post("/products", productData);
    return response.data;
};

// Update product
export const updateProduct = async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
};

// Delete product
export const deleteProduct = async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
};

// Search products
export const searchProducts = async (
    keyword,
    page = 0,
    size = 10
) => {
    const response = await api.get("/products/search", {
        params: { keyword, page, size }
    });
    return response.data;
};

// Get low-stock products
export const getLowStockProducts = async (
    page = 0,
    size = 10
) => {
    const response = await api.get("/products/low-stock", {
        params: { page, size }
    });
    return response.data;
};
