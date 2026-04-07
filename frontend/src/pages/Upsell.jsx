import React, { useState, useEffect } from 'react';
import { Plus, Zap, ArrowRight, Package, Tag, Trash2, Edit, X } from 'lucide-react';
import './Products.css'; // Reusing standard modal styles

export default function Upsell() {
  const [activeTab, setActiveTab] = useState('bump');

  // State arrays (fallback to mocked if empty)
  const [bumps, setBumps] = useState([
    { id: 1, name: 'Acesso Vitalício (+350MZN)', product: 'Nenhum', type: 'Order Bump', active: true }
  ]);
  const [upsells, setUpsells] = useState([]);

  // Load from LocalStorage if available (to persist during frontend tests)
  useEffect(() => {
    const savedBumps = localStorage.getItem('nx_bumps');
    if (savedBumps) setBumps(JSON.parse(savedBumps));
    
    const savedUpsells = localStorage.getItem('nx_upsells');
    if (savedUpsells) setUpsells(JSON.parse(savedUpsells));
  }, []);

  const saveBumps = (newBumps) => {
    setBumps(newBumps);
    localStorage.setItem('nx_bumps', JSON.stringify(newBumps));
  };

  const saveUpsells = (newUpsells) => {
    setUpsells(newUpsells);
    localStorage.setItem('nx_upsells', JSON.stringify(newUpsells));
  };

  // Modal Control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', product: '', offer: '', active: true });

  const handleOpenModal = () => {
    setFormData({ name: '', product: '', offer: '', active: true });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const newId = Date.now();
    
    if (activeTab === 'bump') {
      const newBump = { id: newId, name: formData.name, product: formData.product || 'Padrão', type: 'Order Bump', active: formData.active };
      saveBumps([...bumps, newBump]);
    } else {
      const newUpsell = { id: newId, name: formData.name, product: formData.product || 'Padrão', offer: formData.offer || 'Oferta Extra', active: formData.active };
      saveUpsells([...upsells, newUpsell]);
    }
    
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (activeTab === 'bump') {
      saveBumps(bumps.filter(b => b.id !== id));
    } else {
      saveUpsells(upsells.filter(u => u.id !== id));
    }
  };

  return (
    <div className="nx-page v0-dashboard">
      <div className="nx-page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px'}}>
        <div>
          <h1 style={{fontSize: '1.65rem', fontWeight: 800, color: '#ffffff', marginBottom: '4px'}}>Upsell e Order Bump</h1>
          <p style={{color: '#7c8db5', fontSize: '0.9rem', margin: 0}}>Aumente o seu Ticket Médio oferecendo produtos adicionais no Checkout</p>
        </div>
        <button className="v0-btn-primary" onClick={handleOpenModal}>
          <Plus size={18} /> Nova Oferta
        </button>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button 
          onClick={() => setActiveTab('bump')}
          style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid '+ (activeTab === 'bump' ? '#6366f1' : 'transparent'), background: activeTab === 'bump' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(139, 92, 246, 0.05)', color: activeTab === 'bump' ? '#c4b5fd' : '#a0aec0', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
             <Tag size={16} /> Order Bump
        </button>
        <button 
          onClick={() => setActiveTab('upsell')}
          style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid '+ (activeTab === 'upsell' ? '#6366f1' : 'transparent'), background: activeTab === 'upsell' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(139, 92, 246, 0.05)', color: activeTab === 'upsell' ? '#c4b5fd' : '#a0aec0', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
             <ArrowRight size={16} /> 1-Click Upsell
        </button>
      </div>

      <div className="v0-card">
        <table className="v0-table">
          <thead>
            <tr>
              <th>Nome da Oferta</th>
              <th>Produto Principal</th>
              {activeTab === 'upsell' && <th>Produto Oferecido</th>}
              <th>Status</th>
              <th className="text-right">Acções</th>
            </tr>
          </thead>
          <tbody>
            {(activeTab === 'bump' ? bumps : upsells).map(item => (
               <tr key={item.id}>
                 <td>
                   <div style={{ fontWeight: 600 }}>{item.name}</div>
                   <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{activeTab === 'bump' ? item.type : '1-Click Upsell'}</div>
                 </td>
                 <td>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0' }}>
                      <Package size={16} color="#94a3b8" /> {item.product}
                   </div>
                 </td>
                 {activeTab === 'upsell' && (
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0' }}>
                         <Zap size={16} color="#a855f7" /> {item.offer}
                      </div>
                    </td>
                 )}
                 <td>
                    <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, background: item.active ? 'rgba(34, 197, 94, 0.15)' : 'rgba(248, 113, 113, 0.15)', color: item.active ? '#22c55e' : '#f87171' }}>
                       {item.active ? 'Ativo' : 'Inativo'}
                    </span>
                 </td>
                 <td className="text-right">
                    <div className="action-btns">
                       <button onClick={() => handleDelete(item.id)} className="btn-icon delete"><Trash2 size={16} /></button>
                    </div>
                 </td>
               </tr>
            ))}
            {(activeTab === 'bump' ? bumps : upsells).length === 0 && (
                <tr>
                    <td colSpan={activeTab === 'upsell' ? 5 : 4} style={{textAlign: 'center', padding: '40px', color: '#7c8db5'}}>
                      Nenhuma oferta configurada ainda.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL DE NOVA OFERTA */}
      {isModalOpen && (
        <div className="v0-modal-overlay">
          <div className="v0-modal">
            <div className="v0-modal-header">
              <h3>{activeTab === 'bump' ? 'Novo Order Bump' : 'Novo 1-Click Upsell'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="close-btn"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="v0-form">
              <div className="v0-form-group">
                <label>Nome (Identificação Interna)</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ex: Ebook VIP Extra" />
              </div>
              <div className="v0-form-group">
                <label>Produto de Origem</label>
                <input required type="text" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})} placeholder="Gatilho de Venda" />
              </div>
              {activeTab === 'upsell' && (
                <div className="v0-form-group">
                  <label>Produto Oferecido (Upsell)</label>
                  <input required type="text" value={formData.offer} onChange={e => setFormData({...formData, offer: e.target.value})} placeholder="Produto da 2ª Venda" />
                </div>
              )}
              <div className="v0-form-group">
                <label>Status</label>
                <select className="v0-select" value={formData.active} onChange={e => setFormData({...formData, active: e.target.value === 'true'})}>
                  <option value="true">Ativado</option>
                  <option value="false">Desativado</option>
                </select>
              </div>
              <div className="v0-modal-footer">
                <button type="button" onClick={() => setIsModalOpen(false)} className="v0-btn-outline">Cancelar</button>
                <button type="submit" className="v0-btn-primary">Salvar Oferta</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
