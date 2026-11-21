
import api from "./axiosConfig";

// Get all transactions
export const getAllTransactions = async (page = 0, size = 10) => {
    const response = await api.get("/inventory/transactions", {
        params: { page, size }
    });
    return response.data;
};

// Create transaction
export const createTransaction = async (transactionData) => {
    const response = await api.post(
        "/inventory/transactions",
        transactionData
    );
    return response.data;
};

// Get transactions by product
export const getTransactionsByProduct = async (
    productId,
    page = 0,
    size = 10
) => {
    const response = await api.get(
        `/inventory/transactions/product/${productId}`,
        { params: { page, size } }
    );
    return response.data;
};

// Filter transactions
export const filterTransactions = async (
    filters,
    page = 0,
    size = 10
) => {
    const response = await api.get(
        "/inventory/transactions/filter",
        {
            params: {
                ...filters,
                page,
                size
            }
        }
    );
    return response.data;
};
