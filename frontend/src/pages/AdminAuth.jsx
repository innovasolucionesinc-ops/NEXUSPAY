import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Mail, Lock } from 'lucide-react';
import './AdminAuth.css';

function AdminAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post('https://dgsoglobal.online/api/auth/login', {
        email,
        password
      });

      if (res.data.token) {
        localStorage.setItem('adminToken', res.data.token);
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError('Credenciais inválidas. Verifique os seus dados.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nx-auth-wrapper">
      <div className="nx-auth-card">
        {/* Left Side (Banner) */}
        <div className="nx-auth-banner">
          <div className="nx-auth-logo">
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M 25 75 C 10 75, 10 30, 30 25 C 45 20, 50 40, 55 50 C 65 70, 75 75, 85 65 C 95 55, 90 20, 70 25" stroke="url(#nx_grad_auth)" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="32" cy="35" r="4" stroke="#a855f7" strokeWidth="2" fill="none"/>
              <line x1="34" y1="38" x2="48" y2="52" stroke="#a855f7" strokeWidth="2"/>
              <circle cx="50" cy="54" r="4" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
              
              <circle cx="72" cy="55" r="4" stroke="#c084fc" strokeWidth="2" fill="none"/>
              <line x1="70" y1="52" x2="60" y2="42" stroke="#c084fc" strokeWidth="2"/>
              <circle cx="58" cy="40" r="4" stroke="#c084fc" strokeWidth="2" fill="none"/>
              <defs>
                <linearGradient id="nx_grad_auth" x1="10" y1="20" x2="90" y2="80" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#a855f7" />
                  <stop offset="0.5" stopColor="#8b5cf6" />
                  <stop offset="1" stopColor="#c084fc" />
                </linearGradient>
              </defs>
            </svg>
            <span>NEXUS PAY</span>
          </div>

          <h1 className="nx-auth-title">Pagamentos rápidos, negócios seguros, futuro garantido.</h1>
          <h2 className="nx-auth-subtitle">O futuro dos pagamentos em Moçambique</h2>
          <p className="nx-auth-desc">
            Rápido, seguro e sem burocracia. Com M-Pesa e E-Mola, sua empresa recebe pagamentos instantâneos, impulsiona vendas e cresce sem limites. Chega de barreiras financeiras — agora, você tem o controle. Junte-se à revolução digital e transforme seu negócio hoje!
          </p>
        </div>

        {/* Right Side (Form) */}
        <div className="nx-auth-form-container">
          <div className="nx-auth-form-header">
            Transforme seu negócio hoje!
          </div>

          <form onSubmit={handleLogin} className="nx-auth-form">
            {error && <div className="nx-auth-error">{error}</div>}

            <div className="nx-form-group">
              <label>Email</label>
              <div className="nx-input-wrapper">
                <input 
                  type="email" 
                  placeholder="Insira seu email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail className="nx-input-icon" size={20} />
              </div>
            </div>

            <div className="nx-form-group">
              <label>Password</label>
              <div className="nx-input-wrapper">
                <input 
                  type="password" 
                  placeholder="Insira sua palavra-passe" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Lock className="nx-input-icon" size={20} />
              </div>
            </div>

            <div className="nx-auth-actions">
              <label className="nx-checkbox-label">
                <input type="checkbox" />
                <span>Lembrar</span>
              </label>
              <a href="#" className="nx-forgot-link">Esqueceu sua senha?</a>
            </div>

            <button type="submit" className="nx-submit-btn" disabled={loading}>
              {loading ? 'A verificar...' : 'Entrar'}
            </button>
          </form>

          <div className="nx-auth-footer">
            Não tem uma conta? <a href="#">Registar-me</a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminAuth;
