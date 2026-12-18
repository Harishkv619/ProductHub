import React, { useState } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Checkout = ({ cart, setCart }) => {
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });

  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity, 0
  );

  const handleChange = (event) => {
    setCustomer({
      ...customer,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const orderItems = cart.map((item) => ({
        productId: item._id,
        quantity: item.quantity
      }));

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/orders`,
        {
          customer,
          items: cart.map(item => ({
            productId: item._id,
            quantity: item.quantity
          }))
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      setOrderId(response.data.orderId);
      setMessage('Your order has been placed successfully!');

      setCart([]);

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (message) {
    return (
      <Container className="mt-5 text-center">
        <h2 className="text-success">Order Successful!</h2>
        <p>{message}</p>
        <p><strong>Order ID:</strong> {orderId}</p>
        <Button as={Link} to="/products" className="mt-3">
          Continue Shopping
        </Button>
      </Container>
    );
  }

  if (cart.length === 0) {
    return (
      <Container className="mt-5 text-center">
        <h3>Your cart is empty!</h3>
        <Button as={Link} to="/products" className="mt-3">
          Browse Products
        </Button>
      </Container>
    );
  }

  return (
    <Container className="mt-5 mb-5">
      <h2 className="text-center mb-4">Checkout</h2>

      <Card className="shadow-sm mb-4">
        <Card.Body>
          <h4 className="mb-3">Order Summary</h4>

          {cart.map((item) => (
            <div key={item._id} className="d-flex justify-content-between mb-2">
              <span>{item.name} × {item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}

          <hr />

          <h5 className="text-success">
            Total: ${totalPrice.toFixed(2)}
          </h5>
        </Card.Body>
      </Card>

      <Card className="shadow-sm">
        <Card.Body>
          <h4 className="mb-4">Delivery Details</h4>

          <Form onSubmit={handleSubmit}>
            {[
              { label: 'Full Name', name: 'name', type: 'text' },
              { label: 'Email Address', name: 'email', type: 'email' },
              { label: 'Phone Number', name: 'phone', type: 'tel' },
              { label: 'City', name: 'city', type: 'text' },
              { label: 'PIN Code', name: 'pincode', type: 'text' }
            ].map((field) => (
              <Form.Group className="mb-3" key={field.name}>
                <Form.Label>{field.label}</Form.Label>
                <Form.Control
                  type={field.type}
                  name={field.name}
                  value={customer[field.name]}
                  onChange={handleChange}
                  required
                  placeholder={`Enter your ${field.label.toLowerCase()}`}
                />
              </Form.Group>
            ))}

            <Form.Group className="mb-3">
              <Form.Label>Delivery Address</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="address"
                value={customer.address}
                onChange={handleChange}
                required
                placeholder="Enter your delivery address"
              />
            </Form.Group>

            {error && (
              <div className="alert alert-danger">{error}</div>
            )}

            <Button
              type="submit"
              variant="success"
              className="w-100"
              disabled={loading}
            >
              {loading ? 'Placing Order...' : 'Place Order'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Checkout;