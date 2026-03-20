export interface AppConfig {
  capa: string;
  capaMobile: string;
  titulo: string;
  subtitulo: string;
  taxa5: number;
  taxa7: number;
  taxa12: number;
  taxa15: number;
  taxa20: number;
  taxa30: number;
  ativo5: boolean;
  ativo7: boolean;
  ativo12: boolean;
  ativo15: boolean;
  ativo20: boolean;
  ativo30: boolean;
  whats: string;
  valor1: number;
  valor2: number;
  valor3: number;
  desenrolaAtivo: boolean;
  cardAtivo: boolean;
  footerTitulo: string;
  footerSubtitulo: string;
  showInstagram: boolean;
  instagramUrl: string;
  showWhatsapp: boolean;
  // Card Limit Config
  cardProfitPercent: number;
  cardRate1: number;
  cardRate2: number;
  cardRate3: number;
  cardRate4: number;
  cardRate5: number;
  cardRate6: number;
  cardRate7: number;
  cardRate8: number;
  cardRate9: number;
  cardRate10: number;
  cardRate11: number;
  cardRate12: number;
}

export const DEFAULT_CONFIG: AppConfig = {
  capa: 'https://images.unsplash.com/photo-1573163281534-dd993079ee0b?auto=format&fit=crop&w=1200&q=80',
  capaMobile: 'https://images.unsplash.com/photo-1573163281534-dd993079ee0b?auto=format&fit=crop&w=600&q=80',
  titulo: 'CRÉDITO NA HORA',
  subtitulo: 'Simule agora seu empréstimo no cartão',
  taxa5: 5,
  taxa7: 7,
  taxa12: 9,
  taxa15: 10,
  taxa20: 15,
  taxa30: 20,
  ativo5: true,
  ativo7: true,
  ativo12: true,
  ativo15: true,
  ativo20: true,
  ativo30: true,
  whats: '5581999999999',
  valor1: 300,
  valor2: 800,
  valor3: 1500,
  desenrolaAtivo: true,
  cardAtivo: true,
  footerTitulo: 'SISTEMA DE CRÉDITO INTELIGENTE',
  footerSubtitulo: 'Crédito rápido e fácil através do seu cartão. Sujeito a análise de crédito.',
  showInstagram: true,
  instagramUrl: 'https://instagram.com',
  showWhatsapp: true,
  cardProfitPercent: 10,
  cardRate1: 2,
  cardRate2: 3,
  cardRate3: 4,
  cardRate4: 5,
  cardRate5: 6,
  cardRate6: 7,
  cardRate7: 8,
  cardRate8: 9,
  cardRate9: 10,
  cardRate10: 11,
  cardRate11: 12,
  cardRate12: 13,
};
