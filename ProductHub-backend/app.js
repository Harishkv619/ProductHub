const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cors = require('cors');
const dotenv = require('dotenv');

const User = require('./model/user');
const Product = require('./model/product');
const Order = require('./model/order');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const secretKey = process.env.JWT_SECRET;

app.use(express.json());

app.use(cors({
  origin: [
    'http://localhost:5173',
    process.env.CLIENT_URL
  ].filter(Boolean)
}));

const url = process.env.MONGODB_URL;

mongoose.connect(url)
  .then(() => console.log('DB connected'))
  .catch((error) => console.log(error));

app.get('/', (req, res) => {
  res.send('Welcome to the Products API');
});

// AUTHENTICATION MIDDLEWARE
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      error: 'Token not provided'
    });
  }

  jwt.verify(token, secretKey, (err, user) => {
    if (err) {
      return res.status(403).json({
        error: 'Invalid token'
      });
    }

    req.user = user;
    next();
  });
};

// ADMIN AUTHORIZATION MIDDLEWARE
const authenticateAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(401).json({
        message: 'User not found'
      });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied. Admin only.'
      });
    }

    next();

  } catch (error) {
    console.error('Admin authorization error:', error);

    res.status(500).json({
      message: 'Server error during authorization'
    });
  }
};

// GET ALL PRODUCTS
app.get('/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    res.status(400).json(error);
  }
});

// GET PRODUCT BY ID
app.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(400).json(error);
  }
});

// ADMIN - ADD PRODUCT
app.post(
  '/products',
  authenticateToken,
  authenticateAdmin,
  async (req, res) => {
    try {
      const product = new Product(req.body);
      await product.save();

      res.status(201).json(product);
    } catch (error) {
      res.status(400).json(error);
    }
  }
);

// ADMIN - UPDATE PRODUCT
app.patch(
  '/products/:id',
  authenticateToken,
  authenticateAdmin,
  async (req, res) => {
    try {
      const updatedProduct = await Product.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );

      if (!updatedProduct) {
        return res.status(404).json({
          message: 'Product not found'
        });
      }

      res.status(200).json(updatedProduct);
    } catch (error) {
      res.status(400).json(error);
    }
  }
);

// ADMIN - DELETE PRODUCT
app.delete(
  '/products/:id',
  authenticateToken,
  authenticateAdmin,
  async (req, res) => {
    try {
      const product = await Product.findByIdAndDelete(req.params.id);

      if (!product) {
        return res.status(404).json({
          message: 'Product not found'
        });
      }

      res.status(200).json({
        message: 'Product deleted successfully'
      });
    } catch (error) {
      res.status(400).json(error);
    }
  }
);

// USER SIGNUP
app.post('/user', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required'
      });
    }

    // Validate name
    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        message: 'Name must contain at least 2 characters'
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeof email !== 'string' || !emailRegex.test(email.trim())) {
      return res.status(400).json({
        message: 'Please enter a valid email address'
      });
    }

    // Validate password
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters'
      });
    }

    // Check duplicate email
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create customer account
    const newUser = new User({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      createdAt: new Date()
    });

    await newUser.save();

    res.status(201).json({
      message: 'Registration successful'
    });

  } catch (error) {
    console.error('Signup error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email is already registered'
      });
    }

    res.status(500).json({
      message: 'Server error during registration'
    });
  }
});

// USER LOGIN
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      });
    }

    const isValidPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!isValidPassword) {
      return res.status(400).json({
        message: 'Invalid credentials'
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role || 'customer'
      },
      secretKey,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      role: user.role || 'customer'
    });

  } catch (error) {
    res.status(400).json(error);
  }
});

// PROTECTED PRODUCTS
app.get('/protected/products', authenticateToken, async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    res.status(400).json(error);
  }
});

// ADMIN - GET ALL ORDERS
app.get(
  '/admin/orders',
  authenticateToken,
  authenticateAdmin,
  async (req, res) => {
    try {
      const orders = await Order.find()
        .sort({ createdAt: -1 });

      res.status(200).json(orders);
    } catch (error) {
      res.status(500).json({
        message: 'Failed to fetch all orders'
      });
    }
  }
);

// ADMIN - UPDATE ORDER STATUS
app.patch(
  '/admin/orders/:id/status',
  authenticateToken,
  authenticateAdmin,
  async (req, res) => {
    try {
      const allowedStatuses = [
        'Pending',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled'
      ];

      const { status } = req.body;

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: 'Invalid order status'
        });
      }

      const updatedOrder = await Order.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
      );

      if (!updatedOrder) {
        return res.status(404).json({
          message: 'Order not found'
        });
      }

      res.status(200).json({
        message: 'Order status updated successfully',
        order: updatedOrder
      });
    } catch (error) {
      res.status(500).json({
        message: 'Failed to update order status'
      });
    }
  }
);

// CUSTOMER - GET MY ORDERS
app.get('/orders/my-orders', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.userId
    }).sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch orders'
    });
  }
});

// CUSTOMER - PLACE ORDER
app.post('/orders', authenticateToken, async (req, res) => {
  try {
    const { customer, items } = req.body;
    const userId = req.user.userId;

    const requiredFields = [
      'name', 'email', 'phone', 'address', 'city', 'pincode'
    ];

    if (
      !customer ||
      requiredFields.some(field =>
        typeof customer[field] !== 'string' ||
        !customer[field].trim()
      )
    ) {
      return res.status(400).json({
        message: 'Please provide all customer details'
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: 'Your cart is empty'
      });
    }

    let orderItems = [];
    let totalPrice = 0;

    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.productId) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        return res.status(400).json({
          message: 'Invalid product or quantity'
        });
      }

      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          message: 'Product not found'
        });
      }

      const quantity = Number(item.quantity);
      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          message: 'Invalid product price'
        });
      }

      orderItems.push({
        productId: product._id,
        name: product.name,
        price,
        quantity
      });

      totalPrice += price * quantity;
    }

    const newOrder = new Order({
      userId,
      customer,
      items: orderItems,
      totalPrice
    });

    await newOrder.save();

    res.status(201).json({
      message: 'Order placed successfully',
      orderId: newOrder._id,
      totalPrice: newOrder.totalPrice
    });

  } catch (error) {
    console.error('Order error:', error);

    res.status(500).json({
      message: 'Failed to place order'
    });
  }
});

app.listen(port, () => {
  console.log('Server started');
});