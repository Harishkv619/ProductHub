import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL;

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    url: ''
  });

  const token = localStorage.getItem('token');

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const fetchProducts = async () => {
    const response = await axios.get(`${API}/products`);
    setProducts(response.data);
  };

  const fetchOrders = async () => {
    const response = await axios.get(
      `${API}/admin/orders`,
      authConfig
    );
    setOrders(response.data);
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      await Promise.all([
        fetchProducts(),
        fetchOrders()
      ]);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Failed to load dashboard'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleFormChange = (e) => {
    setProductForm({
      ...productForm,
      [e.target.name]: e.target.value
    });
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();

    try {
      const productData = {
        ...productForm,
        price: Number(productForm.price)
      };

      if (editingId) {
        await axios.patch(
          `${API}/products/${editingId}`,
          productData,
          authConfig
        );
        setMessage('Product updated successfully');
      } else {
        await axios.post(
          `${API}/products`,
          productData,
          authConfig
        );
        setMessage('Product added successfully');
      }

      setProductForm({
        name: '',
        description: '',
        price: '',
        url: ''
      });

      setEditingId(null);
      await fetchProducts();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Failed to save product'
      );
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);

    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      url: product.url || ''
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `${API}/products/${id}`,
        authConfig
      );

      setMessage('Product deleted successfully');
      await fetchProducts();
    } catch (error) {
      setMessage('Failed to delete product');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await axios.patch(
        `${API}/admin/orders/${orderId}/status`,
        { status },
        authConfig
      );

      setMessage('Order status updated successfully');
      await fetchOrders();
    } catch (error) {
      setMessage('Failed to update order status');
    }
  };

  if (loading) {
    return <div className="container mt-5">Loading dashboard...</div>;
  }

  return (
    <div className="container mt-4 mb-5">
      <h2 className="mb-4">Admin Dashboard</h2>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {message && (
        <div className="alert alert-info">{message}</div>
      )}

      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div className="card p-3">
            <h5>Total Products</h5>
            <h2>{products.length}</h2>
          </div>
        </div>

        <div className="col-md-6 mb-3">
          <div className="card p-3">
            <h5>Total Orders</h5>
            <h2>{orders.length}</h2>
          </div>
        </div>
      </div>

      <hr />

      <h3 className="mb-3">
        {editingId ? 'Edit Product' : 'Add New Product'}
      </h3>

      <form onSubmit={handleProductSubmit} className="card p-3 mb-5">
        <div className="mb-3">
          <label className="form-label">Product Name</label>
          <input
            type="text"
            name="name"
            className="form-control"
            value={productForm.name}
            onChange={handleFormChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className="form-control"
            value={productForm.description}
            onChange={handleFormChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Price</label>
          <input
            type="number"
            name="price"
            className="form-control"
            min="0"
            step="0.01"
            value={productForm.price}
            onChange={handleFormChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Image URL</label>
          <input
            type="url"
            name="url"
            className="form-control"
            value={productForm.url}
            onChange={handleFormChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary me-2">
          {editingId ? 'Update Product' : 'Add Product'}
        </button>

        {editingId && (
          <button
            type="button"
            className="btn btn-secondary mt-2"
            onClick={() => {
              setEditingId(null);
              setProductForm({
                name: '',
                description: '',
                price: '',
                url: ''
              });
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <h3 className="mb-3">Manage Products</h3>

      <div className="table-responsive mb-5">
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>${product.price}</td>
                <td>
                  <button
                    className="btn btn-warning btn-sm me-2"
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(product._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <hr />

      <h3 className="mb-3">Manage Customer Orders</h3>

      <div className="table-responsive">
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>Total</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>{order._id}</td>
                <td>
                  {order.customer?.name}
                  <br />
                  {order.customer?.email}
                </td>
                <td>{order.customer?.phone}</td>
                <td>${order.totalPrice}</td>
                <td>
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
                <td>
                  <select
                    className="form-select"
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order._id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}

            {orders.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center">
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;