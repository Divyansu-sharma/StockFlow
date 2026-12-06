
import { useEffect, useState } from "react";
import {
    getDashboardStatistics,
    getRecentTransactions,
    getInventoryMovementReport,
    getProductMovementReport
} from "../api/dashboardApi";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import "./Dashboard.css";

const Dashboard = () => {
    const [dashboard, setDashboard] = useState(null);
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [inventoryMovement, setInventoryMovement] = useState(null);
    const [productMovement, setProductMovement] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        const fetchDashboard = async () => {
            setLoading(true);
            setError("");

            try {
                const [
                    statsResponse,
                    transactionsResponse,
                    movementResponse,
                    productMovementResponse
                ] = await Promise.all([
                    getDashboardStatistics(),
                    getRecentTransactions(5),
                    getInventoryMovementReport(),
                    getProductMovementReport(0, 10)
                ]);

                setDashboard(statsResponse.data);
                setRecentTransactions(transactionsResponse.data || []);
                setInventoryMovement(movementResponse.data);
                setProductMovement(productMovementResponse.data);

            } catch (err) {
                console.error("Dashboard API error:", err);
                setError(
                    err.response?.data?.message ||
                    "Failed to load dashboard data"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [refresh]);

    const formatCurrency = (value) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(value || 0);

    
    if (loading && !dashboard) {
        return (
            <div className="dashboard">
                <div className="dashboard-loading">
                    <div className="dashboard-spinner"></div>
                    <p>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    
    if (error && !dashboard) {
        return (
            <div className="dashboard">
                <div className="dashboard-error-container">
                    <p>{error}</p>

                    <button
                        className="dashboard-retry-btn"
                        onClick={() => setRefresh(previous => previous + 1)}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    {loading && (
        <p className="dashboard-refreshing">
            Refreshing dashboard...
        </p>
    )}

    {error && dashboard && (
        <div className="dashboard-inline-error">
            <p>{error}</p>

            <button
                className="dashboard-retry-btn"
                onClick={() => setRefresh(previous => previous + 1)}
            >
                Try Again
            </button>
        </div>
    )}

    const statistics = [
        { title: "Total Products", value: dashboard?.totalProducts ?? 0 },
        { title: "Categories", value: dashboard?.totalCategories ?? 0 },
        { title: "Sellers", value: dashboard?.totalSellers ?? 0 },
        { title: "Total Stock", value: dashboard?.totalStock ?? 0 },
        {
            title: "Inventory Value",
            value: formatCurrency(dashboard?.totalInventoryValue)
        },
        { title: "Low Stock Items", value: dashboard?.lowStockCount ?? 0 }
    ];

    const inventoryChartData = inventoryMovement
        ? [
            {
                name: "Stock Movement",
                "Stock IN": inventoryMovement.totalStockIn,
                "Stock OUT": inventoryMovement.totalStockOut
            }
        ]
        : [];

    const productChartData =
        productMovement?.content?.map((product) => ({
            name: product.productName,
            "Stock IN": product.totalStockIn,
            "Stock OUT": product.totalStockOut
        })) || [];

    return (
        <div className="dashboard">

            <div className="dashboard-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Overview of your inventory and business activity</p>
                </div>
            </div>

            <section className="stats-grid">
                {statistics.map((stat) => (
                    <div className="stat-card" key={stat.title}>
                        <p>{stat.title}</p>
                        <h2>{stat.value}</h2>
                    </div>
                ))}
            </section>

            <section className="dashboard-section">
                <h2>Inventory Movement</h2>

                <div className="movement-summary">
                    <div>
                        <p>Stock IN</p>
                        <h3>{inventoryMovement?.totalStockIn ?? 0}</h3>
                    </div>
                    <div>
                        <p>Stock OUT</p>
                        <h3>{inventoryMovement?.totalStockOut ?? 0}</h3>
                    </div>
                    <div>
                        <p>Net Movement</p>
                        <h3>{inventoryMovement?.netStockMovement ?? 0}</h3>
                    </div>
                </div>

                <div className="chart-container">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={inventoryChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="Stock IN" fill="#16a34a" />
                            <Bar dataKey="Stock OUT" fill="#dc2626" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            <section className="dashboard-section">
                <h2>Product Movement</h2>

                {productChartData.length === 0 ? (
                    <p>No product movement data available.</p>
                ) : (
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={productChartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="name"
                                    interval={0}
                                    angle={-15}
                                    textAnchor="end"
                                    height={70}
                                />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="Stock IN" fill="#16a34a" />
                                <Bar dataKey="Stock OUT" fill="#dc2626" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </section>

            <section className="dashboard-section">
                <h2>Recent Transactions</h2>

                {recentTransactions.length === 0 ? (
                    <p>No recent transactions found.</p>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Type</th>
                                    <th>Quantity</th>
                                    <th>Seller</th>
                                    <th>Performed By</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentTransactions.map((transaction) => (
                                    <tr key={transaction.id}>
                                        <td>{transaction.productName}</td>
                                        <td>
                                            <span className={`transaction-type ${transaction.type?.toLowerCase()}`}>
                                                {transaction.type}
                                            </span>
                                        </td>
                                        <td>{transaction.quantity}</td>
                                        <td>{transaction.sellerName || "-"}</td>
                                        <td>{transaction.performedByEmail || "-"}</td>
                                        <td>
                                            {transaction.createdAt
                                                ? new Date(transaction.createdAt).toLocaleString()
                                                : "-"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

        </div>
    );
};

export default Dashboard;
