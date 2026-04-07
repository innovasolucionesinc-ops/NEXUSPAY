import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  GitBranch, 
  ShoppingCart, 
  Users, 
  Crosshair, 
  LogOut,
  User,
  Zap,
  Plug,
  ArrowUpCircle,
  CreditCard,
  Sun,
  Moon
} from 'lucide-react';
import './AdminLayout.css';

import { useState, useEffect } from 'react';

function AdminLayout() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem('nx_theme');
    if (savedTheme === 'light') {
      document.body.classList.add('light-mode');
      setDarkMode(false);
    } else {
      document.body.classList.remove('light-mode');
      setDarkMode(true);
    }
  }, []);

  const toggleTheme = () => {
    if (darkMode) {
      document.body.classList.add('light-mode');
      localStorage.setItem('nx_theme', 'light');
      setDarkMode(false);
    } else {
      document.body.classList.remove('light-mode');
      localStorage.setItem('nx_theme', 'dark');
      setDarkMode(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  return (
    <div className="nx-layout">
      <aside className="nx-sidebar">
        <div className="nx-sidebar-header">
          <div className="nx-logo-wrapper" style={{background: 'transparent', boxShadow: 'none', width: 'auto', height: 'auto', overflow: 'visible'}}>
            <svg width="42" height="42" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{filter: 'drop-shadow(0 0 8px rgba(168, 85, 247, 0.4))'}}>
              <path d="M 25 75 C 10 75, 10 30, 30 25 C 45 20, 50 40, 55 50 C 65 70, 75 75, 85 65 C 95 55, 90 20, 70 25" stroke="url(#nx_grad)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="32" cy="35" r="3.5" stroke="white" strokeWidth="1.5" fill="none"/>
              <line x1="34" y1="38" x2="48" y2="52" stroke="white" strokeWidth="1.5"/>
              <circle cx="50" cy="54" r="3.5" stroke="white" strokeWidth="1.5" fill="none"/>
              
              <circle cx="72" cy="55" r="3.5" stroke="white" strokeWidth="1.5" fill="none"/>
              <line x1="70" y1="52" x2="60" y2="42" stroke="white" strokeWidth="1.5"/>
              <circle cx="58" cy="40" r="3.5" stroke="white" strokeWidth="1.5" fill="none"/>
              <defs>
                <linearGradient id="nx_grad" x1="10" y1="20" x2="90" y2="80" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#a855f7" />
                  <stop offset="0.5" stopColor="#8b5cf6" />
                  <stop offset="1" stopColor="#c084fc" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h2>NEXUS Pay</h2>
        </div>
        
        <nav className="nx-sidebar-nav">
          <div className="nx-nav-group-title">Menu Principal</div>
          <NavLink to="/admin/dashboard" end className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <Package size={19} />
            <span>Produtos</span>
          </NavLink>
          <NavLink to="/admin/funnels" className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <GitBranch size={19} />
            <span>Funis</span>
          </NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <ShoppingCart size={19} />
            <span>Pedidos</span>
          </NavLink>
          <NavLink to="/admin/upsell" className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <ArrowUpCircle size={19} />
            <span>Upsell & Bump</span>
          </NavLink>
          
          <div className="nx-nav-group-title">Personalização</div>
          <NavLink to="/admin/checkout-builder" className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <CreditCard size={19} />
            <span>Checkout</span>
          </NavLink>

          <div className="nx-nav-group-title">Gestão</div>
          <NavLink to="/admin/customers" className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <Users size={19} />
            <span>Clientes</span>
          </NavLink>
          <NavLink to="/admin/pixels" className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <Crosshair size={19} />
            <span>Meta Pixels</span>
          </NavLink>
          <NavLink to="/admin/integrations" className={({ isActive }) => `nx-nav-item ${isActive ? 'active' : ''}`}>
            <Plug size={19} />
            <span>Integrações</span>
          </NavLink>
        </nav>

        <div className="nx-sidebar-footer">
          <div className="nx-profile">
            <div className="nx-profile-icon"><User size={16} /></div>
            <span className="nx-profile-name">Admin</span>
          </div>
          <button onClick={toggleTheme} className="nx-logout-btn" style={{ color: darkMode ? '#94a3b8' : '#6366f1' }}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span>{darkMode ? 'Modo Claro' : 'Modo Escuro'}</span>
          </button>
          <button onClick={handleLogout} className="nx-logout-btn">
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      <main className="nx-main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
