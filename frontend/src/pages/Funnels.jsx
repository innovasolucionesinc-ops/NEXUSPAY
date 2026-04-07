import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  GitBranch, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  ExternalLink,
  Copy,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import './Funnels.css';

export default function Funnels() {
  const [funnels, setFunnels] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', productId: '', slug: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    const token = localStorage.getItem('adminToken');
    try {
      const [funRes, prodRes] = await Promise.all([
        axios.get('https://dgsoglobal.online/api/funnels', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('https://dgsoglobal.online/api/products', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setFunnels(funRes.data);
      setProducts(prodRes.data);
    } catch (err) {
      setError("Erro ao carregar dados.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (funnel = null) => {
    if (funnel) {
      setIsEditing(true);
      setFormData({ id: funnel.id, name: funnel.name, productId: funnel.productId, slug: funnel.slug });
    } else {
      setIsEditing(false);
      setFormData({ id: null, name: '', productId: '', slug: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.productId) return alert("Selecione um produto.");
    
    setIsSubmitting(true);
    const token = localStorage.getItem('adminToken');
    try {
      if (isEditing) {
        await axios.put(`https://dgsoglobal.online/api/funnels/${formData.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('https://dgsoglobal.online/api/funnels', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert("Erro ao salvar funil.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Deseja excluir este funil?")) return;
    const token = localStorage.getItem('adminToken');
    try {
      await axios.delete(`https://dgsoglobal.online/api/funnels/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      alert("Erro ao excluir funil.");
    }
  };

  const copyToClipboard = (slug) => {
    const url = `${window.location.origin}/checkout/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(slug);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredFunnels = (funnels || []).filter(
    (f) => f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="v0-dashboard">
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1>Funis de Venda</h1>
          <p>Crie links de checkout personalizados para seus produtos.</p>
        </div>
        <button className="v0-btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Novo Funil
        </button>
      </div>

      <div className="filter-bar" style={{ marginBottom: '24px' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input 
            type="text" 
            placeholder="Pesquisar funis..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="v0-input-search"
          />
        </div>
      </div>

      <div className="v0-card">
        {loading ? (
          <div className="v0-loading">Carregando funis...</div>
        ) : (
          <table className="v0-table">
            <thead>
              <tr>
                <th>Nome do Funil</th>
                <th>Produto Associado</th>
                <th>URL Slug</th>
                <th>Status</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredFunnels.length > 0 ? filteredFunnels.map((f) => (
                <tr key={f.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{f.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Criado em {new Date(f.created_at).toLocaleDateString()}</div>
                  </td>
                  <td>{f.productName}</td>
                  <td>
                    <div className="slug-cell">
                      <code>/{f.slug}</code>
                      <button onClick={() => copyToClipboard(f.slug)} className="copy-btn">
                        {copiedId === f.slug ? <CheckCircle2 size={14} color="#10b981" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${f.active ? 'active' : 'inactive'}`}>
                      {f.active ? 'Ativo' : 'Pausado'}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="action-btns">
                      <a href={`/checkout/${f.slug}`} target="_blank" rel="noreferrer" className="btn-icon" title="Ver Checkout">
                        <ExternalLink size={16} />
                      </a>
                      <button onClick={() => handleOpenModal(f)} className="btn-icon" title="Editar">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(f.id)} className="btn-icon delete" title="Excluir">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">
                    Nenhum funil configurado. Clique em "Novo Funil" para começar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="v0-modal-overlay">
          <div className="v0-modal">
            <div className="v0-modal-header">
              <h3>{isEditing ? 'Editar Funil' : 'Novo Funil de Venda'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="close-btn"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="v0-form">
              <div className="v0-form-group">
                <label>Nome Interno do Funil</label>
                <input 
                  type="text" 
                  required 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Tráfego Direto - Facebook"
                />
              </div>
              <div className="v0-form-group">
                <label>Produto para Venda</label>
                <select 
                  required
                  className="v0-select"
                  value={formData.productId} 
                  onChange={(e) => setFormData({...formData, productId: e.target.value})}
                >
                  <option value="">Selecione um produto...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (MTn {p.price})</option>
                  ))}
                </select>
              </div>
              <div className="v0-form-group">
                <label>URL Slug (Personalizado)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#94a3b8' }}>/</span>
                  <input 
                    type="text" 
                    required 
                    value={formData.slug} 
                    onChange={(e) => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')})}
                    placeholder="meu-link-de-venda"
                  />
                </div>
              </div>
              <div className="v0-modal-footer">
                <button type="button" onClick={() => setIsModalOpen(false)} className="v0-btn-outline">Cancelar</button>
                <button type="submit" className="v0-btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : (isEditing ? 'Atualizar Funil' : 'Criar Funil')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
