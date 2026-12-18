import React from 'react'
import { Container, Card, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'

const Cart = ({ cart, setCart }) => {

  const addToCart = (product) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item._id === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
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

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity, 0
  );

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity, 0
  );

  return (
    <Container className="mt-5">
      <h2 className="text-center mb-4">Shopping Cart</h2>

      {cart.length === 0 ? (
        <Card className="text-center p-4 shadow-sm">
          <Card.Body>
            <h4>Your cart is empty!</h4>
            <p>Add some products to continue shopping.</p>
            <Button as={Link} to="/products" variant="primary">
              Browse Products
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <>
          {cart.map((item) => (
            <Card key={item._id} className="mb-3 shadow-sm">
              <Card.Body className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                <div>
                  <h5>{item.name}</h5>
                  <p className="text-success mb-0">
                    ${item.price}
                  </p>
                </div>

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

                <h6>
                  Subtotal: ${(item.price * item.quantity).toFixed(2)}
                </h6>

              </Card.Body>
            </Card>
          ))}

          <Card className="mt-4 shadow-sm">
            <Card.Body>
              <h5>Total Items: {totalItems}</h5>

              <h4 className="text-success">
                Total Price: ${totalPrice.toFixed(2)}
              </h4>

              <Button as={Link} to="/products" variant="outline-primary" className="mt-2">
                Continue Shopping
              </Button>

              <Button as={Link} to="/checkout" variant="success" className="mt-2 ms-2">
                Proceed to Checkout
              </Button>
            </Card.Body>
          </Card>
        </>
      )}
    </Container>
  )
}

export default Cart