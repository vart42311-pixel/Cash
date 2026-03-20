import React, { useState, useEffect } from 'react';
import { AppConfig, DEFAULT_CONFIG } from './types';
import { AdminPanel } from './components/AdminPanel';
import { ClientSite } from './components/ClientSite';
import { AdminLogin } from './components/AdminLogin';
import { Eye, Settings } from 'lucide-react';
import { supabase } from './lib/supabase';

export default function App() {
  const [activeTab, setActiveTab] = useState<'client' | 'admin'>('client');
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<AppConfig>(() => {
    const saved = localStorage.getItem('sys_loan_v1');
    if (saved) {
      try {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      } catch (e) {
        return DEFAULT_CONFIG;
      }
    }
    return DEFAULT_CONFIG;
  });

  useEffect(() => {
    const fetchConfig = async () => {
      if (!supabase) return;
      
      const { data, error } = await supabase
        .from('config')
        .select('settings')
        .single();
      
      if (data && data.settings) {
        setConfig(prev => ({ ...prev, ...data.settings }));
      } else if (error && error.code === 'PGRST116') {
        // No config found, initialize it
        await supabase.from('config').insert([{ id: 1, settings: DEFAULT_CONFIG }]);
      }
    };

    fetchConfig();

    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

      return () => subscription.unsubscribe();
    } else {
      setLoading(false);
    }
  }, []);

  const handleSaveConfig = async (newConfig: AppConfig) => {
    setConfig(newConfig);
    localStorage.setItem('sys_loan_v1', JSON.stringify(newConfig));

    if (supabase) {
      const { error } = await supabase
        .from('config')
        .upsert({ id: 1, settings: newConfig });
      
      if (error) {
        console.error('Error saving config to Supabase:', error);
      }
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
      setActiveTab('client');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <main>
        {activeTab === 'client' ? (
          <ClientSite config={config} onAdminAccess={() => setActiveTab('admin')} />
        ) : !session ? (
          <AdminLogin onLoginSuccess={() => setActiveTab('admin')} onBack={() => setActiveTab('client')} />
        ) : (
          <div className="pt-12">
            <div className="max-w-4xl mx-auto px-6 flex justify-between items-center mb-6">
              <button 
                onClick={handleLogout}
                className="text-red-500 font-bold text-xs uppercase tracking-widest hover:text-red-700 transition"
              >
                Sair do Painel
              </button>
              <button 
                onClick={() => setActiveTab('client')}
                className="bg-black text-white px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition"
              >
                Voltar para o Site
              </button>
            </div>
            <AdminPanel config={config} onSave={handleSaveConfig} />
          </div>
        )}
      </main>
    </div>
  );
}
