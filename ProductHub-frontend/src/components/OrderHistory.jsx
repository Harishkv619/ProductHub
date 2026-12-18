import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Container, Card, Spinner, Alert } from 'react-bootstrap';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/orders/my-orders`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        );

        setOrders(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load your orders.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" />
        <p>Loading your orders...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-5 mb-5">
      <h2 className="text-center mb-4">My Order History</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      {!error && orders.length === 0 && (
        <Alert variant="info">
          You haven't placed any orders yet.
        </Alert>
      )}

      {orders.map((order) => (
        <Card className="mb-4 shadow-sm" key={order._id}>
          <Card.Body>
            <h5>Order ID: {order._id}</h5>

            <p>
              <strong>Date:</strong>{' '}
              {new Date(order.createdAt).toLocaleDateString()}
            </p>

            <p>
              <strong>Status:</strong> {order.status}
            </p>

            <h6>Products:</h6>

            {order.items.map((item, index) => (
              <div key={index}>
                {item.name} × {item.quantity} — $
                {(item.price * item.quantity).toFixed(2)}
              </div>
            ))}

            <hr />

            <h5 className="text-success">
              Total: ${order.totalPrice.toFixed(2)}
            </h5>
          </Card.Body>
        </Card>
      ))}
    </Container>
  );
};

export default OrderHistory;