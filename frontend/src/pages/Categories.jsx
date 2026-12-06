import "./Categories.css";
import { useAuth } from "../context/useAuth";
import { useEffect, useState } from "react";
import { getAllCategories, createCategory, updateCategory, deleteCategory } from "../api/categoryApi";


const Categories = () => {
    const { user } = useAuth();

    const isAdmin = user?.role === "ADMIN";
    const canManage = isAdmin || user?.role === "MANAGER";
    const [categories, setCategories] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [categoryName, setCategoryName] = useState("");
    const [categoryDescription, setCategoryDescription] = useState("");
    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);    

    useEffect(() => {
        const fetchCategories = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await getAllCategories(page, 10);

                setCategories(response.data.content || []);
                setTotalPages(response.data.totalPages || 0);

            } catch (err) {
                console.error("Categories API error:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load categories"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, [page, refresh]);

    const handleEditCategory = (category) => {
        setEditingCategoryId(category.id);
        setCategoryName(category.name || "");
        setCategoryDescription(category.description || "");
        setShowForm(true);
        setFormError("");
        setSuccess("");
    };

    const handleDeleteCategory = async () => {
        if (!categoryToDelete) return;

        setDeleting(true);

        try {
            await deleteCategory(categoryToDelete.id);

            setSuccess("Category deleted successfully!");
            setCategoryToDelete(null);
            setRefresh((previous) => previous + 1);

        } catch (err) {
            console.error("Delete category error:", err);

            setFormError(
                err.response?.data?.message ||
                "Failed to delete category"
            );
        } finally {
            setDeleting(false);
        }
    };
    
    const handleCreateCategory = async (e) => {
        e.preventDefault();

        setFormError("");
        setSuccess("");
        setSubmitting(true);

        try {
            const categoryData = {
                name: categoryName.trim(),
                description: categoryDescription.trim()
            };

            if (editingCategoryId) {
                await updateCategory(editingCategoryId, categoryData);
                setSuccess("Category updated successfully!");
            } else {
                await createCategory(categoryData);
                setSuccess("Category created successfully!");
            }

            setCategoryName("");
            setCategoryDescription("");
            setEditingCategoryId(null);
            setShowForm(false);
            setPage(0);
            setRefresh((previous) => previous + 1);

        } catch (err) {
            console.error("Save category error:", err);

            setFormError(
                err.response?.data?.message ||
                "Failed to save category"
            );
        } finally {
            setSubmitting(false);
        }
    };

        if (loading && categories.length === 0) {
            return (
                <div className="categories-page">
                    <div className="categories-loading">
                        <div className="categories-spinner"></div>
                        <p>Loading categories...</p>
                    </div>
                </div>
            );
        }

    
        if (error && categories.length === 0) {
            return (
                <div className="categories-page">
                    <div className="categories-error-container">
                        <p>{error}</p>

                        <button
                            className="categories-primary-btn"
                            onClick={() => setRefresh((previous) => previous + 1)}
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            );
        }

    
return (
        <div className="categories-page">
            <div className="categories-header">
                <div>
                    <h1>Categories</h1>
                    <p>Organize and manage your product categories</p>
                </div>

                {canManage && (
                <button
                    className="categories-primary-btn"
                    onClick={() => {
                        if (showForm) {
                            setShowForm(false);
                            setEditingCategoryId(null);
                            setCategoryName("");
                            setCategoryDescription("");
                        } else {
                            setEditingCategoryId(null);
                            setCategoryName("");
                            setCategoryDescription("");
                            setShowForm(true);
                        }

                        setFormError("");
                        setSuccess("");
                    }}
                >
                    {showForm ? "Cancel" : "Add Category"}
                </button>
                )}
            </div>

            {success && (
                <p className="categories-success">{success}</p>
            )}
            {error && categories.length > 0 && (
            <div className="categories-error-container">
                <p>{error}</p>

                <button
                    className="categories-primary-btn"
                    onClick={() => setRefresh((previous) => previous + 1)}
                >
                    Try Again
                </button>
            </div>
        )}
            {showForm && canManage &&(
                <div className="categories-card">
                    <h2>
                        {editingCategoryId ? "Edit Category" : "Create Category"}
                    </h2>

                    <form
                        className="categories-form"
                        onSubmit={handleCreateCategory}
                    >
                        <div className="categories-form-group">
                            <label>Category Name</label>
                            <input
                                type="text"
                                value={categoryName}
                                onChange={(e) => setCategoryName(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>

                        <div className="categories-form-group">
                            <label>Description</label>
                            <textarea
                                value={categoryDescription}
                                onChange={(e) => setCategoryDescription(e.target.value)}
                            />
                        </div>

                        <div className="categories-form-actions">
                            <button
                                type="submit"
                                className="categories-primary-btn"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Saving..."
                                    : editingCategoryId
                                        ? "Update Category"
                                        : "Create Category"}
                            </button>

                            <button
                                type="button"
                                className="categories-secondary-btn"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingCategoryId(null);
                                    setCategoryName("");
                                    setCategoryDescription("");
                                    setFormError("");
                                }}
                            >
                                Cancel
                            </button>
                        </div>

                        {formError && (
                            <p className="categories-error">{formError}</p>
                        )}
                    </form>
                </div>
            )}

            <div className="categories-card">
                <h2>Category List</h2>
                {loading && (
                    <p className="categories-inline-loading">
                        Loading categories...
                    </p>
                )}
                <p className="categories-count">
                    Total categories: {categories.length}
                </p>

                <div className="categories-table-wrapper">
                    <table className="categories-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {categories.map((category) => (
                                <tr key={category.id}>
                                    <td>{category.id}</td>
                                    <td>{category.name}</td>
                                    <td>{category.description || "-"}</td>
                                    <td>
                                        {category.createdAt
                                            ? new Date(category.createdAt).toLocaleString()
                                            : "-"}
                                    </td>
                                    <td>
                                        {canManage && (
                                            <button
                                                className="category-action-btn category-edit-btn"
                                                onClick={() => handleEditCategory(category)}
                                            >
                                                Edit
                                            </button>
                                        )}

                                        {isAdmin && (
                                            <button
                                                className="category-action-btn category-delete-btn"
                                                onClick={() => setCategoryToDelete(category)}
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

                            {categories.length === 0 && (
                                <tr>
                                    <td colSpan="5">No categories found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="categories-pagination">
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
            {categoryToDelete && (
                <div className="delete-modal-overlay">
                    <div className="delete-modal">
                        <div className="delete-modal-icon">!</div>

                        <h2>Delete Category?</h2>

                        <p>
                            Are you sure you want to delete
                            <strong> {categoryToDelete.name}</strong>?
                            This action cannot be undone.
                        </p>

                        <div className="delete-modal-actions">
                            <button
                                className="delete-cancel-btn"
                                onClick={() => setCategoryToDelete(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                className="delete-confirm-btn"
                                onClick={handleDeleteCategory}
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

export default Categories;