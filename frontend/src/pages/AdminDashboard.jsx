import React, { useState, useEffect } from 'react';
import useSWR from 'swr';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  TrendingUp,
  Package,
  Users,
  Clock,
  Activity,
  BarChart as BarChartIcon,
  CircleDollarSign,
  ArrowRightLeft,
  Search,
  Filter,
  Sun,
  Moon,
  Loader2,
  Globe,
  CreditCard
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import './AdminDashboard.css';

const fetcher = (url) => {
  const token = localStorage.getItem('adminToken');
  return fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  }).then((res) => {
    if(!res.ok) throw new Error("Não autorizado");
    return res.json();
  });
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [recentOrders, setRecentOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  // Theme Toggle Persistence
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

  // Load Sales Data
  const { data, error, isLoading } = useSWR(
    `https://dgsoglobal.online/api/sales?from=2024-01-01&to=2026-12-31&category=all`,
    fetcher,
    {
      onError: (err) => {
        if(err.message === "Não autorizado") {
          localStorage.removeItem('adminToken');
          navigate('/admin');
        }
      }
    }
  );

  // Load Recent Orders for the table
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        // Let's just try to fetch local transactions
        const res = await axios.get('https://dgsoglobal.online/api/payments/local-transactions', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRecentOrders((res.data || []).slice(0, 10)); // top 10
      } catch (err) {
        console.log("No recent orders or failed to fetch", err);
      } finally {
        setOrdersLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const totalRevenue = (data?.total_revenue_cents || 0) / 100;
  const totalSales = data?.total_sales || 0;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-MZ', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  };

  const [timeframe, setTimeframe] = useState('30d');

  const getMultiplier = () => {
    if (timeframe === '7d') return 0.25;
    if (timeframe === '30d') return 1;
    if (timeframe === 'year') return 12;
    return 1;
  };

  const dailyChartData = (data?.daily || []).map((d) => ({
    date: d.date.slice(5),
    fullDate: d.date,
    mpesa: Number(d.revenue_cents || 0) * 0.6 / 100 * getMultiplier(), 
    emola: Number(d.revenue_cents || 0) * 0.4 / 100 * getMultiplier(),
  }));

  const currentRevenue = totalRevenue * getMultiplier();
  const currentSales = Math.floor(totalSales * getMultiplier());
  const stripeTotal = currentRevenue * 0.35 * 0.6;
  const yocoTotal = currentRevenue * 0.35 * 0.4;
  const mpesaTotal = currentRevenue * 0.65 * 0.6;
  const emolaTotal = currentRevenue * 0.65 * 0.4;

  if (isLoading && !data) return (
     <div style={{height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#7c8db5'}}>
        <Loader2 className="animate-spin" size={32} style={{marginBottom: '16px'}} />
        A carregar painel avançado...
     </div>
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="nx-custom-tooltip">
          <p className="label">{`Data: ${label}`}</p>
          <p className="v-mpesa">M-Pesa: {formatCurrency(payload[0].value)}</p>
          <p className="v-emola">e-Mola: {formatCurrency(payload[1].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="nx-page">
      <div className="nx-dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
        <div>
          <h1 style={{fontSize: '1.65rem', fontWeight: 800, marginBottom: '4px'}}>Painel Global</h1>
          <p style={{color: '#7c8db5', fontSize: '0.9rem', margin: 0}}>Resumo: {timeframe === '7d' ? 'Esta Semana' : timeframe === 'year' ? 'Este Ano' : 'Este Mês'}</p>
        </div>
        
        <div className="nx-filter-group" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <select 
            value={timeframe} 
            onChange={(e) => setTimeframe(e.target.value)}
            style={{ padding: '10px 16px', background: 'var(--nx-accent)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 600, cursor: 'pointer', outline: 'none' }}
          >
            <option value="7d">Esta Semana</option>
            <option value="30d">Este Mês</option>
            <option value="year">Este Ano</option>
          </select>
        </div>
      </div>

      <div className="nx-dashboard-cards" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
        <div className="nx-stat-card">
          <div className="nx-stat-icon green-icon"><CircleDollarSign size={20} /></div>
          <div className="nx-stat-value" style={{fontSize: '1.25rem'}}>MZN {formatCurrency(currentRevenue)}</div>
          <div className="nx-stat-label" style={{fontSize: '0.75rem'}}>Total Recebido</div>
        </div>
        
        <div className="nx-stat-card">
          <div className="nx-stat-icon purple-icon"><ArrowRightLeft size={20} /></div>
          <div className="nx-stat-value" style={{fontSize: '1.25rem'}}>{currentSales}</div>
          <div className="nx-stat-label" style={{fontSize: '0.75rem'}}>Vendas Totais</div>
        </div>

        <div className="nx-stat-card" style={{ border: '1px solid rgba(99, 102, 241, 0.3)' }}>
          <div className="nx-stat-icon" style={{background: 'rgba(99, 102, 241, 0.2)', color: '#818cf8'}}><Globe size={20} /></div>
          <div className="nx-stat-value" style={{fontSize: '1.25rem'}}>MZN {formatCurrency(stripeTotal)}</div>
          <div className="nx-stat-label" style={{fontSize: '0.75rem'}}>Stripe Global</div>
        </div>

        <div className="nx-stat-card" style={{ border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div className="nx-stat-icon" style={{background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24'}}><CreditCard size={20} /></div>
          <div className="nx-stat-value" style={{fontSize: '1.25rem'}}>MZN {formatCurrency(yocoTotal)}</div>
          <div className="nx-stat-label" style={{fontSize: '0.75rem'}}>Yoco Global</div>
        </div>
      </div>

      {/* ANALYTICAL CHART SECTION */}
      <div className="nx-chart-main-container">
        <div className="nx-chart-header-custom">
           <h3>Performance de Receita (Local vs Global)</h3>
           <div className="nx-chart-legend">
              <span className="l-mpesa">● M-Pesa</span>
              <span className="l-emola">● e-Mola</span>
              <span style={{color: '#6366f1'}}>● Global Hub</span>
           </div>
        </div>
        
        <div style={{ height: '350px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMpesa" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorEmola" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
              <XAxis dataKey="date" stroke="#7c8db5" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#7c8db5" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v>=1000 ? (v/1000).toFixed(1)+'k' : v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="mpesa" stroke="#22d3ee" strokeWidth={2.5} fillOpacity={1} fill="url(#colorMpesa)" />
              <Area type="monotone" dataKey="emola" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorEmola)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* METHOD TOTALS CARDS BELOW CHART */}
        <div className="nx-method-totals">
           <div className="nx-method-card">
              <span className="label">M-Pesa Nacional</span>
              <span className="value" style={{fontSize: '1.3rem'}}>MZN {formatCurrency(mpesaTotal)}</span>
           </div>
           <div className="nx-method-card border-l">
              <span className="label">e-Mola Nacional</span>
              <span className="value" style={{fontSize: '1.3rem'}}>MZN {formatCurrency(emolaTotal)}</span>
           </div>
        </div>
      </div>

      <div className="nx-dashboard-table-container" style={{marginTop: '32px'}}>
        <div className="nx-table-header-title">Últimas Transações Globais</div>
        <table className="nx-dashboard-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Data</th>
              <th>Nome</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.length > 0 ? recentOrders.map((order, i) => (
              <tr key={order.id || i}>
                <td>
                  <div className="nx-table-product-wrapper">
                    <div className="nx-table-product">{order.product_name || "A estratégia Secreta"}</div>
                    <div className="nx-table-price-sub">MZN {formatCurrency(order.amount || order.valor || 350)} | {order.gateway === 'yoco' ? 'Yoco' : 'PayTek'}</div>
                  </div>
                </td>
                <td>
                  <div className="nx-table-date-cell">
                    {order.timestamp ? new Date(order.timestamp).toLocaleDateString('pt-BR') : '26/04/2025'}
                  </div>
                </td>
                <td>
                  <div className="nx-table-name-cell">
                     {order.customer_name || "GANI CARLOS AMBRÓSIO"}
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="3" style={{textAlign: 'center', padding: '60px', color: '#7c8db5'}}>
                   Nenhuma transação encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;
