import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  Loader2,
  Tag
} from 'lucide-react';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  
  // Modais / Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', price: '', image_url: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    const token = localStorage.getItem('adminToken');
    try {
      const res = await axios.get('https://dgsoglobal.online/api/products', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(res.data);
    } catch (err) {
      setError("Erro ao carregar produtos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenModal = (product = null) => {
    if (product) {
      setIsEditing(true);
      setFormData({ id: product.id, name: product.name, price: product.price, image_url: product.image_url || '' });
    } else {
      setIsEditing(false);
      setFormData({ id: null, name: '', price: '', image_url: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('adminToken');
    
    try {
      if (isEditing) {
        await axios.put(`https://dgsoglobal.online/api/products/${formData.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('https://dgsoglobal.online/api/products', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      alert("Erro ao salvar produto.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este produto?")) return;
    
    const token = localStorage.getItem('adminToken');
    try {
      await axios.delete(`https://dgsoglobal.online/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchProducts();
    } catch (err) {
      alert("Erro ao excluir produto.");
    }
  };

  const filteredProducts = (products || []).filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="nx-page v0-dashboard">
      <div className="nx-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 style={{fontSize: '1.65rem', fontWeight: 800, color: '#ffffff', marginBottom: '4px'}}>Produtos</h1>
          <p style={{color: '#7c8db5', fontSize: '0.9rem', margin: 0}}>Gerencie o seu catálogo de produtos e ofertas disponíveis.</p>
        </div>
        <button className="v0-btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Novo Produto
        </button>
      </div>

      <div className="filter-bar" style={{ marginBottom: '24px' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input 
            type="text" 
            placeholder="Pesquisar produtos..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="v0-input-search"
          />
        </div>
      </div>

      <div className="v0-card">
        {loading ? (
          <div style={{textAlign: 'center', padding: '40px', color: '#7c8db5'}}>
            <Loader2 className="animate-spin" size={24} style={{margin: '0 auto 12px'}} />
            A carregar produtos...
          </div>
        ) : (
          <table className="v0-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Imagem</th>
                <th>Nome do Produto</th>
                <th>Preço Base</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="product-img-placeholder" style={{width: '48px', height: '48px', borderRadius: '12px', overflow: 'hidden', background: 'rgba(139, 92, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {p.image_url ? <img src={p.image_url} alt={p.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Package size={20} color="#6366f1" />}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#fff' }}>{p.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>ID: {p.id.slice(0,8)}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#e2e8f0', fontWeight: 500 }}>
                       <Tag size={14} color="#22c55e" /> MTn {parseFloat(p.price || 0).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })}
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="action-btns">
                      <button onClick={() => handleOpenModal(p)} className="btn-icon" title="Editar"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(p.id)} className="btn-icon delete" title="Excluir"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} style={{textAlign: 'center', padding: '40px', color: '#7c8db5'}}>
                    Nenhum produto encontrado. Clique em "Novo Produto".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal de Cadastro/Edição */}
      {isModalOpen && (
        <div className="v0-modal-overlay">
          <div className="v0-modal">
            <div className="v0-modal-header">
              <h3>{isEditing ? 'Editar Produto' : 'Novo Produto'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="close-btn"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="v0-form">
              <div className="v0-form-group">
                <label>Nome do Produto</label>
                <input 
                  type="text" 
                  required 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Mentoria VIP"
                />
              </div>
              <div className="v0-form-group">
                <label>Preço Sugerido (MTn)</label>
                <input 
                  type="number" 
                  required 
                  value={formData.price} 
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  placeholder="0,00"
                />
              </div>
              <div className="v0-form-group">
                <label>URL da Imagem</label>
                <input 
                  type="text" 
                  value={formData.image_url} 
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  placeholder="https://exemplo.com/imagem.png"
                />
              </div>
              <div className="v0-modal-footer">
                <button type="button" onClick={() => setIsModalOpen(false)} className="v0-btn-outline">Cancelar</button>
                <button type="submit" className="v0-btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : (isEditing ? 'Atualizar Produto' : 'Gravar Produto')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
