import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import '../index.css';

const API_BASE = import.meta.env.VITE_API_URL || 'https://dgsoglobal.online/api';

function Checkout() {
  const { id, slug } = useParams();
  const [country, setCountry] = useState('MZ');
  const [name, setName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ minutes: 9, seconds: 57 });
  const [funnelData, setFunnelData] = useState(null);

  const dict = {
    MZ: { bannerText: "Oferta expira em", secureText: "COMPRA 100% SEGURA", countryName: "Moçambique", flag: "🇲🇿", currency: "MTn", contactPrefix: "+258 ", nameLabel: "Nome completo", namePlaceholder: "Seu nome", contactLabel: "Número de WhatsApp", paymentLabel: "Método de pagamento", mpesaPhoneLabel: "Telefone", detailsTitle: "Detalhes da compra", buyBtn: "Comprar agora", processingBtn: "Processando...", helpText: "Não consegue finalizar esta compra?", termsText1: "Ao clicar em Finalizar Compra...", termsLink: "Termos de Uso", termsText2: " e políticas."},
    ZA: { bannerText: "Offer expires in", secureText: "100% SECURE CHECKOUT", countryName: "South Africa", flag: "🇿🇦", currency: "ZAR", contactPrefix: "+27 ", nameLabel: "Full Name", namePlaceholder: "Your name", contactLabel: "WhatsApp Number", paymentLabel: "Payment Method", mpesaPhoneLabel: "Phone Number", detailsTitle: "Order Details", buyBtn: "Buy Now", processingBtn: "Processing...", helpText: "Cannot complete this purchase?", termsText1: "By clicking Buy Now...", termsLink: "Terms of Use", termsText2: " policies."}
  };

  const t = dict[country];

  useEffect(() => {
    if (id) {
      // Se houver ID de produto, usamos esse produto
      const prodId = id.replace('prod-', '');
      axios.get(`${API_BASE}/products/${prodId}`)
        .then(res => setFunnelData({ product: res.data }))
        .catch(() => console.log("Produto não encontrado"));
    } else if (slug) {
      // Se houver apenas slug, buscamos via funil
      axios.get(`${API_BASE}/funnels/by-slug/${slug}`)
        .then(res => setFunnelData(res.data))
        .catch(() => console.log("Funil não encontrado"));
    }
  }, [id, slug]);

  const productToDisplay = {
    name: funnelData?.product?.name || "GARANTIA DE 7 DIAS",
    price: funnelData?.product?.price || "350.00",
    image: funnelData?.product?.image_url || null
  };

  useEffect(() => {
    // Carregar Script oficial da Yoco
    if (!document.getElementById('yoco-sdk')) {
      const script = document.createElement('script');
      script.id = 'yoco-sdk';
      script.src = 'https://js.yoco.com/sdk/v1/yoco.js';
      script.async = true;
      document.body.appendChild(script);
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        else if (prev.minutes > 0) return { minutes: prev.minutes - 1, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setContactPhone(t.contactPrefix);
  }, [country, t.contactPrefix]);

  const formatTime = (value) => value.toString().padStart(2, '0');

  const handleContactPhoneChange = (e) => {
    let val = e.target.value;
    if (!val.startsWith(t.contactPrefix)) val = t.contactPrefix;
    setContactPhone(val);
  };

  const processBackendPayment = async (yocoToken = null) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/payments/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone || "Cartão Yoco",
          amount: productToDisplay.price,
          reference: `Checkout-${slug || 'Home'}`,
          method: paymentMethod,
          gateway: paymentMethod === 'yoco' ? 'yoco' : 'e2',
          token: yocoToken
        })
      });
      if(res.ok) {
         setSuccess(true);
      } else {
        alert("Falha ao concluir o pagamento no servidor.");
      }
    } catch (err) {
      alert("Erro de conexão ao processar o pagamento.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    
    if (paymentMethod === 'yoco') {
      if (!window.YocoSDK) {
        alert("O formulário de cartão ainda está a carregar...");
        return;
      }
      
      try {
        // Obter chave publica do dashboard se existir
        const settingsRes = await axios.get(`${API_BASE}/settings`);
        const pubKey = settingsRes.data.yoco_public_key || 'pk_live_8c90f3913ovrPGRc8444';

        const yoco = new window.YocoSDK({
          publicKey: pubKey
        });
        
        yoco.showPopup({
          amountInCents: Math.round(parseFloat(productToDisplay.price.toString().replace(/[^0-9.]/g, '')) * 100),
          currency: 'ZAR',
          name: 'Nexus Pay',
          description: productToDisplay.name,
          userEmail: contactPhone.includes('@') ? contactPhone : '', 
          callback: (result) => {
            if (result.error) {
              alert("Erro: " + result.error.message);
            } else {
              processBackendPayment(result.id);
            }
          }
        });
      } catch (err) {
        alert("Erro ao inicializar pagamento por cartão.");
      }
      return;
    }

    processBackendPayment();
  };

  return (
    <>
      <div className="top-banner" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
        <span>{t.bannerText} 00:00:{formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)}</span>
      </div>
      
      <div className="main-container">
        <div className="checkout-card">
          
          <div className="checkout-header">
            <div className="header-secure">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span>{t.secureText}</span>
            </div>
            <div className="header-country">
              <span role="img" aria-label="Flag" style={{fontSize: '18px'}}>{t.flag}</span>
              <span>{t.countryName}</span>
            </div>
          </div>

          <div className="product-details">
            <div className="product-image">
              {productToDisplay.image ? (
                <img src={productToDisplay.image} alt={productToDisplay.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              )}
            </div>
            <div className="product-info">
              <h2>{productToDisplay.name}</h2>
              <p>Malu Mendes</p>
              <div className="product-price">{parseFloat(productToDisplay.price).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })} {t.currency}</div>
            </div>
          </div>

          {!success ? (
            <div className="checkout-form">
              <form onSubmit={handlePayment}>
                
                <div className="form-group">
                  <label>{t.nameLabel}</label>
                  <input 
                     type="text" 
                     className="form-control" 
                     placeholder={t.namePlaceholder}
                     value={name}
                     onChange={(e) => setName(e.target.value)}
                     required
                  />
                </div>

                <div className="form-group">
                  <label>{t.contactLabel}</label>
                  <input 
                     type="tel" 
                     className="form-control" 
                     value={contactPhone}
                     onChange={handleContactPhoneChange}
                     required
                  />
                </div>

                <div className="form-group">
                  <label>{t.paymentLabel}</label>
                  <div className="payment-methods">
                    <button 
                      type="button" 
                      className={`payment-method-btn mpesa ${paymentMethod === 'mpesa' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('mpesa')}
                    >
                      M-Pesa
                    </button>
                    <button 
                      type="button" 
                      className={`payment-method-btn emola ${paymentMethod === 'emola' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('emola')}
                    >
                      e-Mola
                    </button>
                    <button 
                      type="button" 
                      className={`payment-method-btn ${paymentMethod === 'yoco' ? 'active' : ''}`}
                      onClick={() => { setPaymentMethod('yoco'); setPhone('Cartão / Yoco'); }}
                      style={{ background: paymentMethod === 'yoco' ? '#f1f5f9' : 'transparent', borderColor: paymentMethod === 'yoco' ? '#4f46e5' : '#e2e8f0', color: paymentMethod === 'yoco' ? '#4f46e5' : '#64748b' }}
                    >
                      Cartão (Yoco)
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>{t.mpesaPhoneLabel}</label>
                  <input 
                    type="tel" 
                    className="form-control" 
                    placeholder="84xxxxxxx" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginTop: '32px' }}>
                  <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '400', marginBottom: '8px' }}>{t.detailsTitle}</h3>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', marginBottom: '16px' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: '600' }}>{productToDisplay.name}</h4>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{parseFloat(productToDisplay.price).toLocaleString('pt-MZ', { minimumFractionDigits: 2 })} {t.currency}</span>
                  </div>
                </div>

                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? t.processingBtn : t.buyBtn}
                </button>
              </form>

              <div style={{ marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                <a href="#" style={{ color: '#2563eb', textDecoration: 'underline', display: 'block', marginBottom: '16px' }}>
                  {t.helpText}
                </a>
                
                <p style={{ marginBottom: '16px' }}>
                  Caso precise solicitar atendimento o código abaixo deve ser informado<br/>
                  <span style={{ color: 'var(--text-main)', fontWeight: '500' }}>72eeae76-77ec-4e21-a63f-16c00df0a1eb</span>
                </p>

                <p style={{ marginBottom: '16px' }}>
                  {t.termsText1} <a href="#" style={{ color: '#2563eb', textDecoration: 'underline' }}>{t.termsLink}</a> {t.termsText2}
                </p>

                <p style={{ color: 'var(--text-main)' }}>pay.dgsoglobal.online © 2026 - Todos os direitos reservados</p>
              </div>
            </div>
          ) : (
            <div className="success-state">
              <div className="success-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <h2>Requisição Enviada!</h2>
              <p>Confira o ecrã do número <b>{phone}</b>. Digite seu PIN do M-Pesa para concluir o pagamento.</p>
              <button 
                type="button"
                onClick={() => setSuccess(false)} 
                className="btn-submit" 
                style={{ background: '#f3f4f6', color: '#1f2937', boxShadow: 'none', border: '1px solid #e5e7eb', marginTop: '16px' }}
              >
                Voltar
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default Checkout;
