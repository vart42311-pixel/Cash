import React, { useState, useEffect } from 'react';
import { AppConfig, DEFAULT_CONFIG } from '../types';
import { Shield, Save, RefreshCcw, CreditCard, Settings as SettingsIcon, Layout, List, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../lib/supabase';

interface AdminPanelProps {
  config: AppConfig;
  onSave: (newConfig: AppConfig) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ config, onSave }) => {
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);
  const [activeTab, setActiveTab] = useState<'general' | 'desenrola' | 'card' | 'footer' | 'leads'>('general');
  const [leads, setLeads] = useState<any[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  useEffect(() => {
    if (activeTab === 'leads') {
      fetchLeads();
    }
  }, [activeTab]);

  const fetchLeads = async () => {
    if (!supabase) return;
    setLoadingLeads(true);
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setLeads(data);
    if (error) console.error('Error fetching leads:', error);
    setLoadingLeads(false);
  };

  const deleteLead = async (id: number) => {
    if (!supabase || !confirm('Deseja realmente excluir este lead?')) return;
    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (!error) {
      setLeads(prev => prev.filter(l => l.id !== id));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    const field = id.replace('adm-', '');
    setLocalConfig(prev => ({
      ...prev,
      [field]: ['taxa5', 'taxa7', 'taxa12', 'taxa15', 'taxa20', 'taxa30', 'valor1', 'valor2', 'valor3', 'cardProfitPercent', 'cardRate1', 'cardRate2', 'cardRate3', 'cardRate4', 'cardRate5', 'cardRate6', 'cardRate7', 'cardRate8', 'cardRate9', 'cardRate10', 'cardRate11', 'cardRate12'].includes(field) 
        ? parseFloat(value) || 0 
        : value
    }));
  };

  const handleToggle = (field: keyof AppConfig) => {
    setLocalConfig(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleSave = () => {
    onSave(localConfig);
    alert("✅ Configurações Salvas com Sucesso!");
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-12 p-6 max-w-4xl mx-auto"
    >
      <div className="bg-white p-8 rounded-2xl shadow-2xl border-t-4 border-yellow-400">
        <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
          <Shield className="text-yellow-400" /> Painel Administrativo
        </h2>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b pb-4 flex-wrap">
          <button 
            onClick={() => setActiveTab('general')}
            className={`px-6 py-2 rounded-xl font-black text-sm uppercase transition-all flex items-center gap-2 ${activeTab === 'general' ? 'bg-black text-yellow-400' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            <SettingsIcon size={18} /> Geral
          </button>
          <button 
            onClick={() => setActiveTab('desenrola')}
            className={`px-6 py-2 rounded-xl font-black text-sm uppercase transition-all flex items-center gap-2 ${activeTab === 'desenrola' ? 'bg-black text-yellow-400' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            <RefreshCcw size={18} /> Desenrola Agora
          </button>
          <button 
            onClick={() => setActiveTab('card')}
            className={`px-6 py-2 rounded-xl font-black text-sm uppercase transition-all flex items-center gap-2 ${activeTab === 'card' ? 'bg-black text-yellow-400' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            <CreditCard size={18} /> Limite do Cartão
          </button>
          <button 
            onClick={() => setActiveTab('footer')}
            className={`px-6 py-2 rounded-xl font-black text-sm uppercase transition-all flex items-center gap-2 ${activeTab === 'footer' ? 'bg-black text-yellow-400' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            <Layout size={18} /> Rodapé
          </button>
          <button 
            onClick={() => setActiveTab('leads')}
            className={`px-6 py-2 rounded-xl font-black text-sm uppercase transition-all flex items-center gap-2 ${activeTab === 'leads' ? 'bg-black text-yellow-400' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            <List size={18} /> Leads
          </button>
        </div>

        {activeTab === 'general' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Título da Capa</label>
              <input 
                type="text" 
                id="adm-titulo" 
                value={localConfig.titulo || ''}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition mb-4" 
                placeholder="CRÉDITO NA HORA"
              />
              <label className="block text-sm font-bold text-gray-700 mb-1">Subtítulo da Capa</label>
              <input 
                type="text" 
                id="adm-subtitulo" 
                value={localConfig.subtitulo || ''}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" 
                placeholder="Simule agora seu empréstimo no cartão"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">URL da Imagem de Capa (PC)</label>
              <input 
                type="text" 
                id="adm-capa" 
                value={localConfig.capa || ''}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" 
                placeholder="https://link-da-imagem.jpg"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">URL da Imagem de Capa (Mobile)</label>
              <input 
                type="text" 
                id="adm-capaMobile" 
                value={localConfig.capaMobile || ''}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" 
                placeholder="https://link-da-imagem-mobile.jpg"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">WhatsApp de Recebimento</label>
              <input 
                type="text" 
                id="adm-whats" 
                value={localConfig.whats || ''}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" 
                placeholder="5581900000000"
              />
            </div>
          </div>
        )}

        {activeTab === 'desenrola' && (
          <div className="space-y-8">
            <div className="p-6 bg-yellow-50 rounded-2xl border border-yellow-100 flex items-center justify-between">
              <div>
                <h3 className="font-black text-gray-800 uppercase text-sm tracking-widest">Status da Modalidade</h3>
                <p className="text-xs text-gray-500">Ative ou desative a modalidade "Desenrola Agora" no site.</p>
              </div>
              <button 
                onClick={() => handleToggle('desenrolaAtivo')}
                className={`w-14 h-7 rounded-full relative transition-colors ${localConfig.desenrolaAtivo ? 'bg-yellow-400' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${localConfig.desenrolaAtivo ? 'right-1' : 'left-1'}`}></div>
              </button>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-black text-gray-800 mb-4 uppercase text-sm tracking-widest">Configuração de Prazos e Taxas</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {[5, 7, 12, 15, 20, 30].map(p => (
                  <div key={p} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-gray-700">{p} Dias</span>
                      <button 
                        onClick={() => handleToggle(`ativo${p}` as keyof AppConfig)}
                        className={`w-12 h-6 rounded-full relative transition-colors ${localConfig[`ativo${p}` as keyof AppConfig] ? 'bg-yellow-400' : 'bg-gray-300'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${localConfig[`ativo${p}` as keyof AppConfig] ? 'right-1' : 'left-1'}`}></div>
                      </button>
                    </div>
                    <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Taxa (%)</label>
                    <input 
                      type="number" 
                      id={`adm-taxa${p}`} 
                      step="0.1" 
                      value={localConfig[`taxa${p}` as keyof AppConfig] as number ?? 0} 
                      onChange={handleChange} 
                      disabled={!localConfig[`ativo${p}` as keyof AppConfig]}
                      className={`w-full p-2 border rounded-lg outline-none transition ${localConfig[`ativo${p}` as keyof AppConfig] ? 'bg-white focus:ring-2 focus:ring-yellow-400' : 'bg-gray-200 cursor-not-allowed'}`} 
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Valor Fixo 1 (R$)</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-gray-400 font-bold">R$</span>
                  <input type="number" id="adm-valor1" value={localConfig.valor1 ?? 0} onChange={handleChange} className="w-full p-3 pl-10 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Valor Fixo 2 (R$)</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-gray-400 font-bold">R$</span>
                  <input type="number" id="adm-valor2" value={localConfig.valor2 ?? 0} onChange={handleChange} className="w-full p-3 pl-10 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Valor Fixo 3 (R$)</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-gray-400 font-bold">R$</span>
                  <input type="number" id="adm-valor3" value={localConfig.valor3 ?? 0} onChange={handleChange} className="w-full p-3 pl-10 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'card' && (
          <div className="space-y-8">
            <div className="p-6 bg-yellow-50 rounded-2xl border border-yellow-100 flex items-center justify-between">
              <div>
                <h3 className="font-black text-gray-800 uppercase text-sm tracking-widest">Status da Modalidade</h3>
                <p className="text-xs text-gray-500">Ative ou desative a modalidade "Limite do Cartão" no site.</p>
              </div>
              <button 
                onClick={() => handleToggle('cardAtivo')}
                className={`w-14 h-7 rounded-full relative transition-colors ${localConfig.cardAtivo ? 'bg-yellow-400' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${localConfig.cardAtivo ? 'right-1' : 'left-1'}`}></div>
              </button>
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <label className="block text-sm font-black text-gray-800 uppercase tracking-tight mb-2">Percentual de Lucro (%)</label>
              <p className="text-xs text-gray-500 mb-4">Este percentual será somado à taxa da parcela selecionada.</p>
              <div className="relative max-w-xs">
                <input 
                  type="number" 
                  id="adm-cardProfitPercent" 
                  value={localConfig.cardProfitPercent ?? 0} 
                  onChange={handleChange} 
                  className="w-full p-4 border-2 border-yellow-200 rounded-xl bg-white focus:border-yellow-400 outline-none transition font-black text-xl" 
                />
                <span className="absolute right-4 top-4 font-black text-gray-400">%</span>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-black text-gray-800 mb-6 uppercase text-sm tracking-widest">Taxas por Quantidade de Parcelas</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 12 }, (_, i) => i + 1).map(n => (
                  <div key={n} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <label className="block text-xs font-black text-gray-700 uppercase mb-2">{n}x Parcela</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        id={`adm-cardRate${n}`} 
                        step="0.01"
                        value={localConfig[`cardRate${n}` as keyof AppConfig] as number ?? 0} 
                        onChange={handleChange} 
                        className="w-full p-3 border rounded-lg bg-white focus:ring-2 focus:ring-yellow-400 outline-none transition font-bold" 
                      />
                      <span className="absolute right-3 top-3 text-gray-300 text-xs">%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'footer' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Título do Rodapé</label>
              <input 
                type="text" 
                id="adm-footerTitulo" 
                value={localConfig.footerTitulo || ''}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" 
                placeholder="SISTEMA DE CRÉDITO INTELIGENTE"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Subtítulo do Rodapé</label>
              <textarea 
                id="adm-footerSubtitulo" 
                value={localConfig.footerSubtitulo || ''}
                onChange={handleChange}
                rows={3}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-yellow-400 outline-none transition" 
                placeholder="Crédito rápido e fácil através do seu cartão. Sujeito a análise de crédito."
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-bold text-gray-700">Exibir Instagram</span>
                  <button 
                    onClick={() => handleToggle('showInstagram')}
                    className={`w-12 h-6 rounded-full relative transition-colors ${localConfig.showInstagram ? 'bg-yellow-400' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${localConfig.showInstagram ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Link do Instagram</label>
                <input 
                  type="text" 
                  id="adm-instagramUrl" 
                  value={localConfig.instagramUrl || ''}
                  onChange={handleChange}
                  disabled={!localConfig.showInstagram}
                  className={`w-full p-2 border rounded-lg outline-none transition ${localConfig.showInstagram ? 'bg-white focus:ring-2 focus:ring-yellow-400' : 'bg-gray-200 cursor-not-allowed'}`} 
                  placeholder="https://instagram.com/seuusuario"
                />
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-bold text-gray-700">Exibir WhatsApp</span>
                  <button 
                    onClick={() => handleToggle('showWhatsapp')}
                    className={`w-12 h-6 rounded-full relative transition-colors ${localConfig.showWhatsapp ? 'bg-yellow-400' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${localConfig.showWhatsapp ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
                <p className="text-xs text-gray-400">Usa o mesmo número configurado na aba Geral.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'leads' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-gray-800 uppercase text-sm tracking-widest">Leads Recebidos</h3>
              <button 
                onClick={fetchLeads}
                className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                title="Atualizar"
              >
                <RefreshCcw size={18} className={loadingLeads ? 'animate-spin' : ''} />
              </button>
            </div>

            {loadingLeads ? (
              <div className="text-center py-12 text-gray-400 font-bold">Carregando leads...</div>
            ) : leads.length === 0 ? (
              <div className="text-center py-12 text-gray-400 font-bold bg-gray-50 rounded-2xl border-2 border-dashed">Nenhum lead encontrado.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b text-[10px] uppercase font-black text-gray-400 tracking-widest">
                      <th className="py-4 px-2">Data</th>
                      <th className="py-4 px-2">Nome</th>
                      <th className="py-4 px-2">WhatsApp</th>
                      <th className="py-4 px-2">Modalidade</th>
                      <th className="py-4 px-2">Valor</th>
                      <th className="py-4 px-2">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map(lead => (
                      <tr key={lead.id} className="border-b hover:bg-gray-50 transition text-sm">
                        <td className="py-4 px-2 text-gray-500">{new Date(lead.created_at).toLocaleDateString('pt-BR')}</td>
                        <td className="py-4 px-2 font-bold text-gray-800">{lead.name}</td>
                        <td className="py-4 px-2 text-gray-600">{lead.whatsapp}</td>
                        <td className="py-4 px-2">
                          <span className="px-2 py-1 bg-black text-yellow-400 text-[10px] font-black rounded uppercase">
                            {lead.modality}
                          </span>
                        </td>
                        <td className="py-4 px-2 font-bold text-gray-800">R$ {lead.amount.toFixed(2)}</td>
                        <td className="py-4 px-2">
                          <button 
                            onClick={() => deleteLead(lead.id)}
                            className="p-2 text-red-400 hover:text-red-600 transition"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab !== 'leads' && (
          <button 
            onClick={handleSave}
            className="mt-8 w-full bg-black text-yellow-400 font-black py-4 rounded-xl hover:bg-gray-900 transition flex items-center justify-center gap-2 shadow-xl"
          >
            <Save size={20} /> SALVAR CONFIGURAÇÕES
          </button>
        )}
      </div>
    </motion.div>
  );
};
