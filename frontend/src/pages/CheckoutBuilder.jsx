import React, { useState } from 'react';
import { CreditCard, Clock, Palette, Save, Image as ImageIcon, Link2, Tag, Crosshair, Users, Phone, CheckCircle2, Globe, Tag as BumpIcon, Copy, Check } from 'lucide-react';

export default function CheckoutBuilder() {
  const [config, setConfig] = useState({
     primaryColor: '#16a34a',
     showBadges: true,
     
     targetCountry: 'MZ', // 'MZ' (Moçambique) ou 'ZA' (South Africa / Global)
     
     productName: 'GARANTIA DE 90 DIAS',
     author: 'Malú Mendes',
     price: '350,00',
     imageUrl: '',
     
     pixelId: '715977944091719',
     conversionId: 'EAAJerZBIfdTEBOyPnJCiWTZBZBCq...',
     
     showTimer: true,
     redirectUrl: 'https://dolaracademy.site/obrigadovip/',

     // Order bump
     hasOrderBump: true,
     bumpTitle: 'Result Boost',
     bumpPrice: '67,00'
  });

  // Estado interativo de SIMULAÇÃO do Cliente no Preview
  const [isBumpSelected, setIsBumpSelected] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('mpesa'); // 'mpesa' ou 'emola'
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState(false);

  // Lógica matemática para somar o total ao vivo
  const basePriceNum = parseFloat(config.price.toString().replace('.', '').replace(',', '.')) || 0;
  const bumpPriceNum = parseFloat(config.bumpPrice.toString().replace('.', '').replace(',', '.')) || 0;
  
  const totalPrice = (isBumpSelected && config.hasOrderBump)
     ? (basePriceNum + bumpPriceNum).toLocaleString('pt-PT', { minimumFractionDigits: 2 })
     : config.price;

  const handleGenerateLink = () => {
    // Gerar slug baseado no nome do produto
    const slug = config.productName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remover acentos
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    const productId = "7159"; // Sample ID
    const baseUrl = 'https://dgsoglobal.online/checkout';
    const link = `${baseUrl}/prod-${productId}/${slug}`;
    setGeneratedLink(link);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="nx-page">
      <div className="nx-page-header">
        <h1 style={{fontSize: '1.65rem', fontWeight: 800, color: '#ffffff', marginBottom: '4px'}}>Personalizar Checkout & Funil</h1>
        <p style={{color: '#7c8db5', fontSize: '0.9rem', margin: 0}}>Construa o formulário de Checkout transparente (Moçambique ou Internacional).</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 1.5fr', gap: '32px' }}>
        
        {/* Settings Area */}
        <div className="nx-card" style={{ padding: '24px', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '16px' }}>
           <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Palette size={18} color="#a855f7" /> Configurações Gerais
           </h3>

           {/* Alvo Geo-Localização */}
           <div className="nx-form-group" style={{ marginBottom: 0 }}>
              <label><Globe size={14}/> Região de Destino do Checkout</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                 <button 
                   onClick={() => setConfig({...config, targetCountry: 'MZ'})}
                   style={{ flex: 1, padding: '12px', borderRadius: '8px', border: config.targetCountry === 'MZ' ? '2px solid #6366f1' : '1px solid #334155', background: config.targetCountry === 'MZ' ? 'rgba(99, 102, 241, 0.1)' : 'transparent', color: '#fff', cursor: 'pointer', fontWeight: 600, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
                   <img src="https://flagcdn.com/w20/mz.png" alt="Moçambique" /> Moçambique
                 </button>
                 <button 
                   onClick={() => setConfig({...config, targetCountry: 'ZA'})}
                   style={{ flex: 1, padding: '12px', borderRadius: '8px', border: config.targetCountry === 'ZA' ? '2px solid #6366f1' : '1px solid #334155', background: config.targetCountry === 'ZA' ? 'rgba(99, 102, 241, 0.1)' : 'transparent', color: '#fff', cursor: 'pointer', fontWeight: 600, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
                   <img src="https://flagcdn.com/w20/za.png" alt="South Africa" /> South Africa
                 </button>
              </div>
           </div>

           <div className="nx-form-group" style={{ marginBottom: 0 }}>
              <label><Tag size={14}/> Produto</label>
              <input type="text" value={config.productName} onChange={e => setConfig({...config, productName: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.1)', borderRadius: '8px', color: '#fff' }} />
           </div>

           <div style={{ display: 'flex', gap: '16px' }}>
              <div className="nx-form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label><Users size={14}/> Autor</label>
                <input type="text" value={config.author} onChange={e => setConfig({...config, author: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.1)', borderRadius: '8px', color: '#fff' }} />
              </div>
              <div className="nx-form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Preço ({config.targetCountry === 'MZ' ? 'MTn' : 'ZAR'})</label>
                <input type="text" value={config.price} onChange={e => setConfig({...config, price: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.1)', borderRadius: '8px', color: '#fff' }} />
              </div>
           </div>

           <div className="nx-form-group" style={{ marginBottom: 0 }}>
              <label><ImageIcon size={14}/> Insira URL da Imagem</label>
              <input type="text" value={config.imageUrl} onChange={e => setConfig({...config, imageUrl: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.1)', borderRadius: '8px', color: '#fff' }} />
           </div>

           <div style={{ padding: '16px', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.1)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
               <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}><BumpIcon size={14}/> Order Bump (Pequena oferta)</h4>
               
               <div className="nx-form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 0 }}>
                  <label style={{ margin: 0, color: '#e2e8f0' }}>Ativar Order Bump?</label>
                  <label className="nx-checkbox-label">
                     <input type="checkbox" checked={config.hasOrderBump} onChange={e => setConfig({...config, hasOrderBump: e.target.checked})} />
                  </label>
               </div>

               {config.hasOrderBump && (
                 <div style={{ display: 'flex', gap: '12px' }}>
                   <div style={{ flex: 1 }}>
                     <label style={{ fontSize:'0.8rem', color:'#94a3b8', marginBottom:'4px', display:'block'}}>Título</label>
                     <input type="text" value={config.bumpTitle} onChange={e => setConfig({...config, bumpTitle: e.target.value})} style={{ width: '100%', padding: '10px 12px', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize:'0.9rem' }} />
                   </div>
                   <div style={{ width: '100px' }}>
                     <label style={{ fontSize:'0.8rem', color:'#94a3b8', marginBottom:'4px', display:'block'}}>Preço</label>
                     <input type="text" value={config.bumpPrice} onChange={e => setConfig({...config, bumpPrice: e.target.value})} style={{ width: '100%', padding: '10px 12px', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize:'0.9rem' }} />
                   </div>
                 </div>
               )}
           </div>

           <div style={{ padding: '16px', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.1)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
               <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}><Crosshair size={14}/> Tracking e Conversão</h4>
               
               <div className="nx-form-group" style={{ marginBottom: 0 }}>
                  <label>ID do Pixel</label>
                  <input type="text" value={config.pixelId} onChange={e => setConfig({...config, pixelId: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
               </div>

               <div className="nx-form-group" style={{ marginBottom: 0 }}>
                  <label>ID de Conversão</label>
                  <input type="text" value={config.conversionId} onChange={e => setConfig({...config, conversionId: e.target.value})} style={{ width: '100%', padding: '12px 16px', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
               </div>
           </div>

           <div className="nx-form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'rgba(139, 92, 246, 0.03)', borderRadius: '8px', border: '1px solid rgba(139, 92, 246, 0.08)', marginBottom: 0 }}>
              <div>
                 <label style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><Clock size={16} /> Temporizador</label>
                 <p style={{ margin: 0, fontSize: '0.8rem', color: '#7c8db5' }}>Adicionar urgência vermelha</p>
              </div>
              <label className="nx-checkbox-label">
                 <input type="checkbox" checked={config.showTimer} onChange={e => setConfig({...config, showTimer: e.target.checked})} />
              </label>
           </div>

           <div className="nx-form-group" style={{ marginBottom: 0 }}>
              <label><Link2 size={14}/> URL Pós-Venda (Redirect Url)</label>
              <input type="text" value={config.redirectUrl} onChange={e => setConfig({...config, redirectUrl: e.target.value})} placeholder="ex: https://site.com/obrigado" style={{ width: '100%', padding: '12px 16px', background: 'rgba(34, 197, 94, 0.05)', border: '1px solid rgba(34, 197, 94, 0.2)', borderRadius: '8px', color: '#fff' }} />
           </div>

           <button className="nx-btn-primary" onClick={handleGenerateLink} style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}>
             <Save size={18} /> Guardar e Gerar Link
           </button>

           {generatedLink && (
             <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.2)', borderRadius: '12px' }}>
               <p style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: '#22c55e', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                 <CheckCircle2 size={14} /> Link Gerado com Sucesso!
               </p>
               <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                 <input
                   readOnly
                   value={generatedLink}
                   style={{ flex: 1, padding: '10px 12px', background: '#0f1223', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', color: '#e2e8f0', fontSize: '0.8rem', fontFamily: 'monospace' }}
                 />
                 <button
                   onClick={handleCopy}
                   style={{ padding: '10px 14px', background: copied ? 'rgba(34,197,94,0.2)' : 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '8px', color: copied ? '#22c55e' : '#c4b5fd', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}
                 >
                   {copied ? <Check size={14} /> : <Copy size={14} />}
                   {copied ? 'Copiado!' : 'Copiar'}
                 </button>
               </div>
             </div>
           )}
        </div>

        {/* Live Preview Area - ESTILO EXACTO DO TRUTHPAY */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
           <h3 style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: '#7c8db5', textTransform: 'uppercase', letterSpacing: '1px' }}>👀 Aspecto do Link de Pagamento - Embutido</h3>
           
           <div style={{ flex: 1, background: '#f1f5f9', borderRadius: '16px', overflow: 'hidden', border: '1px dashed rgba(139, 92, 246, 0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              
              {/* Top Banner */}
              {config.showTimer && (
                 <div style={{ width: '100%', background: '#dc2626', color: '#fff', textAlign: 'center', padding: '12px', fontSize: '0.95rem', fontWeight: 600 }}>
                    {config.targetCountry === 'MZ' ? 'Oferta expira em' : 'Offer expires in'} 00: 00: 07: 23
                 </div>
              )}

              <div style={{ width: '100%', maxWidth: '420px', background: '#fff', borderRadius: '0', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', margin: '24px 0', overflow: 'hidden', padding: '0' }}>
                 
                 {/* Header Regiao */}
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #e2e8f0' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontSize: '0.8rem', fontWeight: 600 }}>
                        <CheckCircle2 size={16} fill="#16a34a" color="#fff" /> {config.targetCountry === 'MZ' ? 'COMPRA 100% SEGURA' : '100% SECURE CHECKOUT'}
                     </div>
                     <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {config.targetCountry === 'MZ' ? (
                           <><img src="https://flagcdn.com/w20/mz.png" alt="Moçambique" width="16" /> Moçambique</>
                        ) : (
                           <><img src="https://flagcdn.com/w20/za.png" alt="South Africa" width="16" /> South Africa</>
                        )}
                     </div>
                 </div>

                 <div style={{ padding: '20px' }}>
                    
                    {/* Produto Info */}
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' }}>
                        {config.imageUrl ? (
                           <img src={config.imageUrl} alt={config.productName} style={{ width: '80px', height: '80px', objectFit: 'contain', border: '1px solid #e2e8f0', background: '#fff' }} />
                        ) : (
                           <div style={{ width: '80px', height: '80px', background: '#fff', border: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                              <ImageIcon size={24} color="#cbd5e1" style={{marginBottom: '4px'}}/>
                           </div>
                        )}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                           <h2 style={{ fontSize: '1rem', color: '#1e293b', margin: 0, fontWeight: 500, textTransform: 'uppercase' }}>{config.productName || (config.targetCountry === 'MZ' ? 'NOME DO PRODUTO' : 'PRODUCT NAME')}</h2>
                           <span style={{ color: '#64748b', fontSize: '0.85rem' }}>{config.author || 'Autor'}</span>
                           <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1d4ed8', marginTop: '4px' }}>{config.price || '0,00'} {config.targetCountry === 'MZ' ? 'MTn' : 'ZAR'}</div>
                        </div>
                    </div>

                    {/* Formularios - MZ vs ZA */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                       <div>
                          <label style={{ display: 'block', margin: '0 0 6px 0', fontSize: '0.85rem', color: '#1e293b', fontWeight: 500 }}>{config.targetCountry === 'MZ' ? 'Nome completo' : 'Full Name'}</label>
                          <div style={{ width: '100%', height: '42px', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '0 12px', display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>{config.targetCountry === 'MZ' ? 'Seu nome' : 'Your name'}</div>
                       </div>
                       
                       <div>
                          <label style={{ display: 'block', margin: '0 0 6px 0', fontSize: '0.85rem', color: '#1e293b', fontWeight: 500 }}>{config.targetCountry === 'MZ' ? 'Email' : 'Email Address'}</label>
                          <div style={{ width: '100%', height: '42px', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '0 12px', display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>{config.targetCountry === 'MZ' ? 'seu@email.com' : 'you@email.com'}</div>
                       </div>

                       {config.targetCountry === 'MZ' ? (
                          <>
                             <div>
                                 <label style={{ display: 'block', margin: '0 0 6px 0', fontSize: '0.85rem', color: '#1e293b', fontWeight: 500 }}>Método de pagamento</label>
                                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                     <div 
                                        onClick={() => setSelectedMethod('mpesa')}
                                        style={{ border: selectedMethod === 'mpesa' ? '1px solid #ef4444' : '1px solid #cbd5e1', height: '50px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: selectedMethod === 'mpesa' ? '#ef4444' : '#94a3b8', fontWeight: 500, gap: '8px', background: selectedMethod === 'mpesa' ? '#fef2f2' : '#fff', cursor: 'pointer', transition: 'all 0.2s' }}>
                                        <Phone size={16} /> M-Pesa
                                     </div>
                                     <div 
                                        onClick={() => setSelectedMethod('emola')}
                                        style={{ border: selectedMethod === 'emola' ? '1px solid #ef4444' : '1px solid #cbd5e1', height: '50px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: selectedMethod === 'emola' ? '#ef4444' : '#94a3b8', fontWeight: 500, gap: '8px', background: selectedMethod === 'emola' ? '#fef2f2' : '#fff', cursor: 'pointer', transition: 'all 0.2s' }}>
                                        <Phone size={16} /> e-Mola
                                     </div>
                                 </div>
                             </div>
      
                             <div>
                                <label style={{ display: 'block', margin: '0 0 6px 0', fontSize: '0.85rem', color: '#1e293b', fontWeight: 500 }}>Telefone</label>
                                <div style={{ width: '100%', height: '42px', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '0 12px', display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                                   {selectedMethod === 'mpesa' ? '84/85xxxxxxx' : '86/87xxxxxxx'}
                                </div>
                             </div>
                          </>
                       ) : (
                          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                             <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 12px 0', fontSize: '0.85rem', color: '#1e293b', fontWeight: 600 }}>
                                Secure Payment (Card) <CreditCard size={18} color="#64748b"/>
                             </label>
                             <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ width: '100%', height: '42px', border: '1px solid #cbd5e1', background: '#fff', borderRadius: '4px', padding: '0 12px', display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>💳 Card Number</div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                  <div style={{ width: '100%', height: '42px', border: '1px solid #cbd5e1', background: '#fff', borderRadius: '4px', padding: '0 12px', display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>MM/YY</div>
                                  <div style={{ width: '100%', height: '42px', border: '1px solid #cbd5e1', background: '#fff', borderRadius: '4px', padding: '0 12px', display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>CVC</div>
                                </div>
                             </div>
                             <p style={{ margin: '12px 0 0 0', fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>Processed securely via Nexus SA Network</p>
                          </div>
                       )}

                    </div>

                    {/* Resumo e Checkout Button */}
                    <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                        <span style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '12px' }}>{config.targetCountry === 'MZ' ? 'Detalhes da compra' : 'Order Summary'}</span>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <span style={{ fontSize: '0.85rem', color: '#1e293b', fontWeight: 500, textTransform: 'uppercase' }}>{config.productName || 'NOME'}</span>
                            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{config.price || '0,00'} {config.targetCountry === 'MZ' ? 'MTn' : 'ZAR'}</span>
                        </div>
                        
                        {(isBumpSelected && config.hasOrderBump) && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderTop: '1px dashed #e2e8f0', paddingTop: '8px' }}>
                                <span style={{ fontSize: '0.85rem', color: '#1e293b', fontWeight: 500 }}>+ {config.bumpTitle}</span>
                                <span style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 600 }}>{config.bumpPrice} {config.targetCountry === 'MZ' ? 'MTn' : 'ZAR'}</span>
                            </div>
                        )}

                        {/* ORDER BUMP SECTION */}
                        {config.hasOrderBump && (
                           <div 
                             onClick={() => setIsBumpSelected(!isBumpSelected)}
                             style={{ background: isBumpSelected ? '#f0fdf4' : '#f9fafa', border: isBumpSelected ? '1px solid #16a34a' : '1px dashed #cbd5e1', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', cursor: 'pointer', transition: 'all 0.2s' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                 <input type="checkbox" checked={isBumpSelected} readOnly style={{ width: '20px', height: '20px', accentColor: '#16a34a', cursor: 'pointer' }} />
                                 <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>{config.bumpTitle}</span>
                              </div>
                              <div style={{ fontWeight: 700, color: '#16a34a', fontSize: '1rem' }}>
                                 +{config.targetCountry === 'ZA' ? 'R' : ''} {config.bumpPrice} {config.targetCountry === 'MZ' ? 'MTn' : ''}
                              </div>
                           </div>
                        )}

                        {/* BIG GREEN BUY BUTTON */}
                        <button style={{ width: '100%', padding: '16px', background: config.primaryColor, color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '1.05rem', boxShadow: '0 4px 12px rgba(22, 163, 74, 0.2)', transition: '0.2s', cursor: 'pointer' }}>
                           {config.targetCountry === 'MZ' ? `Comprar agora - ${totalPrice} MTn` : `Pay Now - R ${totalPrice}`}
                        </button>
                    </div>

                    <div style={{ marginTop: '20px', fontSize: '0.75rem', color: '#64748b', lineHeight: '1.5' }}>
                        {config.targetCountry === 'MZ' ? (
                           <>
                             <a href="#" style={{ color: '#2563eb', textDecoration: 'underline', display: 'block', marginBottom: '12px' }}>Não consegue finalizar esta compra? Acesse nossa central de ajuda</a>
                             <p style={{ marginBottom: '8px' }}>Caso precise solicitar atendimento o código abaixo deve ser informado<br/>72eeae76-77ec-4e21-a63f-16c00df0a1eb</p>
                             <p style={{ marginBottom: '8px' }}>Ao clicar em Finalizar Compra, eu declaro que li e concordo (i) que a NexusPay está processando este pedido em nome de DGSO GLOBAL CORPORATE SERVICES e não possui responsabilidade pelo conteúdo e/ou faz controle prévio deste; (ii) com os Termos de Uso, Política de Privacidade e demais Políticas da TruthPay e (iii) que sou maior de idade ou autorizado e acompanhado por um responsável legal.</p>
                             <p>NexusPay © {new Date().getFullYear()} - Todos os direitos reservados</p>
                           </>
                        ) : (
                           <>
                             <p style={{ marginBottom: '8px', textAlign: 'center' }}>Powered by NexusPay. Your payment is secure and encrypted.</p>
                             <p style={{ marginBottom: '8px' }}>By clicking Pay Now, you agree to the Terms of Service and Privacy Policy. Processed on behalf of DGSO GLOBAL CORPORATE SERVICES.</p>
                             <p>NexusPay © {new Date().getFullYear()} - All rights reserved</p>
                           </>
                        )}
                    </div>

                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
