import "./Sellers.css";
import { useEffect, useState } from "react";
import {
    getAllSellers,
    createSeller,
    updateSeller,
    deleteSeller
} from "../api/sellerApi";
import { useAuth } from "../context/useAuth";

const initialForm = {
    name: "",
    email: "",
    phone: "",
    address: ""
};

const Sellers = () => {
    const { user } = useAuth();

    const isAdmin = user?.role === "ADMIN";
    const canManage = isAdmin || user?.role === "MANAGER";

    const [sellers, setSellers] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingSellerId, setEditingSellerId] = useState(null);
    const [form, setForm] = useState(initialForm);

    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const [sellerToDelete, setSellerToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Fetch sellers
    useEffect(() => {
        const fetchSellers = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await getAllSellers(page, 10);

                setSellers(response.data.content || []);
                setTotalPages(response.data.totalPages || 0);

            } catch (err) {
                console.error("Sellers API error:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load sellers"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSellers();
    }, [page, refresh]);

    // Handle form inputs
    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Open form for editing
    const handleEditSeller = (seller) => {
        setEditingSellerId(seller.id);

        setForm({
            name: seller.name || "",
            email: seller.email || "",
            phone: seller.phone || "",
            address: seller.address || ""
        });

        setShowForm(true);
        setFormError("");
        setSuccess("");
    };

    // Create or update seller
    const handleSubmit = async (e) => {
        e.preventDefault();

        setFormError("");
        setSuccess("");
        setSubmitting(true);

        try {
            const sellerData = {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                address: form.address.trim()
            };

            if (editingSellerId) {
                await updateSeller(editingSellerId, sellerData);
                setSuccess("Seller updated successfully!");
            } else {
                await createSeller(sellerData);
                setSuccess("Seller created successfully!");
            }

            setForm(initialForm);
            setEditingSellerId(null);
            setShowForm(false);
            setPage(0);
            setRefresh((previous) => previous + 1);

        } catch (err) {
            console.error("Save seller error:", err);

            setFormError(
                err.response?.data?.message ||
                "Failed to save seller"
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Delete seller
    const handleDeleteSeller = async () => {
        if (!sellerToDelete) return;

        setDeleting(true);
        setError("");
        setSuccess("");

        try {
            await deleteSeller(sellerToDelete.id);

            setSuccess("Seller deleted successfully!");
            setSellerToDelete(null);
            setRefresh((previous) => previous + 1);

        } catch (err) {
            console.error("Delete seller error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to delete seller"
            );
        } finally {
            setDeleting(false);
        }
    };

    // Reset form
    const handleCancel = () => {
        setShowForm(false);
        setEditingSellerId(null);
        setForm(initialForm);
        setFormError("");
    };

    if (loading && sellers.length === 0) {
        return (
            <div className="sellers-page">
                <div className="sellers-loading">
                    <div className="sellers-spinner"></div>
                    <p>Loading sellers...</p>
                </div>
            </div>
        );
    }

    if (error && sellers.length === 0) {
        return (
            <div className="sellers-page">
                <div className="sellers-error-container">
                    <p>{error}</p>

                    <button
                        className="sellers-primary-btn"
                        onClick={() => setRefresh((previous) => previous + 1)}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    
return (
        <div className="sellers-page">
            <div className="sellers-header">
                <div>
                    <h1>Sellers</h1>
                    <p>Manage your suppliers and seller information</p>
                </div>

                {canManage && (
                    <button
                        className="sellers-primary-btn"
                        onClick={() => {
                            if (showForm) {
                                handleCancel();
                            } else {
                                setEditingSellerId(null);
                                setForm(initialForm);
                                setShowForm(true);
                                setFormError("");
                                setSuccess("");
                            }
                        }}
                    >
                        {showForm ? "Cancel" : "Add Seller"}
                    </button>
                )}
            </div>

            {success && (
                <p className="sellers-success">{success}</p>
            )}

            {error && sellers.length > 0 && (
                <div className="sellers-error-container sellers-inline-error">
                    <p>{error}</p>

                    <button
                        className="sellers-primary-btn"
                        onClick={() => setRefresh((previous) => previous + 1)}
                    >
                        Reload Sellers
                    </button>
                </div>
            )}

            {showForm && canManage && (
                <div className="sellers-card">
                    <h2>
                        {editingSellerId ? "Edit Seller" : "Create Seller"}
                    </h2>

                    <form className="sellers-form" onSubmit={handleSubmit}>
                        <div className="sellers-form-group">
                            <label>Seller Name</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleFormChange}
                                required
                                maxLength={150}
                            />
                        </div>

                        <div className="sellers-form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleFormChange}
                                required
                                maxLength={150}
                            />
                        </div>

                        <div className="sellers-form-group">
                            <label>Phone</label>
                            <input
                                type="text"
                                name="phone"
                                value={form.phone}
                                onChange={handleFormChange}
                                maxLength={20}
                            />
                        </div>

                        <div className="sellers-form-group">
                            <label>Address</label>
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={handleFormChange}
                                maxLength={500}
                            />
                        </div>

                        <div className="sellers-form-actions">
                            <button
                                type="submit"
                                className="sellers-primary-btn"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Saving..."
                                    : editingSellerId
                                        ? "Update Seller"
                                        : "Create Seller"}
                            </button>

                            <button
                                type="button"
                                className="sellers-secondary-btn"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>
                        </div>

                        {formError && (
                            <p className="sellers-error">{formError}</p>
                        )}
                    </form>
                </div>
            )}

            <div className="sellers-card">
                <h2>Seller List</h2>
                {loading && (
                    <p className="sellers-inline-loading">
                        Loading sellers...
                    </p>
                )}
                <p className="sellers-count">
                    Total sellers on this page: {sellers.length}
                </p>

                <div className="sellers-table-wrapper">
                    <table className="sellers-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Address</th>
                                <th>Created At</th>
                                {(canManage || isAdmin) && <th>Actions</th>}
                            </tr>
                        </thead>

                        <tbody>
                            {sellers.map((seller) => (
                                <tr key={seller.id}>
                                    <td>{seller.id}</td>
                                    <td>{seller.name}</td>
                                    <td>{seller.email}</td>
                                    <td>{seller.phone || "-"}</td>
                                    <td>{seller.address || "-"}</td>
                                    <td>
                                        {seller.createdAt
                                            ? new Date(seller.createdAt).toLocaleString()
                                            : "-"}
                                    </td>

                                    {(canManage || isAdmin) && (
                                        <td>
                                            {canManage && (
                                                <button
                                                    className="seller-action-btn seller-edit-btn"
                                                    onClick={() => handleEditSeller(seller)}
                                                >
                                                    Edit
                                                </button>
                                            )}

                                            {isAdmin && (
                                                <button
                                                    className="seller-action-btn seller-delete-btn"
                                                    onClick={() => setSellerToDelete(seller)}
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}

                            {sellers.length === 0 && (
                                <tr>
                                    <td colSpan={(canManage || isAdmin) ? 7 : 6}>
                                        No sellers found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="sellers-pagination">
                    <button
                        disabled={page === 0 || loading}
                        onClick={() => setPage(page - 1)}
                    >
                        Previous
                    </button>

                    <span>Page {page + 1} of {totalPages}</span>

                    <button
                        disabled={page + 1 >= totalPages || loading}
                        onClick={() => setPage(page + 1)}
                    >
                        Next
                    </button>
                </div>
            </div>
            {sellerToDelete && (
            <div className="delete-modal-overlay">
                <div className="delete-modal">
                    <div className="delete-modal-icon">!</div>

                    <h2>Delete Seller?</h2>

                    <p>
                        Are you sure you want to delete
                        <strong> {sellerToDelete.name}</strong>?
                        This action cannot be undone.
                    </p>

                    <div className="delete-modal-actions">
                        <button
                            className="delete-cancel-btn"
                            onClick={() => setSellerToDelete(null)}
                            disabled={deleting}
                        >
                            Cancel
                        </button>

                        <button
                            className="delete-confirm-btn"
                            onClick={handleDeleteSeller}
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

export default Sellers;
