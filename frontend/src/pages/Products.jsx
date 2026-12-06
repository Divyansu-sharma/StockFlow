import "./Products.css";
import { useAuth } from "../context/useAuth";
import { useEffect, useState } from "react";
import { getAllCategories } from "../api/categoryApi";
import {
    getAllProducts,
    searchProducts,
    getLowStockProducts,
    createProduct,
    updateProduct,
    deleteProduct,
} from "../api/productApi";

const initialForm = {
    name: "",
    sku: "",
    description: "",
    price: "",
    quantity: "",
    reorderLevel: 10,
    categoryId: ""
};

const Products = () => {
    const { user } = useAuth();

    const isAdmin = user?.role === "ADMIN";
    const canManage = isAdmin || user?.role === "MANAGER";
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [categoryError, setCategoryError] = useState("");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [keyword, setKeyword] = useState("");
    const [searchMode, setSearchMode] = useState(false);
    const [lowStockMode, setLowStockMode] = useState(false);

    const [showAddForm, setShowAddForm] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const [editingProductId, setEditingProductId] = useState(null);
    const [productToDelete, setProductToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    

   // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await getAllCategories();

                const categoryData = Array.isArray(response.data)
                    ? response.data
                    : response.data.content || [];

                setCategories(categoryData);
                setCategoryError("");
            } catch (err) {
                console.error("Categories API error:", err);
                setCategoryError("Failed to load categories");
            }
        };

        fetchCategories();
    }, []);


    // Fetch products
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setError("");

            try {
                const response = lowStockMode
                    ? await getLowStockProducts(page, 10)
                    : searchMode && keyword.trim()
                        ? await searchProducts(keyword.trim(), page, 10)
                        : await getAllProducts(page, 10);

                setProducts(response.data.content || []);
                setTotalPages(response.data.totalPages || 0);

            } catch (err) {
                console.error("Products API error:", err);
                setError(
                    err.response?.data?.message ||
                    "Failed to load products"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [page, keyword, searchMode, lowStockMode, refresh]);


    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleEditProduct = (product) => {
        setEditingProductId(product.id);

        setForm({
            name: product.name || "",
            sku: product.sku || "",
            description: product.description || "",
            price: product.price ?? "",
            quantity: product.quantity ?? "",
            reorderLevel: product.reorderLevel ?? 10,
            categoryId: product.categoryId ?? ""
        });

        setShowAddForm(true);
        setFormError("");
        setSuccess("");
    };

    const handleDeleteProduct = async () => {
        if (!productToDelete) return;

        setDeleting(true);
        setError("");

        try {
            await deleteProduct(productToDelete.id);

            setSuccess("Product deleted successfully!");
            setProductToDelete(null);
            setRefresh((previous) => previous + 1);

        } catch (err) {
            console.error("Delete product error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to delete product"
            );
        } finally {
            setDeleting(false);
        }
    };
    const handleCreateProduct = async (e) => {
        e.preventDefault();

        setFormError("");
        setSuccess("");
        setSubmitting(true);

        try {
            const productData = {
                name: form.name.trim(),
                sku: form.sku.trim(),
                description: form.description.trim(),
                price: Number(form.price),
                quantity: Number(form.quantity),
                reorderLevel: Number(form.reorderLevel),
                categoryId: form.categoryId
                    ? Number(form.categoryId)
                    : null
            };

            if (editingProductId) {
                await updateProduct(editingProductId, productData);
                setSuccess("Product updated successfully!");
            } else {
                await createProduct(productData);
                setSuccess("Product created successfully!");
            }

            setForm(initialForm);
            setEditingProductId(null);
            setShowAddForm(false);

            setKeyword("");
            setSearchMode(false);
            setLowStockMode(false);
            setPage(0);

            setRefresh((previous) => previous + 1);

        } catch (err) {
            console.error("Save product error:", err);

            setFormError(
                err.response?.data?.message ||
                "Failed to save product"
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading && products.length === 0) {
    return (
        <div className="products-page">
            <div className="products-loading">
                <div className="products-spinner"></div>
                <p>Loading products...</p>
            </div>
        </div>
        );
    }

    if (error && products.length === 0) {
        return (
            <div className="products-page">
                <div className="products-error-container">
                    <p>{error}</p>

                    <button
                        className="products-primary-btn"
                        onClick={() => setRefresh((previous) => previous + 1)}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="products-page">
            <div className="products-header">
                <div>
                    <h1>Products</h1>
                    <p>Manage your inventory and product details</p>
                </div>

                <button
                    className="products-primary-btn"
                    onClick={() => {
                        if (showAddForm) {
                            setShowAddForm(false);
                            setEditingProductId(null);
                            setForm(initialForm);
                        } else {
                            setEditingProductId(null);
                            setForm(initialForm);
                            setShowAddForm(true);
                        }

                        setFormError("");
                        setSuccess("");
                    }}
                >
                    {showAddForm ? "Cancel" : "Add Product"}
                </button>
            </div>

            {success && <p className="products-success">{success}</p>}
            {error && <p className="products-error">{error}</p>}

            {showAddForm && (
                <div className="products-card">
                    <h2>{editingProductId ? "Edit Product" : "Create Product"}</h2>

                    <form className="product-form" onSubmit={handleCreateProduct}>
                        <div className="product-form-group">
                            <label>Product Name</label>
                            <input name="name" value={form.name} onChange={handleFormChange} required maxLength={150} />
                        </div>

                        <div className="product-form-group">
                            <label>SKU</label>
                            <input name="sku" value={form.sku} onChange={handleFormChange} required maxLength={50} />
                        </div>

                        <div className="product-form-group">
                            <label>Description</label>
                            <textarea name="description" value={form.description} onChange={handleFormChange} maxLength={500} />
                        </div>

                        <div className="product-form-group">
                            <label>Price</label>
                            <input type="number" name="price" value={form.price} onChange={handleFormChange} min="0.01" step="0.01" required />
                        </div>

                        <div className="product-form-group">
                            <label>Quantity</label>
                            <input type="number" name="quantity" value={form.quantity} onChange={handleFormChange} min="0" step="1" required />
                        </div>

                        <div className="product-form-group">
                            <label>Reorder Level</label>
                            <input type="number" name="reorderLevel" value={form.reorderLevel} onChange={handleFormChange} min="0" step="1" required />
                        </div>

                        <div className="product-form-group">
                            <label>Category ID (Optional)</label>
                            <select
                                    name="categoryId"
                                    value={form.categoryId}
                                    onChange={handleFormChange}>
                                    <option value="">Select Category</option>

                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                {categoryError && (
                                    <small className="products-error">
                                        {categoryError}
                                    </small>
                                )}
                        </div>

                        <div className="product-form-actions">
                            <button type="submit" className="products-primary-btn" disabled={submitting}>
                                {submitting ? "Saving..." : editingProductId ? "Update Product" : "Create Product"}
                            </button>

                            <button
                                type="button"
                                className="clear-btn"
                                onClick={() => {
                                    setShowAddForm(false);
                                    setEditingProductId(null);
                                    setForm(initialForm);
                                    setFormError("");
                                }}
                            >
                                Cancel
                            </button>
                        </div>

                        {formError && <p className="products-error">{formError}</p>}
                    </form>
                </div>
            )}

            <div className="products-toolbar">
                <input
                    type="text"
                    placeholder="Search products..."
                    value={keyword}
                    onChange={(e) => {
                        setKeyword(e.target.value);
                        setPage(0);
                    }}
                />

                <button className="search-btn" onClick={() => {
                    setPage(0);
                    setSearchMode(true);
                    setLowStockMode(false);
                }}>
                    Search
                </button>

                <button className="clear-btn" onClick={() => {
                    setKeyword("");
                    setSearchMode(false);
                    setLowStockMode(false);
                    setPage(0);
                }}>
                    Clear
                </button>

                <button className="low-stock-btn" onClick={() => {
                    setLowStockMode(true);
                    setSearchMode(false);
                    setKeyword("");
                    setPage(0);
                }}>
                    Low Stock
                </button>
            </div>

            <div className="products-card">
                <h2>Product List</h2>

                <p className="products-count">
                    Products on this page: {products.length}
                </p>

                <div className="products-table-wrapper">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>SKU</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Reorder Level</th>
                                <th>Category</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id}>
                                    <td>{product.id}</td>
                                    <td>{product.name}</td>
                                    <td>{product.sku}</td>
                                    <td>{product.price}</td>
                                    <td>
                                        <span className={`product-stock ${
                                            product.quantity <= product.reorderLevel
                                                ? "stock-low"
                                                : "stock-normal"
                                        }`}>
                                            {product.quantity}
                                        </span>
                                    </td>
                                    <td>{product.reorderLevel}</td>
                                    <td>{product.categoryName || "-"}</td>
                                    <td>
                                        {canManage && (
                                            <button
                                                className="product-action-btn edit-btn"
                                                onClick={() => handleEditProduct(product)}
                                            >
                                                Edit
                                            </button>
                                        )}

                                        {isAdmin && (
                                            <button
                                                className="product-action-btn delete-btn"
                                                onClick={() => setProductToDelete(product)}
                                            >
                                                Delete
                                            </button>
                                        )}

                                        {!canManage && !isAdmin && (
                                            <span>-</span>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {products.length === 0 && (
                                <tr>
                                    <td colSpan="8">No products found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="pagination">
                    <button disabled={page === 0} onClick={() => setPage(page - 1)}>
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
            {productToDelete && (
            <div className="delete-modal-overlay">
                <div className="delete-modal">
                    <div className="delete-modal-icon">!</div>

                    <h2>Delete Product?</h2>

                    <p>
                        Are you sure you want to delete
                        <strong> {productToDelete.name}</strong>?
                        This action cannot be undone.
                    </p>

                    <div className="delete-modal-actions">
                        <button
                            className="delete-cancel-btn"
                            onClick={() => setProductToDelete(null)}
                            disabled={deleting}
                        >
                            Cancel
                        </button>

                        <button
                            className="delete-confirm-btn"
                            onClick={handleDeleteProduct}
                            disabled={deleting}
                        >
                            {deleting ? "Deleting..." : "Delete"}
                        </button>
                    </div>
                </div>
            </div>
        )}
        </div>
    );
};

export default Products;
