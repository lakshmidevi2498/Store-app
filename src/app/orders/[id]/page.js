'use client';

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";

export default function OrderDetails() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const store = searchParams.get("store");
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        if (store === "shopify") {
          const res = await fetch(`/api/orders/${id}`);
          const data = await res.json();
          setOrder(data);
        } else {
          const cleanId = id.replace("woo-", "");
          const res = await fetch(`/api/woo/orders/${cleanId}`);
          const data = await res.json();
          setOrder(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, store]);

  const getShopifyAddress = (address) => {
    if (!address) return "No Address Provided";
    return [
      address.address1,
      address.address2,
      address.city,
      address.province,
      address.country,
    ]
      .filter(Boolean)
      .join(", ");
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="dashboard-container">
        <div className="glass-card p-12 text-center text-gray-500">
          Order not found.
        </div>
      </div>
    );
  }

  const isWoo = store === "woocommerce";

  // Helper to get consistent status
  const getStatus = () => {
    if (isWoo) return order.status;
    return order.tags || order.financial_status || 'Processing';
  };

  return (
    <div className="dashboard-container">
      {/* Header & Back Button */}
      <button onClick={() => router.back()} className="back-button">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Back to Dashboard
      </button>

      <header className="order-header">
        <div className="order-title">
          <h1>
            Order <span>#{isWoo ? order.id : order.order_number || order.id}</span>
          </h1>
          <div className="order-meta">
            <span className="dot" style={{ backgroundColor: isWoo ? '#3b82f6' : '#8b5cf6' }}></span>
            {isWoo ? "WooCommerce" : "Shopify"} • {new Date(isWoo ? order.date_created : order.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
          </div>
        </div>
        <div className={`badge ${
          getStatus().toLowerCase() === 'shipped' || getStatus().toLowerCase() === 'delivered' || getStatus().toLowerCase() === 'paid'
          ? 'badge-delivered' : 'badge-processing'
        }`} style={{ fontSize: '1rem', padding: '0.6rem 1.2rem' }}>
          {getStatus()}
        </div>
      </header>

      <div className="details-grid">
        {/* Left Column: Products */}
        <div className="details-column">
          <div className="glass-card">
            <div className="card-header">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)' }}><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
              <h2>Order Items</h2>
            </div>
            <div className="table-wrapper">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th style={{ textAlign: 'center' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {order.line_items?.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="product-info">
                          <span className="product-name">{item.name || item.title}</span>
                          <span className="product-sku">{item.variant_title ? `Variant: ${item.variant_title}` : `SKU: ${item.sku || 'No SKU'}`}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: '500' }}>
                        {item.quantity}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: '700' }}>
                        {isWoo ? `₹${item.price}` : `$${item.price || item.price_set?.shop_money?.amount || "0"}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card-footer">
              <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Total Amount</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>
                {isWoo ? `₹${order.total}` : `$${order.total_price || (order.current_total_price_set ? order.current_total_price_set.shop_money.amount : '0')}`}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Customer Details */}
        <div className="details-column">
          <div className="glass-card">
            <div className="card-header">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)' }}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              <h2>Customer</h2>
            </div>
            <div className="card-content">
              <div className="info-item">
                <span className="info-label">Full Name</span>
                <p className="info-value">
                  {store === "shopify"
                    ? order?.customer?.first_name ||
                      order?.shipping_address?.name ||
                      order?.customer?.default_address?.name ||
                      "Guest"
                    : order?.billing?.first_name || "Guest"}
                </p>
              </div>
              <div className="info-item">
                <span className="info-label">Email Address</span>
                <p className="info-value" style={{ fontWeight: '500' }}>
                  {order?.email || 
                   order?.contact_email || 
                   order?.customer?.email || 
                   order?.billing?.email || 
                   'No email provided'}
                </p>
              </div>
              <div className="info-item">
                <span className="info-label">Phone</span>
                <p className="info-value" style={{ fontWeight: '500' }}>
                  {order?.phone || 
                   order?.customer?.phone || 
                   order?.shipping_address?.phone || 
                   order?.billing_address?.phone || 
                   order?.billing?.phone ||
                   'Not available'}
                </p>
              </div>
            </div>
          </div>

          <div className="glass-card">
            <div className="card-header">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)' }}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <h2>Shipping Address</h2>
            </div>
            <div className="card-content">
              <p className="info-value" style={{ fontWeight: '500', lineHeight: '1.6' }}>
                {isWoo 
                  ? (order?.billing?.address_1 ? `${order.billing.address_1}, ${order.billing.city}, ${order.billing.state}, ${order.billing.country}` : "No address available")
                  : (order?.shipping_address ? getShopifyAddress(order.shipping_address) : "No address available")}
              </p>
            </div>
          </div>
          {order?.payment_terms && (
            <div className="glass-card">
              <div className="card-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)' }}><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                <h2>Payment Terms</h2>
              </div>
              <div className="card-content">
                <div className="info-item">
                  <span className="info-label">Terms</span>
                  <p className="info-value">{order.payment_terms.payment_terms_name || "N/A"}</p>
                </div>
                <div className="info-item">
                  <span className="info-label">Type</span>
                  <p className="info-value" style={{ textTransform: 'capitalize' }}>{order.payment_terms.payment_terms_type?.replace(/_/g, ' ') || "N/A"}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}