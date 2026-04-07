import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Crosshair, 
  Share2, 
  Video, 
  Save, 
  CheckCircle2, 
  AlertCircle,
  Loader2
} from 'lucide-react';
import './Pixels.css';

export default function Pixels() {
  const [settings, setSettings] = useState({
    fb_pixel_id: '',
    fb_access_token: '',
    tt_pixel_id: '',
    track_add_to_cart: true,
    track_initiate_checkout: true,
    track_purchase: true
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchSettings = async () => {
      const token = localStorage.getItem('adminToken');
      try {
        const res = await axios.get('https://dgsoglobal.online/api/settings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSettings(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMsg({ type: '', text: '' });
    const token = localStorage.getItem('adminToken');
    try {
      await axios.post('https://dgsoglobal.online/api/settings', settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg({ type: 'success', text: 'Configurações salvas com sucesso!' });
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (err) {
      setMsg({ type: 'error', text: 'Falha ao salvar as configurações.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="v0-loading">Carregando configurações de pixel...</div>;

  return (
    <div className="v0-dashboard">
      <div className="dashboard-header" style={{ marginBottom: '32px' }}>
        <h1>Meta Pixels & Tracking</h1>
        <p>Configure seus códigos de rastreamento para Facebook e TikTok Ads.</p>
      </div>

      {msg.text && (
        <div className={`v0-alert ${msg.type === 'success' ? 'success' : 'error'}`}>
          {msg.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{msg.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="pixels-grid">
        <div className="v0-card pixel-section">
          <div className="section-header">
            <Share2 size={24} color="#1877F2" />
            <h3>Facebook (Meta) Pixel</h3>
          </div>
          <div className="v0-form-group">
            <label>Pixel ID</label>
            <input 
              type="text" 
              placeholder="Ex: 572910384729" 
              value={settings.fb_pixel_id}
              onChange={(e) => setSettings({...settings, fb_pixel_id: e.target.value})}
            />
            <span className="input-hint">ID do Pixel oficial do Facebook Ads Manager.</span>
          </div>
          <div className="v0-form-group">
            <label>Access Token (Conversion API)</label>
            <textarea 
              rows="4"
              placeholder="EAAGW..." 
              value={settings.fb_access_token}
              onChange={(e) => setSettings({...settings, fb_access_token: e.target.value})}
            />
            <span className="input-hint">Necessário para rastreamento via servidor (CAPI).</span>
          </div>
        </div>

        <div className="v0-card pixel-section">
          <div className="section-header">
            <Video size={24} color="#EE1D52" />
            <h3>TikTok Pixel</h3>
          </div>
          <div className="v0-form-group">
            <label>Pixel ID</label>
            <input 
              type="text" 
              placeholder="Ex: C8RJ98L30K92" 
              value={settings.tt_pixel_id}
              onChange={(e) => setSettings({...settings, tt_pixel_id: e.target.value})}
            />
            <span className="input-hint">Código identificador do Pixel do TikTok Business.</span>
          </div>
          
          <div className="section-header" style={{ marginTop: '32px' }}>
            <Crosshair size={24} color="#10b981" />
            <h3>Eventos de Rastreamento</h3>
          </div>
          <div className="tracking-options">
            <label className="toggle-item">
              <input 
                type="checkbox" 
                checked={settings.track_add_to_cart}
                onChange={(e) => setSettings({...settings, track_add_to_cart: e.target.checked})}
              />
              <span className="toggle-label">Disparar "Add To Cart"</span>
            </label>
            <label className="toggle-item">
              <input 
                type="checkbox" 
                checked={settings.track_initiate_checkout}
                onChange={(e) => setSettings({...settings, track_initiate_checkout: e.target.checked})}
              />
              <span className="toggle-label">Disparar "Initiate Checkout"</span>
            </label>
            <label className="toggle-item">
              <input 
                type="checkbox" 
                checked={settings.track_purchase}
                onChange={(e) => setSettings({...settings, track_purchase: e.target.checked})}
              />
              <span className="toggle-label">Disparar "Purchase" (Sucesso)</span>
            </label>
          </div>
        </div>

        <div className="v0-form-actions">
          <button type="submit" className="v0-btn-primary save-pixels-btn" disabled={isSaving}>
            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            Salvar Configurações
          </button>
        </div>
      </form>
    </div>
  );
}
