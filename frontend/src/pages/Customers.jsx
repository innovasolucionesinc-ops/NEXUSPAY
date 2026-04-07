import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  Search, 
  Mail, 
  Phone, 
  TrendingUp,
  MessageCircle,
  Clock,
  Loader2
} from 'lucide-react';
import './Customers.css';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchCustomers = async () => {
    setLoading(true);
    const token = localStorage.getItem('adminToken');
    try {
      const res = await axios.get('https://dgsoglobal.online/api/customers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = (customers || []).filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );

  return (
    <div className="v0-dashboard">
      <div className="dashboard-header" style={{ marginBottom: '32px' }}>
        <h1>Base de Clientes</h1>
        <p>Acompanhe todos os utilizadores que interagiram com seus funis.</p>
      </div>

      <div className="filter-bar" style={{ marginBottom: '24px' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input 
            type="text" 
            placeholder="Pesquisar por nome ou telefone..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="v0-input-search"
          />
        </div>
      </div>

      <div className="v0-card">
        {loading ? (
          <div className="v0-loading">A processar dados dos clientes...</div>
        ) : (
          <table className="v0-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Contacto (M-Pesa)</th>
                <th>Pedidos</th>
                <th>Total Gasto</th>
                <th>Última Atividade</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length > 0 ? filteredCustomers.map((c, i) => (
                <tr key={i}>
                  <td>
                    <div className="customer-cell">
                      <div className="avatar-mini">{c.name.charAt(0).toUpperCase()}</div>
                      <div className="customer-info">
                        <span className="font-semibold">{c.name}</span>
                        <span className="status-label">Cliente Ativo</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="phone-cell">
                      <Phone size={14} className="text-slate-400" />
                      <span>{c.phone}</span>
                    </div>
                  </td>
                  <td>
                    <div className="badge-light">{c.orders_count} pedidos</div>
                  </td>
                  <td className="font-semibold text-emerald-600">
                    MTn {parseFloat(c.total_spent).toFixed(2)}
                  </td>
                  <td>
                    <div className="activity-cell">
                      <Clock size={14} className="text-slate-400" />
                      <span>{new Date(c.last_purchase).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="action-btns">
                      <a href={`https://wa.me/${c.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="btn-icon whatsapp" title="Enviar WhatsApp">
                        <MessageCircle size={16} />
                      </a>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-500">
                    Ainda não possui clientes registados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
