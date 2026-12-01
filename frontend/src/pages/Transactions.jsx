import "./Transactions.css";
import { useAuth } from "../context/useAuth";
import { useEffect, useState } from "react";
import {
    getAllTransactions,
    createTransaction,
    filterTransactions
} from "../api/transactionApi";
import { getAllProducts } from "../api/productApi";
import { getAllSellers } from "../api/sellerApi";

const initialForm = {
    productId: "",
    sellerId: "",
    type: "IN",
    quantity: "",
    notes: ""
};

const Transactions = () => {
    const { user } = useAuth();

    const canCreateTransaction = ["ADMIN", "MANAGER", "STAFF"].includes(
        user?.role
    );
    const [transactions, setTransactions] = useState([]);
    const [products, setProducts] = useState([]);
    const [sellers, setSellers] = useState([]);

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [typeFilter, setTypeFilter] = useState("");
    const [productFilter, setProductFilter] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [refresh, setRefresh] = useState(0);

    // Load products and sellers for dropdowns
    useEffect(() => {
        const fetchDropdownData = async () => {
            try {
                const [productResponse, sellerResponse] =
                    await Promise.all([
                        getAllProducts(0, 100),
                        getAllSellers(0, 100)
                    ]);

                setProducts(productResponse.data.content || []);
                setSellers(sellerResponse.data.content || []);

            } catch (err) {
                console.error("Dropdown data error:", err);
            }
        };

        fetchDropdownData();
    }, []);

    // Fetch transactions
    useEffect(() => {
        const fetchTransactions = async () => {
            setLoading(true);
            setError("");

            try {
                const hasFilters =
                    typeFilter ||
                    productFilter ||
                    startDate ||
                    endDate;

                let response;

                if (hasFilters) {
                    const filters = {};

                    if (typeFilter) filters.type = typeFilter;
                    if (productFilter) {
                        filters.productId = Number(productFilter);
                    }

                    if (startDate) {
                        filters.startDate =
                            `${startDate}T00:00:00`;
                    }

                    if (endDate) {
                        filters.endDate =
                            `${endDate}T23:59:59`;
                    }

                    response = await filterTransactions(
                        filters,
                        page,
                        10
                    );
                } else {
                    response = await getAllTransactions(page, 10);
                }

                setTransactions(response.data.content || []);
                setTotalPages(response.data.totalPages || 0);

            } catch (err) {
                console.error("Transactions API error:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load transactions"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, [
        page,
        typeFilter,
        productFilter,
        startDate,
        endDate,
        refresh
    ]);

    // Handle form changes
    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Create transaction
    const handleCreateTransaction = async (e) => {
        e.preventDefault();

        setFormError("");
        setSuccess("");
        setSubmitting(true);

        try {
            const transactionData = {
                productId: Number(form.productId),
                sellerId: form.sellerId
                    ? Number(form.sellerId)
                    : null,
                type: form.type,
                quantity: Number(form.quantity),
                notes: form.notes.trim()
            };

            await createTransaction(transactionData);

            setSuccess("Transaction created successfully!");
            setForm(initialForm);
            setShowForm(false);

            setTypeFilter("");
            setProductFilter("");
            setStartDate("");
            setEndDate("");
            setPage(0);

            setRefresh((previous) => previous + 1);

        } catch (err) {
            console.error("Create transaction error:", err);

            setFormError(
                err.response?.data?.message ||
                "Failed to create transaction"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const clearFilters = () => {
        setTypeFilter("");
        setProductFilter("");
        setStartDate("");
        setEndDate("");
        setPage(0);
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString();
    };

    if (loading && transactions.length === 0) {
        return <p>Loading transactions...</p>;
    }

    if (error && transactions.length === 0) {
        return <p>{error}</p>;
    }

    
return (
        <div className="transactions-page">
            <div className="transactions-header">
                <div>
                    <h1>Inventory Transactions</h1>
                    <p>Track stock movements and manage inventory activity</p>
                </div>

                {canCreateTransaction && (
                    <button
                    className="transactions-primary-btn"
                    onClick={() => {
                        setShowForm(!showForm);
                        setForm(initialForm);
                        setFormError("");
                        setSuccess("");
                    }}
                >
                    {showForm ? "Cancel" : "New Transaction"}
                </button>
                )}
            </div>

            {success && (
                <p className="transactions-success">{success}</p>
            )}

            {error && (
                <p className="transactions-error">{error}</p>
            )}

            {showForm && canCreateTransaction && (
                <div className="transactions-card">
                    <h2>Create Transaction</h2>

                    <form
                        className="transactions-form"
                        onSubmit={handleCreateTransaction}
                    >
                        <div className="transactions-form-group">
                            <label>Transaction Type</label>
                            <select
                                name="type"
                                value={form.type}
                                onChange={handleFormChange}
                                required
                            >
                                <option value="IN">Stock IN</option>
                                <option value="OUT">Stock OUT</option>
                            </select>
                        </div>

                        <div className="transactions-form-group">
                            <label>Product</label>
                            <select
                                name="productId"
                                value={form.productId}
                                onChange={handleFormChange}
                                required
                            >
                                <option value="">Select Product</option>
                                {products.map((product) => (
                                    <option key={product.id} value={product.id}>
                                        {product.name} ({product.sku})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="transactions-form-group">
                            <label>Seller (Optional)</label>
                            <select
                                name="sellerId"
                                value={form.sellerId}
                                onChange={handleFormChange}
                            >
                                <option value="">Select Seller</option>
                                {sellers.map((seller) => (
                                    <option key={seller.id} value={seller.id}>
                                        {seller.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="transactions-form-group">
                            <label>Quantity</label>
                            <input
                                type="number"
                                name="quantity"
                                value={form.quantity}
                                onChange={handleFormChange}
                                min="1"
                                step="1"
                                required
                            />
                        </div>

                        <div className="transactions-form-group">
                            <label>Notes</label>
                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleFormChange}
                                maxLength={500}
                            />
                        </div>

                        <div className="transactions-form-actions">
                            <button
                                type="submit"
                                className="transactions-primary-btn"
                                disabled={submitting}
                            >
                                {submitting ? "Processing..." : "Create Transaction"}
                            </button>

                            <button
                                type="button"
                                className="transactions-secondary-btn"
                                onClick={() => {
                                    setShowForm(false);
                                    setForm(initialForm);
                                    setFormError("");
                                }}
                            >
                                Cancel
                            </button>
                        </div>

                        {formError && (
                            <p className="transactions-error">{formError}</p>
                        )}
                    </form>
                </div>
            )}

            <div className="transactions-card">
                <h2>Transaction History</h2>

                <div className="transactions-filters">
                    <div className="transactions-filter-group">
                        <label>Transaction Type</label>
                        <select
                            value={typeFilter}
                            onChange={(e) => {
                                setTypeFilter(e.target.value);
                                setPage(0);
                            }}
                        >
                            <option value="">All Types</option>
                            <option value="IN">Stock IN</option>
                            <option value="OUT">Stock OUT</option>
                        </select>
                    </div>

                    <div className="transactions-filter-group">
                        <label>Product</label>
                        <select
                            value={productFilter}
                            onChange={(e) => {
                                setProductFilter(e.target.value);
                                setPage(0);
                            }}
                        >
                            <option value="">All Products</option>
                            {products.map((product) => (
                                <option key={product.id} value={product.id}>
                                    {product.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="transactions-filter-group">
                        <label>Start Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => {
                                setStartDate(e.target.value);
                                setPage(0);
                            }}
                        />
                    </div>

                    <div className="transactions-filter-group">
                        <label>End Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => {
                                setEndDate(e.target.value);
                                setPage(0);
                            }}
                        />
                    </div>

                    <button
                        className="transactions-secondary-btn"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                </div>

                <p className="transactions-count">
                    Transactions on this page: {transactions.length}
                </p>

                <div className="transactions-table-wrapper">
                    <table className="transactions-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Type</th>
                                <th>Quantity</th>
                                <th>Seller</th>
                                <th>Performed By</th>
                                <th>Notes</th>
                                <th>Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {transactions.map((transaction) => (
                                <tr key={transaction.id}>
                                    <td>{transaction.id}</td>
                                    <td>{transaction.productName}</td>
                                    <td>{transaction.productSku}</td>
                                    <td>
                                        <span className={`transaction-type ${
                                            transaction.type === "IN"
                                                ? "transaction-in"
                                                : "transaction-out"
                                        }`}>
                                            {transaction.type}
                                        </span>
                                    </td>
                                    <td>{transaction.quantity}</td>
                                    <td>{transaction.sellerName || "-"}</td>
                                    <td>{transaction.performedByEmail}</td>
                                    <td>{transaction.notes || "-"}</td>
                                    <td>{formatDate(transaction.createdAt)}</td>
                                </tr>
                            ))}

                            {transactions.length === 0 && (
                                <tr>
                                    <td colSpan="9">No transactions found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="transactions-pagination">
                    <button
                        disabled={page === 0}
                        onClick={() => setPage(page - 1)}
                    >
                        Previous
                    </button>

                    <span>Page {page + 1} of {totalPages}</span>

                    <button
                        disabled={page + 1 >= totalPages}
                        onClick={() => setPage(page + 1)}
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );

};

export default Transactions;
