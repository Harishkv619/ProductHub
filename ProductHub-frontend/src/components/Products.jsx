import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap'

const Products = ({ cart, setCart }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/products`)
        setProducts(response.data)
      } catch (error) {
        setError('Error fetching products. Please try again later.')
      } finally {
        setLoading(false)
      }
    };

    fetchProducts()
  }, [])

  const addToCart = (product) => {
    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => item._id === product._id
      );

      if (existingProduct) {
        return previousCart.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });
  };

  const decreaseQuantity = (productId) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item._id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item._id !== productId)
    );
  };

  return (
    <Container className="mt-5">
      <h2 className="text-center mb-4">Our Amazing Products</h2>

      <Card className="mb-4 shadow-sm">
        <Card.Body>
          <h4>Shopping Cart</h4>

          <p>
            Total Items: {cart.reduce((total, item) => total + item.quantity, 0)}
          </p>

          <h5 className="text-success">
            Total Price: ${cart.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}
          </h5>

          {cart.map((item) => (
            <div
              key={item._id}
              className="d-flex justify-content-between align-items-center mb-3"
            >
              <span>{item.name} - ${item.price}</span>

              <div className="d-flex align-items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => decreaseQuantity(item._id)}
                >
                  -
                </Button>

                <span>{item.quantity}</span>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => addToCart(item)}
                >
                  +
                </Button>

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => removeFromCart(item._id)}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </Card.Body>
      </Card>

      {loading ? (
        <div className="text-center">
          <Spinner animation="border" role="status" />
        </div>
      ) : error ? (
        <div className="alert alert-danger text-center">{error}</div>
      ) : (
        <Row xs={1} sm={2} md={3} lg={4} className="g-4">
          {products.map((product) => (
            <Col key={product._id}>
              <Card className="product-card shadow-lg rounded-4 border-0 overflow-hidden">
                <Card.Img
                  variant="top"
                  src={product.url}
                  alt={product.name}
                  className="product-card-img"
                />

                <Card.Body className="d-flex flex-column justify-content-between p-3">
                  <Card.Title className="text-center mb-3">
                    {product.name}
                  </Card.Title>

                  <Card.Text className="text-muted text-center mb-3">
                    {product.description}
                  </Card.Text>

                  <h5 className="text-center text-success mb-3">
                    ${product.price}
                  </h5>

                  <Button
                    variant="primary"
                    className="w-100"
                    onClick={() => addToCart(product)}
                  >
                    Add to Cart
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  )
}

export default Products