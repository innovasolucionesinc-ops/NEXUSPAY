import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Checkout from './pages/Checkout';
import AdminAuth from './pages/AdminAuth';
import AdminDashboard from './pages/AdminDashboard';
import AdminLayout from './components/AdminLayout';
import Orders from './pages/Orders';
import Products from './pages/Products';
import Pixels from './pages/Pixels';
import Funnels from './pages/Funnels';
import Customers from './pages/Customers';
import Integrations from './pages/Integrations';
import Upsell from './pages/Upsell';
import CheckoutBuilder from './pages/CheckoutBuilder';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AdminAuth />} />
        <Route path="/checkout/:slug" element={<Checkout />} />
        <Route path="/checkout/:id/:slug" element={<Checkout />} />
        
        {/* Admin Section */}
        <Route path="/admin">
           <Route index element={<AdminAuth />} />
           <Route element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="orders" element={<Orders />} />
              <Route path="customers" element={<Customers />} />
              <Route path="products" element={<Products />} />
              <Route path="funnels" element={<Funnels />} />
              <Route path="pixels" element={<Pixels />} />
              <Route path="integrations" element={<Integrations />} />
              <Route path="upsell" element={<Upsell />} />
              <Route path="checkout-builder" element={<CheckoutBuilder />} />
           </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
