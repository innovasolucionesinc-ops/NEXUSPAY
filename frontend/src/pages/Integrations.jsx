import React, { useState, useEffect } from 'react';
import { Plug, CheckCircle, ChevronRight, X, AlertCircle } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'https://dgsoglobal.online/api';

// Mapeamento dos campos de cada provider para as chaves do backend
const FIELD_MAP = {
  e2payments: {
    client_id: 'e2payments_client_id',
    client_secret: 'e2payments_client_secret',
    wallet_id_mpesa: 'e2payments_wallet_id_mpesa',
    wallet_id_emola: 'e2payments_wallet_id_emola'
  },
  paytek: { api_key: 'paytek_api_key' },
  yoco: { secret_key: 'yoco_secret_key', public_key: 'yoco_public_key' },
  payfast: { merchant_id: 'payfast_merchant_id', merchant_key: 'payfast_merchant_key' },
  stripe: { secret_key: 'stripe_secret_key', publishable_key: 'stripe_publishable_key' },
  utmify: { pixel_id: 'utmify_pixel_id', api_token: 'utmify_api_token' },
  pushcut: { webhook_url: 'pushcut_webhook_url', api_key: 'pushcut_api_key' }
};

export default function Integrations() {
  const [activeModal, setActiveModal] = useState(null);
  const [configs, setConfigs] = useState({
     e2payments: { client_id: '', client_secret: '', wallet_id_mpesa: '', wallet_id_emola: '' },
     paytek: { api_key: '' },
     yoco: { secret_key: '', public_key: '' },
     payfast: { merchant_id: '', merchant_key: '' },
     stripe: { secret_key: '', publishable_key: '' },
     utmify: { pixel_id: '', api_token: '' },
     pushcut: { webhook_url: '', api_key: '' }
  });
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Carregar settings do backend ao abrir
  useEffect(() => {
    const token = localStorage.getItem('nexus_token');
    fetch(`${API_BASE}/settings`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        setConfigs({
          e2payments: {
            client_id: data.e2payments_client_id || '',
            client_secret: data.e2payments_client_secret || '',
            wallet_id_mpesa: data.e2payments_wallet_id_mpesa || '',
            wallet_id_emola: data.e2payments_wallet_id_emola || ''
          },
          paytek: { api_key: data.paytek_api_key || '' },
          yoco: { secret_key: data.yoco_secret_key || '', public_key: data.yoco_public_key || '' },
          payfast: { merchant_id: data.payfast_merchant_id || '', merchant_key: data.payfast_merchant_key || '' },
          stripe: { secret_key: data.stripe_secret_key || '', publishable_key: data.stripe_publishable_key || '' },
          utmify: { pixel_id: data.utmify_pixel_id || '', api_token: data.utmify_api_token || '' },
          pushcut: { webhook_url: data.pushcut_webhook_url || '', api_key: data.pushcut_api_key || '' }
        });
      })
      .catch(() => {});
  }, []);

  const gatewaysMoz = [
    { id: 'e2payments', name: 'E2Payments', desc: 'M-Pesa e E-Mola para Moçambique.', color: '#16a34a' },
    { id: 'paytek', name: 'PayTek', desc: 'Processamento de cartões e redes locais.', color: '#2563eb' }
  ];

  const gatewaysInt = [
    { id: 'yoco', name: 'Yoco', desc: 'Pagamentos rápidos na África do Sul.', color: '#4f46e5' },
    { id: 'payfast', name: 'PayFast', desc: 'Gateway principal África do Sul.', color: '#ea580c' },
    { id: 'stripe', name: 'Stripe', desc: 'Pagamentos globais (Cartões, Apple Pay).', color: '#6366f1' }
  ];

  const tools = [
    { id: 'utmify', name: 'Utmify', desc: 'Rastreamento avançado e tracking de conversões.', color: '#0ea5e9' },
    { id: 'pushcut', name: 'Pushcut', desc: 'Notificações push ricas no telemóvel.', color: '#db2777' }
  ];

  const handleSave = async () => {
    if (!activeModal) return;
    setLoading(true);
    setErrorMsg('');

    // Converter campos do provider para chaves do backend
    const provider = activeModal;
    const fieldMap = FIELD_MAP[provider] || {};
    const body = {};
    Object.entries(configs[provider]).forEach(([fieldKey, value]) => {
      const backendKey = fieldMap[fieldKey];
      if (backendKey) body[backendKey] = value;
    });

    try {
      const token = localStorage.getItem('nexus_token');
      const res = await fetch(`${API_BASE}/settings/integrations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao guardar');
      setSuccessMsg(data.message || 'Integração guardada com sucesso!');
      setTimeout(() => setSuccessMsg(''), 4000);
      setActiveModal(null);
    } catch (err) {
      setErrorMsg(err.message || 'Falha ao guardar integração.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (provider, key, val) => {
    setConfigs(prev => ({ ...prev, [provider]: { ...prev[provider], [key]: val } }));
  };

  // Labels mais legíveis para cada campo
  const getLabel = (provider, field) => {
    const labels = {
      e2payments: { client_id: 'Client ID', client_secret: 'Client Secret', wallet_id_mpesa: 'Wallet ID (M-Pesa)', wallet_id_emola: 'Wallet ID (E-Mola)' },
      paytek: { api_key: 'API Key' },
      yoco: { secret_key: 'Secret Key', public_key: 'Public Key' },
      payfast: { merchant_id: 'Merchant ID', merchant_key: 'Merchant Key' },
      stripe: { secret_key: 'Secret Key', publishable_key: 'Publishable Key' },
      utmify: { pixel_id: 'Pixel ID', api_token: 'API Token' },
      pushcut: { webhook_url: 'Webhook URL', api_key: 'API Key' }
    };
    return labels[provider]?.[field] || field.replace(/_/g, ' ').toUpperCase();
  };

  const renderModal = () => {
    if(!activeModal) return null;
    const provider = activeModal;
    const fields = Object.keys(configs[provider]);
    const providerName = provider === 'e2payments' ? 'M-Pesa / E-Mola Tech' : provider.charAt(0).toUpperCase() + provider.slice(1);

    const handleTest = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const token = localStorage.getItem('nexus_token');
        const res = await fetch(`${API_BASE}/settings/test-credentials`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setSuccessMsg("Integração conectada com sucesso!");
          setTimeout(() => setSuccessMsg(''), 4000);
        } else {
          throw new Error(data.message);
        }
      } catch (err) {
        setErrorMsg("Credenciais inválidas ou incompatíveis com o servidor.");
      } finally {
        setLoading(false);
      }
    };

    const handleTestYoco = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const token = localStorage.getItem('nexus_token');
        const res = await fetch(`${API_BASE}/settings/test-yoco`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setSuccessMsg("Yoco conectada com sucesso!");
          setTimeout(() => setSuccessMsg(''), 4000);
        } else {
          throw new Error(data.message);
        }
      } catch (err) {
        setErrorMsg("Chave Yoco inválida ou erro de conexão.");
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="nx-modal-overlay">
        <div className="nx-modal">
          <div className="nx-modal-header">
            <h3>Configurar {providerName}</h3>
            <button className="nx-close-btn" onClick={() => setActiveModal(null)}><X size={18} /></button>
          </div>
          
          {errorMsg && (
            <div style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
              <AlertCircle size={16} /> {errorMsg}
            </div>
          )}

          <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
            {fields.map(f => (
               <div className="nx-form-group" key={f} style={{marginBottom: 0}}>
                 <label>{getLabel(provider, f)}</label>
                 <input 
                   type={f.includes('secret') || f.includes('key') ? 'password' : 'text'}
                   placeholder={`Insira ${getLabel(provider, f)}`} 
                   value={configs[provider][f]}
                   onChange={(e) => handleChange(provider, f, e.target.value)}
                   style={{width: '100%', padding: '12px 16px', background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.1)', borderRadius: '8px', color: '#fff'}}
                 />
               </div>
            ))}
          </div>

          <div className="nx-modal-footer" style={{ justifyContent: 'space-between' }}>
             <div>
                {provider === 'e2payments' && (
                  <button className="nx-btn-outline" onClick={handleTest} disabled={loading} style={{ borderColor: '#22c55e', color: '#22c55e' }}>
                    {loading ? 'A testar...' : 'Testar Conexão'}
                  </button>
                )}
                {provider === 'yoco' && (
                  <button className="nx-btn-outline" onClick={handleTestYoco} disabled={loading} style={{ borderColor: '#4f46e5', color: '#4f46e5' }}>
                    {loading ? 'A testar...' : 'Testar Conexão Yoco'}
                  </button>
                )}
             </div>
             <div style={{ display: 'flex', gap: '12px' }}>
                <button className="nx-btn-outline" onClick={() => setActiveModal(null)}>Cancelar</button>
                <button className="nx-btn-primary" onClick={handleSave} disabled={loading}>
                    {loading ? 'A guardar...' : 'Guardar Alterações'}
                </button>
             </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="nx-page">
      <div className="nx-page-header">
        <h1 style={{fontSize: '1.65rem', fontWeight: 800, color: '#ffffff', marginBottom: '4px'}}>Integrações</h1>
        <p style={{color: '#7c8db5', fontSize: '0.9rem', margin: 0}}>Conecte as suas plataformas de pagamento e ferramentas essenciais</p>
      </div>

      {successMsg && (
        <div style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', padding: '16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid rgba(34, 197, 94, 0.2)', display: 'flex', alignItems: 'center', gap: '10px' }}>
           <CheckCircle size={20} /> {successMsg}
        </div>
      )}

      {/* Moçambique */}
      <h3 style={{color: '#a0aec0', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', marginTop: '32px'}}>🇲🇿 Gateways Nacionais (Moçambique)</h3>
      <div className="nx-dashboard-cards" style={{ marginBottom: '24px' }}>
        {gatewaysMoz.map(g => (
           <div className="nx-stat-card" key={g.id} style={{ display: 'flex', padding: '20px', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setActiveModal(g.id)}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${g.color}15`, color: g.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   <Plug size={24} />
                </div>
                <div>
                   <h4 style={{ color: '#fff', fontSize: '1.05rem', margin: '0 0 4px 0', fontWeight: 600 }}>{g.name}</h4>
                   <p style={{ color: '#7c8db5', fontSize: '0.85rem', margin: 0 }}>{g.desc}</p>
                </div>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
               {configs[g.id] && Object.values(configs[g.id]).some(v => v) && (
                 <span style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: '0.75rem', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>Ativo</span>
               )}
               <ChevronRight color="#4a5578" />
             </div>
           </div>
        ))}
      </div>

      {/* Internacional */}
      <h3 style={{color: '#a0aec0', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', marginTop: '32px'}}>🌍 Gateways Internacionais</h3>
      <div className="nx-dashboard-cards" style={{ marginBottom: '24px' }}>
        {gatewaysInt.map(g => (
           <div className="nx-stat-card" key={g.id} style={{ display: 'flex', padding: '20px', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setActiveModal(g.id)}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${g.color}15`, color: g.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   <Plug size={24} />
                </div>
                <div>
                   <h4 style={{ color: '#fff', fontSize: '1.05rem', margin: '0 0 4px 0', fontWeight: 600 }}>{g.name}</h4>
                   <p style={{ color: '#7c8db5', fontSize: '0.85rem', margin: 0 }}>{g.desc}</p>
                </div>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
               {configs[g.id] && Object.values(configs[g.id]).some(v => v) && (
                 <span style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: '0.75rem', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>Ativo</span>
               )}
               <ChevronRight color="#4a5578" />
             </div>
           </div>
        ))}
      </div>

      {/* Tools */}
      <h3 style={{color: '#a0aec0', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', marginTop: '32px'}}>🛠 Rastreio e Notificações</h3>
      <div className="nx-dashboard-cards" style={{ marginBottom: '40px' }}>
        {tools.map(g => (
           <div className="nx-stat-card" key={g.id} style={{ display: 'flex', padding: '20px', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setActiveModal(g.id)}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${g.color}15`, color: g.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   <Plug size={24} />
                </div>
                <div>
                   <h4 style={{ color: '#fff', fontSize: '1.05rem', margin: '0 0 4px 0', fontWeight: 600 }}>{g.name}</h4>
                   <p style={{ color: '#7c8db5', fontSize: '0.85rem', margin: 0 }}>{g.desc}</p>
                </div>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
               {configs[g.id] && Object.values(configs[g.id]).some(v => v) && (
                 <span style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: '0.75rem', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>Ativo</span>
               )}
               <ChevronRight color="#4a5578" />
             </div>
           </div>
        ))}
      </div>

      {renderModal()}
    </div>
  );
}
