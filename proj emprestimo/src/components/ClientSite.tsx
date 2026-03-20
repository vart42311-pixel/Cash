import React, { useState, useEffect } from 'react';
import { AppConfig } from '../types';
import { ArrowRight, MessageCircle, X, Shield, RefreshCcw, Settings, ChevronDown, CheckCircle2, Instagram } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../lib/supabase';

interface ClientSiteProps {
  config: AppConfig;
  onAdminAccess?: () => void;
}

export const ClientSite: React.FC<ClientSiteProps> = ({ config, onAdminAccess }) => {
  const [view, setView] = useState<'home' | 'simulator' | 'card-limit' | 'card-installments'>('home');
  const [selValor, setSelValor] = useState<number>(0);
  const [cardLimit, setCardLimit] = useState<number>(0);
  const [selPrazo, setSelPrazo] = useState<number>(0);
  const [selParcelas, setSelParcelas] = useState<number>(0);
  const [showRes, setShowRes] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [sent, setSent] = useState(false);
  const [lead, setLead] = useState({ name: '', whats: '', city: '', pix: '', occupation: '', occupationDetail: '' });

  const valoresList = [config.valor1, config.valor2, config.valor3];
  const prazosList = [5, 7, 12, 15, 20, 30].filter(p => {
    return (config as any)[`ativo${p}`];
  });

  const getRate = (prazo: number) => {
    return (config as any)[`taxa${prazo}`] || 0;
  };

  const handleSelectVal = (v: number) => {
    setSelValor(v);
    setShowRes(false);
    // On mobile, open the terms modal
    if (window.innerWidth < 768) {
      setShowTermsModal(true);
    }
  };

  const calculate = () => {
    if (!selPrazo) {
      alert("Selecione o prazo!");
      return;
    }
    setShowRes(true);
  };

  const reset = () => {
    setSelValor(0);
    setCardLimit(0);
    setSelPrazo(0);
    setSelParcelas(0);
    setShowRes(false);
    setShowModal(false);
    setShowTermsModal(false);
    setSent(false);
    setLead({ name: '', whats: '', city: '', pix: '', occupation: '', occupationDetail: '' });
    setView('home');
  };

  const isCardModality = view === 'card-installments' || (view === 'simulator' && selParcelas > 0);

  const getCardRate = (n: number) => {
    return (config as any)[`cardRate${n}`] || 0;
  };

  const currentRatePercent = isCardModality ? (getCardRate(selParcelas) + config.cardProfitPercent) : getRate(selPrazo);
  const feeAmount = isCardModality ? (cardLimit * (currentRatePercent / 100)) : (selValor * (currentRatePercent / 100));
  const total = isCardModality ? cardLimit : (selValor + feeAmount);
  const liquidAmount = isCardModality ? (cardLimit - feeAmount) : selValor;

  const sendToZap = async () => {
    if (!lead.name || !lead.whats || !lead.city) {
      alert("Preencha todos os campos!");
      return;
    }
    const occupationText = lead.occupation === 'Autonomo' ? `Autônomo (${lead.occupationDetail})` : lead.occupation;
    const modalityText = isCardModality ? `LIMITE DO CARTÃO` : `EMPRÉSTIMO (${selPrazo} dias)`;
    const valueText = isCardModality 
      ? `*Limite:* R$ ${cardLimit.toFixed(2)}\n*Parcelas:* ${selParcelas}x\n*Valor Líquido:* R$ ${liquidAmount.toFixed(2)}` 
      : `*Valor Solicitado:* R$ ${selValor.toFixed(2)}\n*Total a Pagar:* R$ ${total.toFixed(2)}`;
    
    // Save to Supabase
    if (supabase) {
      const { error } = await supabase
        .from('leads')
        .insert([{
          name: lead.name,
          whatsapp: lead.whats,
          pix: lead.pix,
          city: lead.city,
          occupation: occupationText,
          modality: modalityText,
          amount: isCardModality ? cardLimit : selValor,
          installments: isCardModality ? selParcelas : 1,
          liquid_amount: liquidAmount,
          total_to_pay: total
        }]);
      
      if (error) {
        console.error('Error saving lead to Supabase:', error);
      }
    }

    const msg = `*SOLICITAÇÃO DE ${isCardModality ? 'CRÉDITO NO CARTÃO' : 'EMPRÉSTIMO'}*\n\n*Modalidade:* ${modalityText}\n*Usuario:* ${lead.name}\n*WhatsApp:* ${lead.whats}\n*Chave Pix:* ${lead.pix}\n*Cidade:* ${lead.city}\n*Ocupação:* ${occupationText}\n\n${valueText}`;
    window.open(`https://wa.me/${config.whats}?text=${encodeURIComponent(msg)}`);
    setSent(true);
  };

  return (
    <div className="pb-0">
      {/* Hero Section */}
      <div className="relative h-[350px] overflow-hidden shadow-inner transition-all duration-500">
        {/* PC Cover */}
        <div 
          className="hidden md:block absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${config.capa}')` }}
        />
        {/* Mobile Cover */}
        <div 
          className="md:hidden absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${config.capaMobile || config.capa}')` }}
        />
        
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-4">
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-4xl md:text-5xl font-black drop-shadow-lg uppercase"
          >
            {config.titulo}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl opacity-90"
          >
            {config.subtitulo}
          </motion.p>
        </div>
      </div>

      {/* Step by Step Section */}
      <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
        <div className="text-center mb-6">
          <h2 className="text-xl font-black text-black uppercase tracking-widest">COMO FUNCIONA</h2>
          <div className="h-1 w-12 bg-yellow-400 mx-auto mt-1 rounded-full"></div>
        </div>
        <div className="grid grid-cols-3 gap-2 md:gap-6">
          {[
            { title: 'Simule seu Crédito', desc: 'Escolha o valor e o prazo.' },
            { title: 'Preencha os Dados', desc: 'Informe seus dados básicos.' },
            { title: 'Receba via PIX', desc: 'Dinheiro na conta em minutos.' }
          ].map((item, idx) => (
            <div key={idx} className="p-3 md:p-5 bg-white rounded-2xl shadow-lg border-t-2 border-yellow-400 text-center group hover:bg-black transition-colors duration-300">
              <h3 className="text-xs md:text-sm font-black mb-1 text-gray-800 group-hover:text-yellow-400 transition-colors leading-tight">{item.title}</h3>
              <p className="text-[10px] md:text-xs text-gray-500 group-hover:text-gray-300 transition-colors leading-tight">{item.desc}</p>
            </div>
          ))}
        </div>

        {view === 'home' && (config.desenrolaAtivo || config.cardAtivo) && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 flex flex-col items-center gap-4 px-4"
          >
            <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight mb-2">Escolha a modalidade</h3>
            {config.desenrolaAtivo && (
              <button 
                onClick={() => {
                  setView('simulator');
                  window.scrollTo({ top: 400, behavior: 'smooth' });
                }}
                className="w-full max-w-md bg-black text-yellow-400 font-black px-6 py-4 md:px-8 md:py-5 rounded-xl md:rounded-2xl text-lg md:text-xl shadow-2xl hover:bg-gray-900 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
              >
                DESENROLA AGORA <ArrowRight size={24} />
              </button>
            )}
            {config.cardAtivo && (
              <button 
                onClick={() => {
                  setView('card-limit');
                  window.scrollTo({ top: 400, behavior: 'smooth' });
                }}
                className="w-full max-w-md bg-white text-black border-2 border-black font-black px-6 py-4 md:px-8 md:py-5 rounded-xl md:rounded-2xl text-lg md:text-xl shadow-xl hover:bg-gray-50 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
              >
                LIMITE DO CARTÃO <ArrowRight size={24} />
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* Main Content (Simulator) */}
      <AnimatePresence mode="wait">
        {view === 'simulator' && (
          <motion.div 
            key="simulator-content"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="max-w-6xl mx-auto px-4 relative z-10 pb-20"
          >
            <div className="flex justify-start mb-6">
              <button 
                onClick={() => setView('home')}
                className="text-gray-500 font-bold flex items-center gap-2 hover:text-black transition"
              >
                <X size={20} /> Voltar para o Início
              </button>
            </div>

            {/* Fixed Values Grid */}
        <div className="grid grid-cols-3 md:grid-cols-3 gap-3 md:gap-6 mb-12">
          {valoresList.map((v, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -8 }}
              className="bg-white p-4 md:p-8 rounded-2xl shadow-xl text-center border-b-4 md:border-b-8 border-yellow-400 transition"
            >
              <span className="hidden md:block text-gray-400 font-bold uppercase text-[10px] md:text-xs">Crédito Pré-Aprovado</span>
              <h2 className="text-lg md:text-3xl font-black text-gray-800 my-1 md:my-2">R$ {v.toLocaleString('pt-BR')}</h2>
              <button 
                onClick={() => handleSelectVal(v)}
                className="w-full bg-yellow-50 text-black font-black py-1 md:py-2 rounded-lg hover:bg-yellow-400 transition text-xs md:text-base"
              >
                Escolher
              </button>
            </motion.div>
          ))}
        </div>

        {/* Custom Simulator */}
        <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-white">
          <div className="max-w-xl mx-auto">
            <label className="block text-center font-black text-gray-800 text-2xl mb-4">Valor Personalizado</label>
            <div className="relative">
              <span className="absolute left-4 top-4 text-2xl font-bold text-gray-400">R$</span>
              <input 
                type="number" 
                value={selValor || ''}
                onChange={(e) => {
                  setSelValor(parseFloat(e.target.value) || 0);
                  setShowRes(false);
                }}
                className="w-full p-4 pl-14 text-2xl font-bold border-2 border-yellow-100 rounded-2xl focus:border-yellow-400 outline-none transition" 
                placeholder="0,00"
              />
              
              {/* Mobile Simular Button */}
              <div className="md:hidden mt-4">
                <button 
                  onClick={() => {
                    if (selValor > 0) setShowTermsModal(true);
                    else alert("Digite um valor!");
                  }}
                  className="w-full bg-black text-yellow-400 font-black py-3 rounded-lg shadow-lg flex items-center justify-center gap-2"
                >
                  SIMULAR PRAZOS <ArrowRight size={20} />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {selValor > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-8 overflow-hidden hidden md:block"
                >
                  <p className="text-center font-bold text-gray-600 mb-4 uppercase tracking-widest text-sm">Escolha o prazo (dias)</p>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {prazosList.map((p, i) => (
                      <button 
                        key={i}
                        onClick={() => {
                          setSelPrazo(p);
                          setShowRes(true);
                        }}
                        className={`px-4 py-3 rounded-xl font-black transition border-2 ${
                          selPrazo === p 
                            ? 'bg-black text-yellow-400 border-black' 
                            : 'border-gray-100 text-gray-600 hover:border-yellow-400'
                        }`}
                      >
                        {p} dias
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

              <AnimatePresence>
                {showRes && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-8 p-6 bg-black rounded-2xl text-white text-center shadow-xl border-b-4 border-yellow-400"
                  >
                    <div className="space-y-1 mb-4">
                      <div className="flex justify-between text-sm opacity-80">
                        <span>Valor Solicitado:</span>
                        <span className="text-yellow-400">R$ {selValor.toFixed(2)}</span>
                      </div>
                      <div className="h-px bg-white/20 my-2"></div>
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total a Pagar:</span>
                        <span className="text-yellow-400">R$ {total.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <p className="text-sm opacity-90">Pagamento único em {selPrazo} dias</p>
                    
                    <button 
                      onClick={() => setShowModal(true)}
                      className="mt-6 w-full bg-yellow-400 text-black font-black py-2.5 md:py-3 rounded-lg md:rounded-xl hover:bg-white flex items-center justify-center gap-2 transition-transform active:scale-95"
                    >
                      PROSSEGUIR <ArrowRight size={20} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
          </div>
        </div>
      </motion.div>
    )}

    {view === 'card-limit' && (
      <motion.div 
        key="card-limit-content"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="max-w-6xl mx-auto px-4 relative z-10 pb-20"
      >
        <div className="flex justify-start mb-6">
          <button 
            onClick={() => setView('home')}
            className="text-gray-500 font-bold flex items-center gap-2 hover:text-black transition"
          >
            <X size={20} /> Voltar para o Início
          </button>
        </div>

        <div className="bg-white/90 backdrop-blur-md p-10 rounded-3xl shadow-2xl border border-white max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="mb-8"
          >
            <div className="w-20 h-20 bg-black text-yellow-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Shield size={40} />
            </div>
            <h2 className="text-3xl font-black text-gray-800 uppercase mb-2">Limite do Cartão</h2>
            <p className="text-gray-500 font-medium">Simule quanto você pode receber usando o limite do seu cartão.</p>
          </motion.div>

          <div className="space-y-6">
            <div>
              <label className="block text-left font-black text-gray-700 text-sm uppercase mb-2 ml-1">Insira o valor do seu limite</label>
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-400">R$</span>
                <input 
                  type="number" 
                  value={cardLimit || ''}
                  onChange={(e) => setCardLimit(parseFloat(e.target.value) || 0)}
                  className="w-full p-5 pl-16 text-3xl font-black border-2 border-gray-100 rounded-2xl focus:border-black outline-none transition-all shadow-inner" 
                  placeholder="0,00"
                />
              </div>
            </div>

            <button 
              onClick={() => {
                if (cardLimit > 0) {
                  setView('card-installments');
                } else {
                  alert("Por favor, insira um valor de limite válido.");
                }
              }}
              className="w-full bg-black text-yellow-400 font-black py-3.5 md:py-5 rounded-lg md:rounded-2xl text-base md:text-xl shadow-2xl hover:bg-gray-900 transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3"
            >
              CONTINUAR SIMULAÇÃO <ArrowRight size={24} />
            </button>
            
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">
              Liberação sujeita a análise e disponibilidade de limite.
            </p>
          </div>
        </div>
      </motion.div>
    )}

    {view === 'card-installments' && (
      <motion.div 
        key="card-installments-content"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="max-w-6xl mx-auto px-4 relative z-10 pb-20"
      >
        <div className="flex justify-start mb-6">
          <button 
            onClick={() => setView('card-limit')}
            className="text-gray-500 font-bold flex items-center gap-2 hover:text-black transition"
          >
            <X size={20} /> Voltar
          </button>
        </div>

        <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-white max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-gray-800 uppercase mb-2">Quantidade de Parcelas</h2>
            <p className="text-gray-500 font-medium">Selecione em quantas vezes deseja parcelar no seu cartão.</p>
            <div className="mt-4 bg-black text-yellow-400 inline-block px-6 py-2 rounded-full font-black text-xl">
              LIMITE: R$ {cardLimit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-4 gap-3 md:gap-4 mb-10">
            {Array.from({ length: 12 }, (_, i) => i + 1).map(n => (
              <button 
                key={n}
                onClick={() => {
                  setSelParcelas(n);
                  setShowRes(true);
                }}
                className={`p-3 md:p-6 rounded-lg md:rounded-2xl font-black text-lg md:text-2xl transition-all border-2 flex flex-col items-center justify-center gap-1 ${
                  selParcelas === n 
                    ? 'bg-black text-yellow-400 border-black shadow-xl scale-105' 
                    : 'bg-white text-gray-700 border-gray-100 hover:border-yellow-400 hover:bg-yellow-50'
                }`}
              >
                {n}x
                <span className="text-[8px] md:text-[10px] uppercase tracking-widest opacity-60">Parcelas</span>
              </button>
            ))}
          </div>

          <AnimatePresence>
            {showRes && selParcelas > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-8 bg-black rounded-3xl text-white shadow-2xl border-b-8 border-yellow-400"
              >
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-white/10 pb-2">
                      <span className="text-gray-400 font-bold uppercase text-[10px]">Valor do Limite:</span>
                      <span className="text-lg md:text-xl font-black">R$ {cardLimit.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-yellow-400 font-black uppercase text-xs">Você Recebe:</span>
                      <span className="text-2xl md:text-3xl font-black text-yellow-400">R$ {liquidAmount.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="text-center md:text-right">
                    <p className="text-sm text-gray-400 mb-4 uppercase font-bold">Parcelamento em {selParcelas}x de R$ {(cardLimit / selParcelas).toFixed(2)}</p>
                    <button 
                      onClick={() => setShowModal(true)}
                      className="w-full bg-yellow-400 text-black font-black py-3 md:py-5 rounded-lg md:rounded-2xl text-sm md:text-xl hover:bg-white transition-all transform active:scale-95 flex items-center justify-center gap-3 shadow-lg"
                    >
                      CONTRATAR AGORA <ArrowRight size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    )}
  </AnimatePresence>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12 mt-12 relative">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h3 className="text-xl font-black text-gray-800 mb-4 uppercase tracking-tighter">{config.footerTitulo}</h3>
          <p className="text-gray-500 text-sm mb-6">
            {config.footerSubtitulo}
          </p>
          <div className="flex justify-center gap-6 text-gray-400 mb-8">
            {config.showWhatsapp && (
              <a 
                href={`https://wa.me/${config.whats}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-green-500 cursor-pointer transition"
              >
                <MessageCircle size={24} />
              </a>
            )}
            {config.showInstagram && (
              <a 
                href={config.instagramUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-pink-500 cursor-pointer transition"
              >
                <Instagram size={24} />
              </a>
            )}
            <Shield size={24} className="hover:text-yellow-400 cursor-pointer transition" />
          </div>
          <div className="text-xs text-gray-400 uppercase tracking-widest">
            © 2026 Todos os direitos reservados
          </div>
        </div>

        {/* Admin Access Icon */}
        <button 
          onClick={onAdminAccess}
          className="absolute bottom-4 left-4 p-2 text-gray-200 hover:text-yellow-400 transition-colors"
          title="Painel Administrativo"
        >
          <Settings size={20} />
        </button>
      </footer>

      {/* Terms Modal (Mobile) */}
      <AnimatePresence>
        {showTermsModal && (
          <div className="fixed inset-0 bg-black/80 flex items-end md:items-center justify-center p-0 md:p-4 z-[100]">
            <motion.div 
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              className="bg-white w-full max-w-md p-8 rounded-t-3xl md:rounded-3xl relative"
            >
              <button 
                onClick={() => setShowTermsModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
              
              <div className="text-center mb-6">
                <span className="text-gray-400 font-bold uppercase text-xs">Valor Personalizado</span>
                <h3 className="text-3xl font-black text-black">R$ {selValor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
              </div>

              <p className="text-center font-bold text-gray-600 mb-4 uppercase tracking-widest text-sm">Escolha o prazo (dias)</p>
              <div className="grid grid-cols-3 gap-2 mb-8">
                {prazosList.map((p, i) => (
                  <button 
                    key={i}
                    onClick={() => {
                      setSelPrazo(p);
                      // On mobile we show result in the modal
                    }}
                    className={`px-2 py-4 rounded-xl font-black transition border-2 text-sm ${
                      selPrazo === p 
                        ? 'bg-black text-yellow-400 border-black' 
                        : 'border-gray-100 text-gray-600 hover:border-yellow-400'
                    }`}
                  >
                    {p} dias
                  </button>
                ))}
              </div>

              {selPrazo > 0 && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-8 p-6 bg-black rounded-2xl text-white text-center shadow-xl border-b-4 border-yellow-400"
                >
                  <div className="space-y-1 mb-4 text-left">
                    <div className="flex justify-between text-sm opacity-80">
                      <span>Valor Solicitado:</span>
                      <span className="text-yellow-400">R$ {selValor.toFixed(2)}</span>
                    </div>
                    <div className="h-px bg-white/20 my-2"></div>
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total a Pagar:</span>
                      <span className="text-yellow-400">R$ {total.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <p className="text-sm opacity-90">Pagamento único em {selPrazo} dias</p>
                  
                  <button 
                    onClick={() => {
                      setShowTermsModal(false);
                      setShowModal(true);
                    }}
                    className="mt-6 w-full bg-yellow-400 text-black font-black py-3 rounded-xl hover:bg-white flex items-center justify-center gap-2 transition-transform active:scale-95"
                  >
                    PROSSEGUIR <ArrowRight size={20} />
                  </button>
                </motion.div>
              )}

              <button 
                onClick={() => setShowTermsModal(false)}
                className="w-full text-gray-400 font-medium py-2 hover:text-gray-600"
              >
                Voltar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Lead Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[100]">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md p-8 rounded-3xl relative"
            >
              <button 
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
              <h3 className="text-2xl font-black mb-6 text-gray-800">
                {sent ? 'Pedido Enviado!' : 'Finalizar Pedido'}
              </h3>
              
              {sent ? (
                <div className="text-center space-y-6">
                  <div className="bg-yellow-50 p-6 rounded-2xl text-black font-medium border border-yellow-200">
                    Seu pedido foi encaminhado para o nosso WhatsApp. Em breve entraremos em contato!
                  </div>
                  <button 
                    onClick={reset}
                    className="w-full bg-black text-yellow-400 font-black py-3 md:py-4 rounded-lg md:rounded-xl text-base md:text-lg shadow-lg hover:bg-gray-900 transition flex items-center justify-center gap-2"
                  >
                    EFETUAR NOVA SIMULAÇÃO <RefreshCcw size={20} />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="Nome Completo" 
                    value={lead.name}
                    onChange={e => setLead({...lead, name: e.target.value})}
                    className="w-full p-4 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <input 
                    type="text" 
                    placeholder="Seu WhatsApp" 
                    value={lead.whats}
                    onChange={e => setLead({...lead, whats: e.target.value})}
                    className="w-full p-4 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <input 
                    type="text" 
                    placeholder="Chave Pix para Recebimento" 
                    value={lead.pix}
                    onChange={e => setLead({...lead, pix: e.target.value})}
                    className="w-full p-4 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <input 
                    type="text" 
                    placeholder="Endereço / Cidade" 
                    value={lead.city}
                    onChange={e => setLead({...lead, city: e.target.value})}
                    className="w-full p-4 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700 ml-1">Natureza da ocupação</label>
                    <div className="relative">
                      <select 
                        value={lead.occupation}
                        onChange={e => setLead({...lead, occupation: e.target.value})}
                        className="w-full p-4 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-yellow-400 appearance-none pr-10"
                      >
                        <option value="">(Clique aqui!)</option>
                        <option value="Empregado CLT">Empregado CLT</option>
                        <option value="Servidor publico">Servidor público</option>
                        <option value="Autonomo">Autônomo</option>
                        <option value="Aposentado/Pensionista">Aposentado/Pensionista</option>
                        <option value="Desempregado">Desempregado</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <ChevronDown size={20} />
                      </div>
                    </div>
                  </div>

                  {lead.occupation === 'Autonomo' && (
                    <motion.input 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      type="text" 
                      placeholder="Descreva sua atividade autônoma" 
                      value={lead.occupationDetail}
                      onChange={e => setLead({...lead, occupationDetail: e.target.value})}
                      className="w-full p-4 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-yellow-400"
                    />
                  )}

                  <button 
                    onClick={sendToZap}
                    className="w-full bg-black text-yellow-400 font-black py-3 md:py-4 rounded-lg md:rounded-xl text-base md:text-lg shadow-lg hover:bg-gray-900 transition flex items-center justify-center gap-2"
                  >
                    CONTRATAR AGORA <MessageCircle size={24} />
                  </button>
                  <button 
                    onClick={() => setShowModal(false)}
                    className="w-full text-gray-400 font-medium py-2 hover:text-gray-600"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
