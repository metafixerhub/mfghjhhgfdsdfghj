import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import LiquidNav from './components/LiquidNav.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Explore from './pages/Explore.jsx';
import Product from './pages/Product.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Payment from './pages/Payment.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import Admin from './pages/Admin.jsx';
import CreateProduct from './pages/CreateProduct.jsx';
import QATesting from './pages/QATesting.jsx';
import DatabaseMonitor from './pages/DatabaseMonitor.jsx';
import WebsiteManagement from './pages/WebsiteManagement.jsx';
import Customers from './pages/Customers.jsx';
import Categories from './pages/Categories.jsx';
import Search from './pages/Search.jsx';
import AdminOrders from './pages/AdminOrders.jsx';
import Contact from './pages/Contact.jsx';
import FAQ from './pages/FAQ.jsx';
import Refund from './pages/Refund.jsx';
import Privacy from './pages/Privacy.jsx';
import Terms from './pages/Terms.jsx';
import About from './pages/About.jsx';
import Help from './pages/Help.jsx';
import Free from './pages/Free.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';

function GoogleCallback() {
  const { handleGoogleCallback } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    (async () => {
      try {
        await handleGoogleCallback();
      } catch (_) {}
      navigate('/');
    })();
  }, [handleGoogleCallback, navigate]);
  return <div className="section"><div className="container"><p>Signing in with Google...</p></div></div>;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <LiquidNav />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/product" element={<Product />} />
            <Route path="/productdetail" element={<ProductDetail />} />
            <Route path="/search" element={<Search />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/ordersuccess" element={<OrderSuccess />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/create-product" element={<CreateProduct />} />
            <Route path="/admin/qa" element={<QATesting />} />
            <Route path="/admin/db-monitor" element={<DatabaseMonitor />} />
            <Route path="/admin/website" element={<WebsiteManagement />} />
            <Route path="/admin/customers" element={<Customers />} />
            <Route path="/admin/categories" element={<Categories />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/refund" element={<Refund />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/about" element={<About />} />
            <Route path="/help" element={<Help />} />
            <Route path="/free" element={<Free />} />
            <Route path="/auth/google/callback" element={<GoogleCallback />} />
          </Routes>
        </main>
        <Footer />
      </CartProvider>
    </AuthProvider>
  );
}
