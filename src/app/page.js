'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [orders, setOrders] = useState([]);
  const [wooOrders, setWooOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const router = useRouter();

  useEffect(() => {
    const isAuth = document.cookie.includes("auth=true");

    if (!isAuth) {
      router.push("/login");
    }
  }, []);

  useEffect(() => {


    fetchOrders();
  }, []);
  useEffect(() => {
    const fetchWooOrders = async () => {
      try {
        const res = await fetch("/api/woo/orders"); // ✅ correct

        if (!res.ok) {
          throw new Error("Failed to fetch Woo orders");
        }

        const data = await res.json();
        setWooOrders(data);
      } catch (error) {
        console.error("Woo Error:", error);
      }
    };

    fetchWooOrders();
  }, []);
  async function fetchOrders() {
    try {
      const response = await fetch('/api/orders');
      if (!response.ok) throw new Error('Failed to fetch orders');

      const data = await response.json();
      setOrders(data);
      setFilteredOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // 🔍 Search + Filter Logic
  useEffect(() => {
    const mergedOrders = [
      ...orders.map((o) => ({ ...o, store: "shopify" })),
      ...formatWooOrders(wooOrders),
    ];

    let result = [...mergedOrders];

    // Search
    if (search.trim()) {
      const searchTerm = search.toLowerCase();
      result = result.filter((order) => {
        const orderNumber = order.order_number?.toString() || '';
        const customerName = `${order.customer?.first_name || ''} ${order.customer?.last_name || ''}`.toLowerCase();
        const productName = order.line_items?.[0]?.title?.toLowerCase() || '';
        const price = order.total_price?.toString() || '';
        const financialStatus = order.financial_status?.toLowerCase() || '';
        const customStatus = (order.tags || 'Processing').toLowerCase();

        return (
          orderNumber.includes(searchTerm) ||
          customerName.includes(searchTerm) ||
          productName.includes(searchTerm) ||
          price.includes(searchTerm) ||
          financialStatus.includes(searchTerm) ||
          customStatus.includes(searchTerm)
        );
      });
    }

    // Filter by Financial Status
    if (statusFilter !== 'all') {
      result = result.filter(
        (order) => order.financial_status === statusFilter
      );
    }

    setFilteredOrders(result);
  }, [search, statusFilter, orders, wooOrders]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const mapWooStatusToUI = (status) => {
    switch (status) {
      case "processing":
        return "Processing";
      case "completed":
        return "Delivered";
      case "pending":
        return "Processing";
      default:
        return "Processing";
    }
  };

  const mapWooStatus = (status) => {
    switch (status) {
      case "Processing":
        return "processing";
      case "Packed":
        return "processing";
      case "Shipped":
        return "completed";
      case "Delivered":
        return "completed";
      default:
        return "processing";
    }
  };

  const handleStatusChange = async (id, newStatus, store) => {
    // UI update (works for both)
    const updated = filteredOrders.map((order) =>
      order.id === id ? { ...order, tags: newStatus } : order
    );

    setFilteredOrders(updated);

    try {
      if (store === "shopify") {
        // 🟣 Shopify
        await fetch("/api/orders/update", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id,
            status: newStatus,
          }),
        });

        fetchOrders(); // refresh shopify

      } else {
        // 🔵 WooCommerce
        await fetch("/api/woo/update", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: id.toString().replace("woo-", ""), // remove prefix
            status: mapWooStatus(newStatus),
          }),
        });
      }

    } catch (error) {
      console.error("Update Error:", error);
    }
  };



  const handleLogout = () => {
    document.cookie = 'auth=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    router.push('/login');
  };
  const formatWooOrders = (wooOrders) => {
    return wooOrders.map((order) => ({
      id: `woo-${order.id}`, // avoid conflict
      order_number: order.id,
      created_at: order.date_created,
      line_items: [
        {
          title: order.line_items?.[0]?.name || "Product",
        },
      ],
      total_price: order.total,
      financial_status: order.status,
      tags: mapWooStatusToUI(order.status),
      store: "woocommerce",
    }));
  };

  const mergedOrders = [
    ...orders.map((o) => ({ ...o, store: "shopify" })),
    ...formatWooOrders(wooOrders),
  ];

  const stats = {
    total: mergedOrders.length,
    pending: mergedOrders.filter(o => o.financial_status?.toLowerCase() === 'pending').length,
    processing: mergedOrders.filter(o => {
      const s = (o.tags || o.status || '').toLowerCase();
      return s === 'processing' || s === '';
    }).length,
    delivered: mergedOrders.filter(o => {
      const s = (o.tags || o.status || '').toLowerCase();
      return s.includes('delivered') || s === 'completed';
    }).length
  };

  return (
    <div className="dashboard-container">
  

      
   <header
  className="mb-8"
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  }}
>
  {/* LEFT SIDE */}
  <div>
    <h1
      style={{
        fontSize: "32px",
        fontWeight: "bold",
        color: "#111827"
      }}
    >
      Orders <span style={{ color: "#6366f1" }}>Dashboard</span>
    </h1>

    <p style={{ color: "#6b7280", marginTop: "5px" }}>
      Manage and track your store orders in real-time.
    </p>
  </div>

  {/* RIGHT SIDE */}
  <div
    onClick={handleLogout}
    style={{
      background: "#6366f1",
      color: "white",
      padding: "10px 16px",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "14px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: "100px",
      height: "40px"
    }}
  >
    Logout
  </div>
</header>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon bg-total">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m7.5 4.27 9 5.15" /><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></svg>
          </div>
          <div className="stat-info">
            <h3>Total Orders</h3>
            <p>{stats.total}</p>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon bg-pending">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          </div>
          <div className="stat-info">
            <h3>Pending Orders</h3>
            <p>{stats.pending}</p>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon bg-processing">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="7.5 4.21 12 6.81 16.5 4.21" /><polyline points="7.5 19.79 7.5 14.6 3 12" /><polyline points="21 12 16.5 14.6 16.5 19.79" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
          </div>
          <div className="stat-info">
            <h3>Processing</h3>
            <p>{stats.processing}</p>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon bg-delivered">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
          </div>
          <div className="stat-info">
            <h3>Delivered</h3>
            <p>{stats.delivered}</p>
          </div>
        </div>
      </div>

      {/* 🔍 Search + Filter */}
      <div className="filters-wrapper mt-2">
        <div className="search-group">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <input
            type="text"
            placeholder="Search by Order ID, Customer, Product, Price, or Status..."
            className="premium-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="premium-select-wrapper">
          <select
            className="premium-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Payment Status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      ) : error ? (
        <div className="glass-card p-8 text-center">
          <p className="text-red-500 font-medium">Error: {error}</p>
        </div>
      ) : (
        <div className="glass-card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Store</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-6 text-gray-500">
                      No orders found
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => router.push(`/orders/${order.id}?store=${order.store}`)}
                    >
                      <td className="p-4 font-semibold text-indigo-700">#{order.order_number}</td>
                      <td className="p-4 text-gray-600">{formatDate(order.created_at)}</td>
                      <td className="p-4 font-medium text-gray-900">{order.line_items?.[0]?.title}</td>
                      <td className="p-4 font-bold text-gray-900">${order.total_price}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${order.financial_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                          {order.financial_status}
                        </span>
                      </td>

                      <td className="p-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={order?.tags || order?.status || 'Processing'}
                          onChange={(e) => {
                            handleStatusChange(order.id, e.target.value, order.store);
                          }}
                          className={`badge
              ${(order?.tags || order?.status || 'Processing') === 'Processing'
                              ? 'badge-processing'
                              : (order?.tags || order?.status || '') === 'Packed'
                                ? 'badge-packed'
                                : (order?.tags || order?.status || '') === 'Shipped'
                                  ? 'badge-shipped'
                                  : 'badge-delivered'
                            }
            `}
                        >
                          <option>Processing</option>
                          <option>Packed</option>
                          <option>Shipped</option>
                          <option>Delivered</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold border ${order.store === "shopify"
                            ? "bg-purple-50 text-purple-700 border-purple-100"
                            : "bg-blue-50 text-blue-700 border-blue-100"
                          }`}>
                          {order.store === "shopify" ? "Shopify" : "WooCommerce"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}


    </div>
  );
}       
    // px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-2 shadow-sm 
