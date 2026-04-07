import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RefreshCw, Search } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem('adminToken');
    
    try {
      // Tentar obter dados reais da API E2Payments
      const res = await axios.get('https://dgsoglobal.online/api/payments/transactions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let data = res.data;
      if (data && data.status === 'success' && Array.isArray(data.data)) {
         setOrders(data.data);
      } else if (Array.isArray(data)) {
         setOrders(data);
      } else {
         // Se a API falhar no auth E2, fará fallback local para o que tentámos localmente
         const localRes = await axios.get('https://dgsoglobal.online/api/payments/local-transactions', {
            headers: { Authorization: `Bearer ${token}` }
         });
         setOrders(localRes.data);
         setError("A usar dados locais. Autenticação na API da e2payments (M-Pesa) falhou (verifique as credenciais no servidor).");
      }
    } catch (err) {
      console.log(err);
      // Fallback para as locais
      try {
        const localRes = await axios.get('https://dgsoglobal.online/api/payments/local-transactions', {
            headers: { Authorization: `Bearer ${token}` }
         });
         setOrders(localRes.data || []);
         setError("Mostrar transações locais. O histórico oficial E2Payments requer suporte técnico da e2payments para desbloqueio.");
      } catch (fallbackErr) {
         setError("Erro ao comunicar com o servidor.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(
    (order) => order.phone?.includes(search) || order.reference?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="v0-dashboard">
      <div className="dashboard-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div>
          <h1>Pedidos (Orders)</h1>
          <p>Gerir todas as encomendas concluídas e pendentes via M-Pesa.</p>
        </div>
        <button onClick={fetchOrders} className="btn-outline" style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
          <RefreshCw size={16} /> Atualizar
        </button>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #f87171', color: '#b91c1c', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
          <strong>Aviso:</strong> {error}
        </div>
      )}

      <div className="filter-bar">
        <div className="filter-group" style={{ flex: 1, position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input 
            type="text" 
            placeholder="Pesquisar por telefone ou referência..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '12px 12px 12px 40px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
          />
        </div>
      </div>

      <div className="table-card">
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>Sincronizando transações oficiais...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID / Ref</th>
                <th>Data</th>
                <th>Cliente (Telefone)</th>
                <th className="text-right">Valor</th>
                <th className="text-right">Estado E2Payments</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length > 0 ? filteredOrders.map((order, i) => (
                <tr key={order.id || i}>
                  <td style={{ fontWeight: 500 }}>{order.reference || order.id || 'N/A'}</td>
                  <td>{order.timestamp ? new Date(order.timestamp).toLocaleString() : 'Sem data oficial'}</td>
                  <td>{order.phone || order.client_phone || 'Desconhecido'}</td>
                  <td className="text-right" style={{fontWeight: 600}}>MTn {parseFloat(order.amount || order.valor || 0).toFixed(2)}</td>
                  <td className="text-right">
                    <span style={{ 
                      padding: '4px 10px', 
                      borderRadius: '20px', 
                      fontSize: '0.8rem', 
                      fontWeight: 600,
                      backgroundColor: order.status === 'success' || order.status === 'pending_mpesa' ? '#dcfce7' : '#fee2e2',
                      color: order.status === 'success' || order.status === 'pending_mpesa' ? '#15803d' : '#b91c1c'
                    }}>
                      {order.status === 'pending_mpesa' ? 'Pendente M-Pesa' : (order.status || 'Processado')}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} style={{textAlign: 'center', padding: '40px', color: '#64748b'}}>
                    Nenhum pedido processado.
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
