import React, { useState, useEffect } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate
} from 'react-router-dom'

import Home from './components/Home'
import Login from './components/Login'
import Products from './components/Products'
import Signup from './components/Signup'
import Cart from './components/Cart'
import Checkout from './components/Checkout'
import OrderHistory from './components/OrderHistory'
import AdminDashboard from './components/AdminDashboard'

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem('token')
  )

  const [userRole, setUserRole] = useState(
    () => localStorage.getItem('role')
  )

  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('producthub-cart')
    return savedCart ? JSON.parse(savedCart) : []
  })

  useEffect(() => {
    localStorage.setItem('producthub-cart', JSON.stringify(cart))
  }, [cart])

  const handleLogin = (role) => {
    setIsAuthenticated(true)
    setUserRole(role)
    localStorage.setItem('role', role)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    setIsAuthenticated(false)
    setUserRole(null)
  }

  return (
    <Router>
      <nav className='navbar navbar-expand-lg navbar-dark bg-dark'>
        <div className="container-fluid">
          <ul className='navbar-nav'>

            <li className='nav-item'>
              <Link className='nav-link' to="/">Home</Link>
            </li>

            <li className='nav-item'>
              <Link className='nav-link' to="/products">Products</Link>
            </li>

            <li className='nav-item'>
              <Link className='nav-link' to="/cart">
                Cart ({cart.reduce((total, item) => total + item.quantity, 0)})
              </Link>
            </li>

            {isAuthenticated && (
              <li className='nav-item'>
                <Link className='nav-link' to="/orders">
                  Order History
                </Link>
              </li>
            )}

            {isAuthenticated && userRole === 'admin' && (
              <li className='nav-item'>
                <Link className='nav-link' to="/admin">
                  Admin Dashboard
                </Link>
              </li>
            )}

            <li className='nav-item'>
              {!isAuthenticated ? (
                <Link className='nav-link' to="/login">Login</Link>
              ) : (
                <button onClick={handleLogout} className='nav-link'>
                  Logout
                </button>
              )}
            </li>

            <li className='nav-item'>
              <Link className='nav-link' to="/signup">Signup</Link>
            </li>

          </ul>
        </div>
      </nav>

      <Routes>
        <Route path='/' element={<Home />} />

        <Route
          path='/login'
          element={<Login onLogin={handleLogin} />}
        />

        <Route path='/signup' element={<Signup />} />

        <Route path='/products' element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <Products cart={cart} setCart={setCart} />
          </ProtectedRoute>
        } />

        <Route path='/cart' element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <Cart cart={cart} setCart={setCart} />
          </ProtectedRoute>
        } />

        <Route path='/checkout' element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <Checkout cart={cart} setCart={setCart} />
          </ProtectedRoute>
        } />

        <Route path='/orders' element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <OrderHistory />
          </ProtectedRoute>
        } />

        <Route path='/admin' element={
          <AdminRoute
            isAuthenticated={isAuthenticated}
            userRole={userRole}
          >
            <AdminDashboard />
          </AdminRoute>
        } />

      </Routes>
    </Router>
  )
}

function ProtectedRoute({ isAuthenticated, children }) {
  return isAuthenticated ? children : <Navigate to="/login" />
}

function AdminRoute({ isAuthenticated, userRole, children }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }

  return userRole === 'admin'
    ? children
    : <Navigate to="/products" />
}

export default App