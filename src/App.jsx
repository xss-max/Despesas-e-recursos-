import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  Plus,
  CreditCard,
  Repeat,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Building2,
  CheckCircle2,
  Trash2,
  Edit3,
  Download,
  Upload,
  ShoppingBag,
  Utensils,
  Car,
  Home as HomeIcon,
  Gamepad2,
  HeartPulse,
  GraduationCap,
  MoreHorizontal,
  X,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Zap,
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  Delete,
  Search,
  Lock,
  Mail,
  User,
  LogOut,
  Key,
  ShieldCheck,
  Eye,
  EyeOff,
  Smartphone,
  ShieldAlert,
  Users,
  UserCheck,
  UserX,
  FileText,
  BadgeAlert
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';

// ============================================================================
// CONSTANTES E CONFIGURAÇÕES
// ============================================================================

const STORAGE_USERS = 'financas_auth_users_v2';
const STORAGE_SESSION = 'financas_auth_session_v2';
const COPYRIGHT_NOTE = 'Este app é de produção do Engº Murilo Miranda da Silva e de uso restrito';

// Usuário Mestre Administrador (Engº Murilo Miranda da Silva)
const DEFAULT_ADMIN_USER = {
  id: 'admin-murilo',
  name: 'Engº Murilo Miranda da Silva',
  email: 'murilo@eng.com',
  password: 'admin',
  role: 'admin',
  createdAt: '2026-01-01',
  lastLogin: new Date().toISOString().slice(0, 10),
  status: 'ativo'
};

const CATEGORIES = [
  { id: 'mercado', label: 'Mercado', icon: ShoppingBag, color: 'bg-emerald-500', hex: '#10b981', text: 'text-emerald-600', bgLight: 'bg-emerald-50' },
  { id: 'alimentacao', label: 'Alimentação', icon: Utensils, color: 'bg-orange-500', hex: '#f97316', text: 'text-orange-600', bgLight: 'bg-orange-50' },
  { id: 'almoco', label: 'Almoço', icon: Utensils, color: 'bg-amber-500', hex: '#f59e0b', text: 'text-amber-600', bgLight: 'bg-amber-50' },
  { id: 'uber', label: 'Uber / 99', icon: Car, color: 'bg-zinc-700', hex: '#3f3f46', text: 'text-zinc-700', bgLight: 'bg-zinc-100' },
  { id: 'contas', label: 'Contas (Água/Luz)', icon: Zap, color: 'bg-sky-500', hex: '#0ea5e9', text: 'text-sky-600', bgLight: 'bg-sky-50' },
  { id: 'moradia', label: 'Moradia / Apto', icon: Building2, color: 'bg-teal-600', hex: '#0d9488', text: 'text-teal-700', bgLight: 'bg-teal-50' },
  { id: 'transporte', label: 'Transporte', icon: Car, color: 'bg-blue-500', hex: '#3b82f6', text: 'text-blue-600', bgLight: 'bg-blue-50' },
  { id: 'casa', label: 'Casa', icon: HomeIcon, color: 'bg-indigo-500', hex: '#6366f1', text: 'text-indigo-600', bgLight: 'bg-indigo-50' },
  { id: 'lazer', label: 'Lazer', icon: Gamepad2, color: 'bg-purple-500', hex: '#a855f7', text: 'text-purple-600', bgLight: 'bg-purple-50' },
  { id: 'saude', label: 'Saúde', icon: HeartPulse, color: 'bg-rose-500', hex: '#f43f5e', text: 'text-rose-600', bgLight: 'bg-rose-50' },
  { id: 'educacao', label: 'Educação', icon: GraduationCap, color: 'bg-cyan-500', hex: '#06b6d4', text: 'text-cyan-600', bgLight: 'bg-cyan-50' },
  { id: 'outros', label: 'Outros', icon: MoreHorizontal, color: 'bg-slate-500', hex: '#64748b', text: 'text-slate-600', bgLight: 'bg-slate-100' },
];

const PAYMENT_METHODS = [
  { id: 'credito', label: 'Crédito', badge: 'bg-purple-100 text-purple-700 border-purple-200' },
  { id: 'debito', label: 'Débito', badge: 'bg-blue-100 text-blue-700 border-blue-200' },
  { id: 'pix', label: 'Pix', badge: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { id: 'dinheiro', label: 'Dinheiro', badge: 'bg-amber-100 text-amber-700 border-amber-200' },
  { id: 'boleto', label: 'Boleto', badge: 'bg-slate-100 text-slate-700 border-slate-200' },
];

const FIXED_EXPENSE_SUGGESTIONS = [
  { name: 'Parcela Apto', category: 'moradia', paymentMethod: 'boleto' },
  { name: 'Escola Heitor', category: 'educacao', paymentMethod: 'boleto' },
  { name: 'Água', category: 'contas', paymentMethod: 'debito' },
  { name: 'Luz', category: 'contas', paymentMethod: 'debito' },
  { name: 'Internet', category: 'contas', paymentMethod: 'debito' },
  { name: 'Condomínio', category: 'moradia', paymentMethod: 'boleto' },
  { name: 'Plano de Saúde', category: 'saude', paymentMethod: 'debito' },
  { name: 'Celular', category: 'contas', paymentMethod: 'credito' },
];

// Próxima data de vencimento a partir do dia escolhido
const getNextDueDate = (dueDay) => {
  const day = Math.min(31, Math.max(1, parseInt(dueDay, 10) || 10));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastDayThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let due = new Date(now.getFullYear(), now.getMonth(), Math.min(day, lastDayThisMonth));
  if (due < today) {
    const lastDayNext = new Date(now.getFullYear(), now.getMonth() + 2, 0).getDate();
    due = new Date(now.getFullYear(), now.getMonth() + 1, Math.min(day, lastDayNext));
  }
  const daysLeft = Math.round((due - today) / 86400000);
  const label = `${String(due.getDate()).padStart(2, '0')}/${String(due.getMonth() + 1).padStart(2, '0')}`;
  return { date: due, label, daysLeft };
};

const BANK_THEMES = [
  { id: 'nubank', name: 'Roxo (Nubank)', gradient: 'from-purple-700 to-purple-900', accent: '#820AD1' },
  { id: 'itau', name: 'Laranja (Itaú)', gradient: 'from-orange-500 to-orange-700', accent: '#EC7000' },
  { id: 'inter', name: 'Laranja Claro (Inter)', gradient: 'from-amber-500 to-orange-600', accent: '#FF7A00' },
  { id: 'bradesco', name: 'Vermelho (Bradesco)', gradient: 'from-red-600 to-red-800', accent: '#CC092F' },
  { id: 'caixa', name: 'Azul (Caixa / BB)', gradient: 'from-blue-600 to-blue-800', accent: '#005CA9' },
  { id: 'santander', name: 'Carmesim (Santander)', gradient: 'from-rose-600 to-red-800', accent: '#EC0000' },
  { id: 'c6', name: 'Grafite (C6 / Black)', gradient: 'from-zinc-800 to-zinc-950', accent: '#242424' },
  { id: 'sicredi', name: 'Verde (Sicredi / Sicoob)', gradient: 'from-emerald-600 to-emerald-800', accent: '#3FA110' },
];

const FAMILY_MEMBERS = ['Família', 'Murilo', 'Ana', 'Filhos', 'Casa'];

const INITIAL_SAMPLE_DATA = {
  isSample: true,
  banks: [
    {
      id: 'bank-1',
      name: 'Nubank',
      balance: 3450.80,
      creditLimit: 5000.00,
      currentInvoice: 1245.50,
      dueDay: 10,
      theme: 'nubank',
    },
    {
      id: 'bank-2',
      name: 'Itaú',
      balance: 6820.00,
      creditLimit: 8500.00,
      currentInvoice: 890.00,
      dueDay: 15,
      theme: 'itau',
    },
    {
      id: 'bank-3',
      name: 'Inter',
      balance: 1420.35,
      creditLimit: 3000.00,
      currentInvoice: 310.90,
      dueDay: 5,
      theme: 'inter',
    },
  ],
  transactions: [
    {
      id: 'tx-1',
      type: 'expense',
      amount: 485.90,
      description: 'Compras do Mês - Supermercado',
      category: 'mercado',
      date: new Date().toISOString().split('T')[0],
      member: 'Família',
      paymentMethod: 'credito',
      bankId: 'bank-1',
    },
    {
      id: 'tx-2',
      type: 'expense',
      amount: 89.90,
      description: 'Abastecimento Posto Shell',
      category: 'transporte',
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      member: 'Murilo',
      paymentMethod: 'pix',
      bankId: 'bank-2',
    },
    {
      id: 'tx-3',
      type: 'expense',
      amount: 142.00,
      description: 'Jantar Pizzaria em Família',
      category: 'alimentacao',
      date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
      member: 'Família',
      paymentMethod: 'credito',
      bankId: 'bank-2',
    },
    {
      id: 'tx-4',
      type: 'income',
      amount: 4500.00,
      description: 'Salário Mensal',
      category: 'outros',
      date: new Date(Date.now() - 432000000).toISOString().split('T')[0],
      member: 'Murilo',
      paymentMethod: 'pix',
      bankId: 'bank-2',
    },
    {
      id: 'tx-5',
      type: 'income',
      amount: 3200.00,
      description: 'Salário Ana',
      category: 'outros',
      date: new Date(Date.now() - 518400000).toISOString().split('T')[0],
      member: 'Ana',
      paymentMethod: 'pix',
      bankId: 'bank-1',
    },
  ],
  subscriptions: [
    {
      id: 'sub-1',
      name: 'Parcela Apto',
      amount: 1850.00,
      billingDay: 10,
      paymentMethod: 'boleto',
      bankId: 'bank-2',
      category: 'moradia',
    },
    {
      id: 'sub-2',
      name: 'Escola Heitor',
      amount: 950.00,
      billingDay: 5,
      paymentMethod: 'boleto',
      bankId: 'bank-2',
      category: 'educacao',
    },
    {
      id: 'sub-3',
      name: 'Água',
      amount: 110.00,
      billingDay: 15,
      paymentMethod: 'debito',
      bankId: 'bank-2',
      category: 'contas',
    },
    {
      id: 'sub-4',
      name: 'Luz',
      amount: 240.00,
      billingDay: 18,
      paymentMethod: 'debito',
      bankId: 'bank-2',
      category: 'contas',
    },
    {
      id: 'sub-5',
      name: 'Internet',
      amount: 119.90,
      billingDay: 10,
      paymentMethod: 'debito',
      bankId: 'bank-2',
      category: 'contas',
    },
    {
      id: 'sub-6',
      name: 'Netflix 4K',
      amount: 59.90,
      billingDay: 12,
      paymentMethod: 'credito',
      bankId: 'bank-1',
      category: 'lazer',
    },
  ],
  quickPresets: [
    {
      id: 'qp-1',
      label: 'Padaria / Café',
      amount: 18.50,
      category: 'alimentacao',
      paymentMethod: 'pix',
      bankId: 'bank-1',
    },
    {
      id: 'qp-2',
      label: 'Combustível',
      amount: 100.00,
      category: 'transporte',
      paymentMethod: 'credito',
      bankId: 'bank-2',
    },
    {
      id: 'qp-3',
      label: 'Almoço',
      amount: 35.00,
      category: 'alimentacao',
      paymentMethod: 'debito',
      bankId: 'bank-1',
    },
    {
      id: 'qp-4',
      label: 'Mercado Rápido',
      amount: 0,
      category: 'mercado',
      paymentMethod: 'credito',
      bankId: 'bank-1',
    },
  ],
};

const formatBRL = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value) || 0);
};

const formatDateBR = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
};

const getThemeConfig = (themeId) => {
  return BANK_THEMES.find((t) => t.id === themeId) || BANK_THEMES[0];
};

const getCategoryConfig = (catId) => {
  return CATEGORIES.find((c) => c.id === catId) || CATEGORIES[CATEGORIES.length - 1];
};

const getPaymentConfig = (payId) => {
  return PAYMENT_METHODS.find((p) => p.id === payId) || PAYMENT_METHODS[0];
};

// ============================================================================
// COMPONENTE ROOT
// ============================================================================

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SESSION);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3400);
  };

  const [installPromptEvent, setInstallPromptEvent] = useState(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleTriggerInstall = async () => {
    if (installPromptEvent) {
      installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice;
      if (choice.outcome === 'accepted') {
        showToast('Aplicativo instalado no celular!');
        setInstallPromptEvent(null);
      }
    } else {
      setShowInstallGuide(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_SESSION);
    setSession(null);
    showToast('Você saiu da sua conta.', 'info');
  };

  // Se não estiver logado, exibe a tela de login
  if (!session) {
    return (
      <AuthScreen
        onLoginSuccess={(user) => {
          setSession(user);
          localStorage.setItem(STORAGE_SESSION, JSON.stringify(user));
          showToast(`Bem-vindo, ${user.name}!`);
        }}
        showToast={showToast}
        onInstallClick={handleTriggerInstall}
        showInstallGuide={showInstallGuide}
        setShowInstallGuide={setShowInstallGuide}
      />
    );
  }

  const handleUpdateSession = (updatedUser) => {
    setSession(updatedUser);
    localStorage.setItem(STORAGE_SESSION, JSON.stringify(updatedUser));
  };

  return (
    <MainApp
      session={session}
      onUpdateSession={handleUpdateSession}
      onLogout={handleLogout}
      toast={toast}
      showToast={showToast}
      onInstallClick={handleTriggerInstall}
      showInstallGuide={showInstallGuide}
      setShowInstallGuide={setShowInstallGuide}
    />
  );
}

// ============================================================================
// TELA DE AUTENTICAÇÃO
// ============================================================================

function AuthScreen({
  onLoginSuccess,
  showToast,
  onInstallClick,
  showInstallGuide,
  setShowInstallGuide,
}) {
  const [view, setView] = useState('login'); // 'login' | 'register' | 'forgot'
  const [showPassword, setShowPassword] = useState(false);

  // Botão Voltar do celular nas telas de Cadastro / Recuperação
  const authViewRef = useRef(view);
  authViewRef.current = view;
  const authPopRef = useRef(false);

  useEffect(() => {
    if (authPopRef.current) {
      authPopRef.current = false;
      return;
    }
    if (view !== 'login') {
      window.history.pushState({ authView: view }, '');
    }
  }, [view]);

  useEffect(() => {
    const onPopState = () => {
      if (showInstallGuide) {
        setShowInstallGuide(false);
        return;
      }
      if (authViewRef.current !== 'login') {
        authPopRef.current = true;
        setView('login');
        setRecoveredCode(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [showInstallGuide, setShowInstallGuide]);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');
  const [recoveredCode, setRecoveredCode] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const getUsers = () => {
    try {
      const saved = localStorage.getItem(STORAGE_USERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Garante que o Admin Master sempre exista
          if (!parsed.some((u) => u.email === DEFAULT_ADMIN_USER.email)) {
            parsed.unshift(DEFAULT_ADMIN_USER);
            localStorage.setItem(STORAGE_USERS, JSON.stringify(parsed));
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    const initialUsers = [DEFAULT_ADMIN_USER];
    localStorage.setItem(STORAGE_USERS, JSON.stringify(initialUsers));
    return initialUsers;
  };

  const saveUsers = (users) => {
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const users = getUsers();
    const user = users.find(
      (u) =>
        u.email.trim().toLowerCase() === loginEmail.trim().toLowerCase() &&
        u.password === loginPassword
    );

    if (!user) {
      showToast('E-mail ou senha incorretos.', 'error');
      return;
    }

    if (user.status === 'inativo') {
      showToast('Seu acesso está suspenso pelo Administrador.', 'error');
      return;
    }

    // Atualiza último acesso
    const updatedUsers = users.map((u) =>
      u.id === user.id ? { ...u, lastLogin: new Date().toISOString().slice(0, 10) } : u
    );
    saveUsers(updatedUsers);

    onLoginSuccess({ ...user, lastLogin: new Date().toISOString().slice(0, 10) });
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      showToast('Preencha todos os campos.', 'error');
      return;
    }
    if (regPassword.length < 4) {
      showToast('A senha deve ter pelo menos 4 caracteres.', 'error');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      showToast('As senhas não coincidem.', 'error');
      return;
    }

    const users = getUsers();
    const exists = users.some(
      (u) => u.email.trim().toLowerCase() === regEmail.trim().toLowerCase()
    );
    if (exists) {
      showToast('Este e-mail já está cadastrado.', 'error');
      return;
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: regName.trim(),
      email: regEmail.trim().toLowerCase(),
      password: regPassword,
      role: 'user',
      createdAt: new Date().toISOString().slice(0, 10),
      lastLogin: new Date().toISOString().slice(0, 10),
      status: 'ativo'
    };

    saveUsers([...users, newUser]);
    showToast('Conta criada com sucesso!');
    onLoginSuccess(newUser);
  };

  const handleForgot = (e) => {
    e.preventDefault();
    const users = getUsers();
    const user = users.find(
      (u) => u.email.trim().toLowerCase() === forgotEmail.trim().toLowerCase()
    );

    if (!user) {
      showToast('E-mail não encontrado no sistema.', 'error');
      return;
    }

    const code = Math.floor(100000 + Math.random() * 900000);
    setRecoveredCode({ email: user.email, code });
    showToast(`Código de segurança gerado: ${code}`, 'info');
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 4) {
      showToast('A senha deve ter pelo menos 4 caracteres.', 'error');
      return;
    }

    const users = getUsers();
    const updated = users.map((u) =>
      u.email === recoveredCode.email ? { ...u, password: newPassword } : u
    );
    saveUsers(updated);
    showToast('Senha redefinida com sucesso! Faça login.');
    setView('login');
    setRecoveredCode(null);
    setLoginEmail(recoveredCode.email);
    setLoginPassword('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans selection:bg-purple-300 relative px-4 py-6">
      {/* Botão de Ajuda de Instalação no Celular */}
      <div className="w-full max-w-sm mx-auto flex items-center justify-between">
        <span className="text-[11px] font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-full">
          Engº Murilo Miranda da Silva
        </span>
        <button
          onClick={onInstallClick}
          className="bg-amber-400 hover:bg-amber-300 text-purple-950 text-xs font-black px-3.5 py-1.5 rounded-2xl flex items-center gap-1.5 shadow-md active:scale-95 transition"
        >
          <Smartphone className="w-4 h-4" />
          Baixar App
        </button>
      </div>

      <div className="w-full max-w-sm mx-auto my-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/25 ring-4 ring-purple-900/60">
            <Wallet className="w-9 h-9 text-purple-950" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Finanças em Família</h1>
          <p className="text-xs text-purple-300 font-medium">
            Gestão patrimonial, cartões e despesas familiares
          </p>
        </div>

        <div className="bg-slate-900/95 border border-purple-900/60 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
          {view === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-400" />
                  Acesso ao Sistema
                </h2>
                <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-purple-950 text-amber-300 border border-amber-400/30">
                  Restrito
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="seu.email@exemplo.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-3.5 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300">Senha</label>
                  <button
                    type="button"
                    onClick={() => setView('forgot')}
                    className="text-[11px] text-amber-300 hover:underline font-semibold"
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-10 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-purple-950 font-black py-3.5 rounded-2xl text-sm shadow-lg shadow-amber-500/20 active:scale-95 transition mt-2"
              >
                Entrar no App
              </button>

              <div className="pt-3 text-center border-t border-slate-800 space-y-2">
                <p className="text-xs text-slate-400">
                  Novo usuário?{' '}
                  <button
                    type="button"
                    onClick={() => setView('register')}
                    className="text-amber-300 font-extrabold hover:underline"
                  >
                    Criar meu cadastro
                  </button>
                </p>
                <div className="p-2 bg-purple-950/40 rounded-xl border border-purple-900/40 text-[10px] text-purple-200">
                  <strong>Acesso Admin Murilo:</strong> murilo@eng.com / admin
                </div>
              </div>
            </form>
          )}

          {view === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-400" />
                  Novo Cadastro
                </h2>
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Voltar
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Nome Completo</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Seu nome ou apelido"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="seu.email@exemplo.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Senha</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Confirmar</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-purple-950 font-black py-3 rounded-2xl text-sm shadow-md active:scale-95 transition mt-2"
              >
                Cadastrar e Acessar
              </button>

              <div className="pt-2 text-center border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="text-xs text-purple-300 hover:underline"
                >
                  Já possuo cadastro? Fazer login
                </button>
              </div>
            </form>
          )}

          {view === 'forgot' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-400" />
                  Recuperar Senha
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setView('login');
                    setRecoveredCode(null);
                  }}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Voltar
                </button>
              </div>

              {!recoveredCode ? (
                <form onSubmit={handleForgot} className="space-y-3">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Informe seu e-mail cadastrado. Um código de segurança será gerado para que você redefina sua senha.
                  </p>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">E-mail Cadastrado</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        placeholder="seu.email@exemplo.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-3.5 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-purple-700 hover:bg-purple-600 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow active:scale-95 transition"
                  >
                    Gerar Código de Segurança
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-3">
                  <div className="p-3 bg-amber-400/15 border border-amber-400/40 rounded-2xl text-xs text-amber-300">
                    <p className="font-bold">Código gerado para {recoveredCode.email}:</p>
                    <p className="text-xl font-black text-amber-400 tracking-widest mt-1">
                      {recoveredCode.code}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Digite sua Nova Senha
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Mínimo 4 caracteres"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 rounded-2xl text-sm shadow active:scale-95 transition"
                  >
                    Salvar Nova Senha
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      <footer className="w-full text-center pt-4 pb-2">
        <p className="text-[11px] text-slate-400 font-semibold tracking-wide flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{COPYRIGHT_NOTE}</span>
        </p>
      </footer>

      {showInstallGuide && (
        <InstallGuideModal onClose={() => setShowInstallGuide(false)} />
      )}
    </div>
  );
}

// ============================================================================
// GUIA DE INSTALAÇÃO NO ANDROID (PWA NATIVO)
// ============================================================================

function InstallGuideModal({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-purple-800 rounded-3xl p-6 max-w-sm w-full space-y-4 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-amber-400" />
            Como Instalar no Android
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <div className="flex gap-2.5 items-start">
            <span className="w-5 h-5 rounded-full bg-amber-400 text-purple-950 font-black flex items-center justify-center shrink-0">
              1
            </span>
            <p>
              Abra o site no navegador <strong>Google Chrome</strong> do seu celular Android.
            </p>
          </div>

          <div className="flex gap-2.5 items-start">
            <span className="w-5 h-5 rounded-full bg-amber-400 text-purple-950 font-black flex items-center justify-center shrink-0">
              2
            </span>
            <p>
              Toque no menu de <strong>três pontinhos (⋮)</strong> no canto superior direito do Chrome.
            </p>
          </div>

          <div className="flex gap-2.5 items-start">
            <span className="w-5 h-5 rounded-full bg-amber-400 text-purple-950 font-black flex items-center justify-center shrink-0">
              3
            </span>
            <p>
              Toque em <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.
            </p>
          </div>

          <div className="flex gap-2.5 items-start">
            <span className="w-5 h-5 rounded-full bg-amber-400 text-purple-950 font-black flex items-center justify-center shrink-0">
              4
            </span>
            <p>
              Pronto! O app aparecerá na grade de aplicativos do celular e abrirá em tela cheia como se tivesse vindo da Play Store!
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-gradient-to-r from-amber-400 to-yellow-500 text-purple-950 font-black rounded-2xl text-xs active:scale-95 shadow"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// APLICAÇÃO PRINCIPAL COM SEGREGAÇÃO POR USUÁRIO E PAINEL ADMIN
// ============================================================================

function MainApp({
  session,
  onUpdateSession,
  onLogout,
  toast,
  showToast,
  onInstallClick,
  showInstallGuide,
  setShowInstallGuide,
}) {
  // Chave individual de dados financeiros do usuário logado (Preserva Privacidade!)
  const userStorageKey = `financas_data_user_${session.id}`;

  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(userStorageKey);
      if (saved) {
        return JSON.parse(saved);
      }
      // Se for a conta admin do Murilo e não tiver dados, inicia com o exemplo
      if (session.role === 'admin') {
        return INITIAL_SAMPLE_DATA;
      }
    } catch (e) {
      console.error(e);
    }
    return {
      isSample: false,
      banks: [
        {
          id: `bank-${Date.now()}`,
          name: 'Conta Principal',
          balance: 0,
          creditLimit: 2000,
          currentInvoice: 0,
          dueDay: 10,
          theme: 'nubank',
        },
      ],
      transactions: [],
      subscriptions: [],
      quickPresets: INITIAL_SAMPLE_DATA.quickPresets,
    };
  });

  // Salva no storage exclusivo do usuário
  useEffect(() => {
    try {
      localStorage.setItem(userStorageKey, JSON.stringify(data));
    } catch (e) {
      console.error(e);
    }
  }, [data, userStorageKey]);

  // Navegação
  const [activeTab, setActiveTab] = useState('resumo');

  // Estados do Menu do Usuário (Perfil: Nome, E-mail e Senha)
  const [profileName, setProfileName] = useState(session?.name || '');
  const [profileEmail, setProfileEmail] = useState(session?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    setProfileName(session?.name || '');
    setProfileEmail(session?.email || '');
  }, [session]);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    const trimmedName = profileName.trim();
    const trimmedEmail = profileEmail.trim().toLowerCase();
    if (!trimmedName || !trimmedEmail) {
      showToast('Informe seu nome e e-mail.', 'error');
      return;
    }

    const storedUsers = (() => {
      try {
        const s = localStorage.getItem(STORAGE_USERS);
        return s ? JSON.parse(s) : [DEFAULT_ADMIN_USER];
      } catch {
        return [DEFAULT_ADMIN_USER];
      }
    })();

    const emailInUse = storedUsers.some(
      (u) => u.id !== session.id && u.email.trim().toLowerCase() === trimmedEmail
    );
    if (emailInUse) {
      showToast('Este e-mail já está em uso por outro usuário.', 'error');
      return;
    }

    const updatedUsers = storedUsers.map((u) =>
      u.id === session.id ? { ...u, name: trimmedName, email: trimmedEmail } : u
    );
    localStorage.setItem(STORAGE_USERS, JSON.stringify(updatedUsers));
    setUsersList(updatedUsers);

    const updatedSession = { ...session, name: trimmedName, email: trimmedEmail };
    onUpdateSession(updatedSession);
    showToast('Nome e e-mail atualizados com sucesso!');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      showToast('Preencha todos os campos de senha.', 'error');
      return;
    }
    if (newPassword.length < 4) {
      showToast('A nova senha deve ter pelo menos 4 caracteres.', 'error');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast('A confirmação da nova senha não confere.', 'error');
      return;
    }

    const storedUsers = (() => {
      try {
        const s = localStorage.getItem(STORAGE_USERS);
        return s ? JSON.parse(s) : [DEFAULT_ADMIN_USER];
      } catch {
        return [DEFAULT_ADMIN_USER];
      }
    })();

    const currentUser = storedUsers.find((u) => u.id === session.id);
    const savedPass = currentUser ? currentUser.password : session.password;
    if (currentPassword !== savedPass) {
      showToast('Senha atual incorreta.', 'error');
      return;
    }

    const updatedUsers = storedUsers.map((u) =>
      u.id === session.id ? { ...u, password: newPassword } : u
    );
    localStorage.setItem(STORAGE_USERS, JSON.stringify(updatedUsers));
    setUsersList(updatedUsers);

    onUpdateSession({ ...session, password: newPassword });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    showToast('Senha alterada com sucesso!');
  };

  // Gerenciamento de Usuários (Painel do Administrador Engº Murilo)
  const [usersList, setUsersList] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USERS);
      return saved ? JSON.parse(saved) : [DEFAULT_ADMIN_USER];
    } catch {
      return [DEFAULT_ADMIN_USER];
    }
  });

  const handleToggleUserStatus = (targetUser) => {
    if (targetUser.role === 'admin') {
      showToast('O administrador master não pode ser desativado.', 'error');
      return;
    }
    const updated = usersList.map((u) =>
      u.id === targetUser.id
        ? { ...u, status: u.status === 'ativo' ? 'inativo' : 'ativo' }
        : u
    );
    setUsersList(updated);
    localStorage.setItem(STORAGE_USERS, JSON.stringify(updated));
    showToast(`Usuário ${targetUser.name} ${targetUser.status === 'ativo' ? 'desativado' : 'ativado'}.`);
  };

  const handleResetUserPassword = (targetUser) => {
    const defaultNewPass = '1234';
    const updated = usersList.map((u) =>
      u.id === targetUser.id ? { ...u, password: defaultNewPass } : u
    );
    setUsersList(updated);
    localStorage.setItem(STORAGE_USERS, JSON.stringify(updated));
    showToast(`Senha de ${targetUser.name} redefinida para "${defaultNewPass}"!`, 'info');
  };

  // Modais de Finanças
  const [quickLaunchModal, setQuickLaunchModal] = useState({ open: false, preset: null });
  const [presetModal, setPresetModal] = useState({ open: false, preset: null });
  const [bankModal, setBankModal] = useState({ open: false, bank: null });
  const [depositModal, setDepositModal] = useState({ open: false, bank: null });
  const [subModal, setSubModal] = useState({ open: false, sub: null });
  const [confirmDialog, setConfirmDialog] = useState({ open: false, title: '', message: '', onConfirm: null });

  // Filtros
  const [filterBank, setFilterBank] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Formulário de Despesa
  const [expenseForm, setExpenseForm] = useState({
    amount: '',
    description: '',
    category: 'mercado',
    date: new Date().toISOString().split('T')[0],
    member: session?.name?.split(' ')[0] || 'Família',
    paymentMethod: 'credito',
    bankId: '',
  });

  const fileInputRef = useRef(null);

  // ============================================================================
  // CONTROLE DO BOTÃO VOLTAR DO CELULAR (ANDROID / PWA)
  // ============================================================================
  const tabHistoryRef = useRef(['resumo']);
  const isPoppingRef = useRef(false);
  const lastBackPressRef = useRef(0);
  const prevAnyModalOpenRef = useRef(false);

  const anyModalOpen = Boolean(
    confirmDialog.open ||
      quickLaunchModal.open ||
      presetModal.open ||
      bankModal.open ||
      depositModal.open ||
      subModal.open ||
      showInstallGuide
  );

  const navStateRef = useRef({
    activeTab,
    confirmOpen: false,
    quickOpen: false,
    presetOpen: false,
    bankOpen: false,
    depositOpen: false,
    subOpen: false,
    installOpen: false,
  });

  navStateRef.current = {
    activeTab,
    confirmOpen: confirmDialog.open,
    quickOpen: quickLaunchModal.open,
    presetOpen: presetModal.open,
    bankOpen: bankModal.open,
    depositOpen: depositModal.open,
    subOpen: subModal.open,
    installOpen: showInstallGuide,
  };

  // Cria entrada sentinela inicial no histórico ao abrir o app
  useEffect(() => {
    if (!window.history.state?.appGuard) {
      window.history.pushState({ appGuard: true, root: true, tab: 'resumo' }, '');
    }
  }, []);

  // Empilha no histórico sempre que o usuário mudar de aba
  useEffect(() => {
    if (isPoppingRef.current) {
      isPoppingRef.current = false;
      return;
    }
    const stack = tabHistoryRef.current;
    if (stack[stack.length - 1] !== activeTab) {
      stack.push(activeTab);
      window.history.pushState({ appGuard: true, tab: activeTab }, '');
    }
  }, [activeTab]);

  // Empilha no histórico quando um modal abre (para o Voltar fechar o modal primeiro)
  useEffect(() => {
    if (anyModalOpen && !prevAnyModalOpenRef.current) {
      window.history.pushState({ appGuard: true, modal: true }, '');
    }
    prevAnyModalOpenRef.current = anyModalOpen;
  }, [anyModalOpen]);

  // Intercepta o botão Voltar do celular
  useEffect(() => {
    const handlePopState = () => {
      const s = navStateRef.current;

      // 1. Fecha modais abertos antes de voltar de página
      if (s.confirmOpen) {
        setConfirmDialog({ open: false, title: '', message: '', onConfirm: null });
        return;
      }
      if (s.quickOpen) {
        setQuickLaunchModal({ open: false, preset: null });
        return;
      }
      if (s.presetOpen) {
        setPresetModal({ open: false, preset: null });
        return;
      }
      if (s.bankOpen) {
        setBankModal({ open: false, bank: null });
        return;
      }
      if (s.depositOpen) {
        setDepositModal({ open: false, bank: null });
        return;
      }
      if (s.subOpen) {
        setSubModal({ open: false, sub: null });
        return;
      }
      if (s.installOpen) {
        setShowInstallGuide(false);
        return;
      }

      // 2. Volta para a aba anterior do histórico interno
      const stack = tabHistoryRef.current;
      if (stack.length > 1) {
        stack.pop();
        const prevTab = stack[stack.length - 1];
        isPoppingRef.current = true;
        setActiveTab(prevTab);
        if (stack.length === 1) {
          window.history.pushState({ appGuard: true, root: true, tab: prevTab }, '');
        }
        return;
      }

      // 3. Se não estiver na tela inicial, volta para o Início
      if (s.activeTab !== 'resumo') {
        tabHistoryRef.current = ['resumo'];
        isPoppingRef.current = true;
        setActiveTab('resumo');
        window.history.pushState({ appGuard: true, root: true, tab: 'resumo' }, '');
        return;
      }

      // 4. Já na tela inicial: exige 2 toques em até 2s para sair (evita fechar sem querer)
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        window.history.back();
        return;
      }
      lastBackPressRef.current = now;
      window.history.pushState({ appGuard: true, root: true, tab: 'resumo' }, '');
      showToast('Toque em Voltar novamente para sair', 'info');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (data.banks.length > 0 && !data.banks.some((b) => b.id === expenseForm.bankId)) {
      setExpenseForm((prev) => ({ ...prev, bankId: data.banks[0].id }));
    }
  }, [data.banks, expenseForm.bankId]);

  // Cálculos Consolidados
  const totals = useMemo(() => {
    const totalBalance = data.banks.reduce((acc, b) => acc + (Number(b.balance) || 0), 0);
    const totalInvoices = data.banks.reduce((acc, b) => acc + (Number(b.currentInvoice) || 0), 0);
    const totalSubscriptions = data.subscriptions.reduce((acc, s) => acc + (Number(s.amount) || 0), 0);

    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    const monthlyExpenses = data.transactions.filter(
      (t) => t.type === 'expense' && t.date.startsWith(currentMonth)
    );
    const monthlyIncomes = data.transactions.filter(
      (t) => t.type === 'income' && t.date.startsWith(currentMonth)
    );

    const totalMonthlySpent = monthlyExpenses.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
    const totalMonthlyIncome = monthlyIncomes.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
    const monthlyNetBalance = Number((totalMonthlyIncome - totalMonthlySpent).toFixed(2));

    const creditSubscriptions = data.subscriptions.filter((s) => s.paymentMethod === 'credito');
    const pendingCreditSubsAmount = creditSubscriptions.reduce((acc, sub) => {
      const alreadyLaunchedThisMonth = monthlyExpenses.some(
        (tx) =>
          tx.paymentMethod === 'credito' &&
          tx.description.toLowerCase().includes(sub.name.toLowerCase())
      );
      return alreadyLaunchedThisMonth ? acc : acc + (Number(sub.amount) || 0);
    }, 0);

    const projectedCreditInvoice = Number((totalInvoices + pendingCreditSubsAmount).toFixed(2));
    const totalCreditLimit = data.banks.reduce((acc, b) => acc + (Number(b.creditLimit) || 0), 0);
    const projectedInvoiceRatio =
      totalCreditLimit > 0 ? Math.min(100, Math.round((projectedCreditInvoice / totalCreditLimit) * 100)) : 0;

    const byCategory = CATEGORIES.map((cat) => {
      const sum = monthlyExpenses
        .filter((t) => t.category === cat.id)
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
      return {
        ...cat,
        name: cat.label,
        total: Number(sum.toFixed(2)),
        percentage: totalMonthlySpent > 0 ? Math.round((sum / totalMonthlySpent) * 100) : 0,
      };
    })
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);

    const byBankUsage = data.banks.map((bank) => {
      const debitPixSpent = monthlyExpenses
        .filter((t) => t.bankId === bank.id && t.paymentMethod !== 'credito')
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
      const creditInvoice = Number(bank.currentInvoice) || 0;
      const creditLimit = Number(bank.creditLimit) || 0;
      const availableLimit = Math.max(0, creditLimit - creditInvoice);

      return {
        id: bank.id,
        name: bank.name,
        debitoPix: Number(debitPixSpent.toFixed(2)),
        faturaCredito: Number(creditInvoice.toFixed(2)),
        limiteDisponivel: Number(availableLimit.toFixed(2)),
        limiteTotal: creditLimit,
        saldo: Number(bank.balance) || 0,
        usoPercentual: creditLimit > 0 ? Math.min(100, Math.round((creditInvoice / creditLimit) * 100)) : 0,
      };
    });

    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dailyEvolution = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = String(day).padStart(2, '0');
      const fullDate = `${currentMonth}-${dayStr}`;
      const daySum = monthlyExpenses
        .filter((t) => t.date === fullDate)
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
      dailyEvolution.push({
        dia: dayStr,
        dataCompleta: `${dayStr}/${currentMonth.slice(5, 7)}`,
        valor: Number(daySum.toFixed(2)),
      });
    }

    const monthNamesPT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const monthlyComparison = [];
    for (let i = 5; i >= 0; i--) {
      const refDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${refDate.getFullYear()}-${String(refDate.getMonth() + 1).padStart(2, '0')}`;
      const label = `${monthNamesPT[refDate.getMonth()]}/${String(refDate.getFullYear()).slice(-2)}`;

      const monthTxs = data.transactions.filter((t) => t.date.startsWith(ym));
      const recebido = monthTxs
        .filter((t) => t.type === 'income')
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
      const gastos = monthTxs
        .filter((t) => t.type === 'expense')
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
      const credito = monthTxs
        .filter((t) => t.type === 'expense' && t.paymentMethod === 'credito')
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

      monthlyComparison.push({
        mes: label,
        recebido: Number(recebido.toFixed(2)),
        gastos: Number(gastos.toFixed(2)),
        credito: Number(credito.toFixed(2)),
        saldoMes: Number((recebido - gastos).toFixed(2)),
      });
    }

    const recentDescriptions = Array.from(
      new Set(
        data.transactions
          .filter((t) => t.type === 'expense' && t.description)
          .map((t) => t.description.trim())
      )
    ).slice(0, 8);

    // ===== Gastos fixos: pagos x pendentes no mês =====
    const isFixedPaid = (sub) =>
      monthlyExpenses.some((tx) =>
        tx.description.toLowerCase().includes(String(sub.name).toLowerCase())
      );
    const pendingFixed = data.subscriptions.filter((s) => !isFixedPaid(s));
    const pendingFixedTotal = pendingFixed.reduce((acc, s) => acc + (Number(s.amount) || 0), 0);
    const pendingFixedNonCredit = pendingFixed
      .filter((s) => s.paymentMethod !== 'credito')
      .reduce((acc, s) => acc + (Number(s.amount) || 0), 0);
    const paidFixedIds = data.subscriptions.filter(isFixedPaid).map((s) => s.id);

    // Projeção do mês: gastos já feitos + fixos que ainda vão cair
    const projectedMonthSpend = Number((totalMonthlySpent + pendingFixedTotal).toFixed(2));
    // Saldo projetado: saldo atual - fixos à vista pendentes - faturas a pagar (projetadas)
    const projectedBalance = Number(
      (totalBalance - pendingFixedNonCredit - projectedCreditInvoice).toFixed(2)
    );

    // Projeção de fatura por cartão com data de vencimento
    const bankProjection = {};
    data.banks.forEach((bank) => {
      const pendingCreditForBank = pendingFixed
        .filter((s) => s.paymentMethod === 'credito' && s.bankId === bank.id)
        .reduce((acc, s) => acc + (Number(s.amount) || 0), 0);
      const due = getNextDueDate(bank.dueDay);
      bankProjection[bank.id] = {
        projected: Number(((Number(bank.currentInvoice) || 0) + pendingCreditForBank).toFixed(2)),
        pendingCredit: Number(pendingCreditForBank.toFixed(2)),
        dueLabel: due.label,
        daysLeft: due.daysLeft,
      };
    });

    // ===== Resumo completo de TODOS os meses (Débito/À vista, Crédito, Recebido e Saldo) =====
    const monthKeysSet = new Set([currentMonth]);
    data.transactions.forEach((t) => {
      if (t.date && t.date.length >= 7) {
        monthKeysSet.add(t.date.slice(0, 7));
      }
    });
    const allMonthsSummary = Array.from(monthKeysSet)
      .sort((a, b) => b.localeCompare(a))
      .map((ym) => {
        const [y, m] = ym.split('-');
        const monthIdx = Math.max(0, Math.min(11, parseInt(m, 10) - 1));
        const label = `${monthNamesPT[monthIdx]}/${y}`;
        const monthTxs = data.transactions.filter((t) => t.date && t.date.startsWith(ym));

        const recebido = monthTxs
          .filter((t) => t.type === 'income')
          .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
        const credito = monthTxs
          .filter((t) => t.type === 'expense' && t.paymentMethod === 'credito')
          .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
        const debito = monthTxs
          .filter((t) => t.type === 'expense' && t.paymentMethod !== 'credito')
          .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
        const totalGastos = debito + credito;
        const saldo = recebido - totalGastos;

        return {
          ym,
          label,
          recebido: Number(recebido.toFixed(2)),
          debito: Number(debito.toFixed(2)),
          credito: Number(credito.toFixed(2)),
          totalGastos: Number(totalGastos.toFixed(2)),
          saldo: Number(saldo.toFixed(2)),
          qtd: monthTxs.length,
        };
      });

    const allMonthsTotals = allMonthsSummary.reduce(
      (acc, m) => ({
        recebido: Number((acc.recebido + m.recebido).toFixed(2)),
        debito: Number((acc.debito + m.debito).toFixed(2)),
        credito: Number((acc.credito + m.credito).toFixed(2)),
        saldo: Number((acc.saldo + m.saldo).toFixed(2)),
      }),
      { recebido: 0, debito: 0, credito: 0, saldo: 0 }
    );

    return {
      allMonthsSummary,
      allMonthsTotals,
      pendingFixedTotal,
      pendingFixedNonCredit,
      paidFixedIds,
      projectedMonthSpend,
      projectedBalance,
      bankProjection,
      totalBalance,
      totalInvoices,
      totalSubscriptions,
      totalMonthlySpent,
      totalMonthlyIncome,
      monthlyNetBalance,
      pendingCreditSubsAmount,
      projectedCreditInvoice,
      projectedInvoiceRatio,
      byCategory,
      byBankUsage,
      dailyEvolution,
      monthlyComparison,
      recentDescriptions,
    };
  }, [data]);

  const filteredTransactions = useMemo(() => {
    return data.transactions
      .filter((tx) => {
        if (filterBank !== 'all' && tx.bankId !== filterBank) return false;
        if (filterPayment !== 'all' && tx.paymentMethod !== filterPayment) return false;
        if (filterCategory !== 'all' && tx.category !== filterCategory) return false;
        if (
          searchQuery.trim() &&
          !tx.description.toLowerCase().includes(searchQuery.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [data.transactions, filterBank, filterPayment, filterCategory, searchQuery]);

  const executeExpenseCreation = ({
    amount,
    description,
    category,
    date,
    member,
    paymentMethod,
    bankId,
  }) => {
    const numericAmount = parseFloat(String(amount).replace(',', '.'));
    if (!numericAmount || numericAmount <= 0) {
      showToast('Informe um valor válido maior que R$ 0,00.', 'error');
      return false;
    }
    if (!bankId) {
      showToast('Selecione um banco ou cartão.', 'error');
      return false;
    }

    const catObj = getCategoryConfig(category);
    const finalDescription = description?.trim() || catObj.label;

    const newTx = {
      id: `tx-${Date.now()}`,
      type: 'expense',
      amount: Number(numericAmount.toFixed(2)),
      description: finalDescription,
      category: category || 'outros',
      date: date || new Date().toISOString().split('T')[0],
      member: member || session?.name?.split(' ')[0] || 'Família',
      paymentMethod: paymentMethod || 'credito',
      bankId,
    };

    const updatedBanks = data.banks.map((bank) => {
      if (bank.id !== bankId) return bank;
      if (paymentMethod === 'credito') {
        return {
          ...bank,
          currentInvoice: Number((bank.currentInvoice + numericAmount).toFixed(2)),
        };
      } else {
        return {
          ...bank,
          balance: Number((bank.balance - numericAmount).toFixed(2)),
        };
      }
    });

    setData((prev) => ({
      ...prev,
      isSample: false,
      banks: updatedBanks,
      transactions: [newTx, ...prev.transactions],
    }));

    const targetBank = data.banks.find((b) => b.id === bankId);
    const actionLabel =
      paymentMethod === 'credito'
        ? `na fatura do ${targetBank?.name}`
        : `no saldo do ${targetBank?.name}`;

    showToast(`⚡ ${finalDescription}: ${formatBRL(numericAmount)} lançado ${actionLabel}!`);
    return true;
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!expenseForm.description.trim()) {
      showToast('Digite uma descrição para o gasto.', 'error');
      return;
    }
    const ok = executeExpenseCreation(expenseForm);
    if (ok) {
      setExpenseForm((prev) => ({
        ...prev,
        amount: '',
        description: '',
      }));
      setActiveTab('resumo');
    }
  };

  const handleOneTapPreset = (preset) => {
    const bankExists = data.banks.some((b) => b.id === preset.bankId);
    const targetBankId = bankExists ? preset.bankId : data.banks[0]?.id;

    if (!preset.amount || Number(preset.amount) <= 0) {
      setQuickLaunchModal({
        open: true,
        preset: { ...preset, bankId: targetBankId },
      });
      return;
    }

    executeExpenseCreation({
      amount: preset.amount,
      description: preset.label,
      category: preset.category,
      date: new Date().toISOString().split('T')[0],
      member: session?.name?.split(' ')[0] || 'Família',
      paymentMethod: preset.paymentMethod,
      bankId: targetBankId,
    });
  };

  const handleSavePreset = (presetPayload) => {
    if (presetPayload.id) {
      setData((prev) => ({
        ...prev,
        isSample: false,
        quickPresets: prev.quickPresets.map((p) =>
          p.id === presetPayload.id ? { ...p, ...presetPayload } : p
        ),
      }));
      showToast(`Atalho "${presetPayload.label}" atualizado!`);
    } else {
      setData((prev) => ({
        ...prev,
        isSample: false,
        quickPresets: [...prev.quickPresets, { ...presetPayload, id: `qp-${Date.now()}` }],
      }));
      showToast(`Atalho "${presetPayload.label}" criado!`);
    }
    setPresetModal({ open: false, preset: null });
  };

  const handleDeletePreset = (presetId) => {
    setData((prev) => ({
      ...prev,
      quickPresets: prev.quickPresets.filter((p) => p.id !== presetId),
    }));
    setPresetModal({ open: false, preset: null });
    showToast('Atalho removido.');
  };

  const handleDeleteTransaction = (tx) => {
    setConfirmDialog({
      open: true,
      title: 'Excluir Lançamento?',
      message: `Deseja remover "${tx.description}" (${formatBRL(tx.amount)})? O saldo ou fatura do banco será estornado automaticamente.`,
      onConfirm: () => {
        const updatedBanks = data.banks.map((bank) => {
          if (bank.id !== tx.bankId) return bank;
          if (tx.type === 'income') {
            return { ...bank, balance: Number((bank.balance - tx.amount).toFixed(2)) };
          }
          if (tx.paymentMethod === 'credito') {
            return {
              ...bank,
              currentInvoice: Math.max(0, Number((bank.currentInvoice - tx.amount).toFixed(2))),
            };
          } else {
            return {
              ...bank,
              balance: Number((bank.balance + tx.amount).toFixed(2)),
            };
          }
        });

        setData((prev) => ({
          ...prev,
          banks: updatedBanks,
          transactions: prev.transactions.filter((t) => t.id !== tx.id),
        }));
        setConfirmDialog({ open: false });
        showToast('Lançamento excluído e valor estornado.');
      },
    });
  };

  const handleSaveBank = (bankPayload) => {
    if (bankPayload.id) {
      setData((prev) => ({
        ...prev,
        isSample: false,
        banks: prev.banks.map((b) => (b.id === bankPayload.id ? { ...b, ...bankPayload } : b)),
      }));
      showToast(`Banco ${bankPayload.name} atualizado!`);
    } else {
      const newBank = {
        ...bankPayload,
        id: `bank-${Date.now()}`,
      };
      setData((prev) => ({
        ...prev,
        isSample: false,
        banks: [...prev.banks, newBank],
      }));
      showToast(`Banco ${bankPayload.name} adicionado!`);
    }
    setBankModal({ open: false, bank: null });
  };

  const handleDeleteBank = (bank) => {
    if (data.banks.length <= 1) {
      showToast('Você precisa manter pelo menos 1 banco cadastrado.', 'error');
      return;
    }
    setConfirmDialog({
      open: true,
      title: `Remover ${bank.name}?`,
      message: 'Isso excluirá esta conta bancária e seus dados de cartão.',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          banks: prev.banks.filter((b) => b.id !== bank.id),
        }));
        setConfirmDialog({ open: false });
        showToast(`Banco ${bank.name} removido.`);
      },
    });
  };

  const handleAddDeposit = (bankId, amount, description) => {
    const val = parseFloat(String(amount).replace(',', '.'));
    if (!val || val <= 0) {
      showToast('Digite um valor válido para depósito.', 'error');
      return;
    }

    const newTx = {
      id: `tx-${Date.now()}`,
      type: 'income',
      amount: val,
      description: description.trim() || 'Depósito / Entrada',
      category: 'outros',
      date: new Date().toISOString().split('T')[0],
      member: session?.name?.split(' ')[0] || 'Família',
      paymentMethod: 'pix',
      bankId,
    };

    setData((prev) => ({
      ...prev,
      isSample: false,
      banks: prev.banks.map((b) =>
        b.id === bankId ? { ...b, balance: Number((b.balance + val).toFixed(2)) } : b
      ),
      transactions: [newTx, ...prev.transactions],
    }));

    setDepositModal({ open: false, bank: null });
    showToast(`Entrada de ${formatBRL(val)} adicionada ao saldo!`);
  };

  const handlePayInvoice = (bank) => {
    if (bank.currentInvoice <= 0) {
      showToast('Esta fatura já está zerada!', 'info');
      return;
    }

    setConfirmDialog({
      open: true,
      title: `Pagar Fatura ${bank.name}?`,
      message: `O valor de ${formatBRL(bank.currentInvoice)} será descontado do seu saldo no ${bank.name} e a fatura zerada.`,
      onConfirm: () => {
        const invoiceValue = bank.currentInvoice;
        const newTx = {
          id: `tx-${Date.now()}`,
          type: 'expense',
          amount: invoiceValue,
          description: `Pagamento Fatura Cartão ${bank.name}`,
          category: 'outros',
          date: new Date().toISOString().split('T')[0],
          member: session?.name?.split(' ')[0] || 'Família',
          paymentMethod: 'debito',
          bankId: bank.id,
        };

        setData((prev) => ({
          ...prev,
          banks: prev.banks.map((b) =>
            b.id === bank.id
              ? {
                  ...b,
                  balance: Number((b.balance - invoiceValue).toFixed(2)),
                  currentInvoice: 0,
                }
              : b
          ),
          transactions: [newTx, ...prev.transactions],
        }));

        setConfirmDialog({ open: false });
        showToast(`Fatura de ${formatBRL(invoiceValue)} paga com sucesso!`);
      },
    });
  };

  const handleSaveSubscription = (subPayload) => {
    if (subPayload.id) {
      setData((prev) => ({
        ...prev,
        isSample: false,
        subscriptions: prev.subscriptions.map((s) => (s.id === subPayload.id ? { ...s, ...subPayload } : s)),
      }));
      showToast(`Assinatura ${subPayload.name} atualizada!`);
    } else {
      const newSub = {
        ...subPayload,
        id: `sub-${Date.now()}`,
      };
      setData((prev) => ({
        ...prev,
        isSample: false,
        subscriptions: [...prev.subscriptions, newSub],
      }));
      showToast(`Assinatura ${subPayload.name} cadastrada!`);
    }
    setSubModal({ open: false, sub: null });
  };

  const handleDeleteSubscription = (sub) => {
    setConfirmDialog({
      open: true,
      title: `Excluir ${sub.name}?`,
      message: 'A assinatura será removida da lista de custos fixos mensais.',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          subscriptions: prev.subscriptions.filter((s) => s.id !== sub.id),
        }));
        setConfirmDialog({ open: false });
        showToast('Assinatura removida.');
      },
    });
  };

  const handleLaunchSubscriptionNow = (sub) => {
    const bank = data.banks.find((b) => b.id === sub.bankId) || data.banks[0];
    if (!bank) {
      showToast('Cadastre um banco antes de lançar a assinatura.', 'error');
      return;
    }

    const newTx = {
      id: `tx-${Date.now()}`,
      type: 'expense',
      amount: Number(sub.amount),
      description: `Fixo: ${sub.name}`,
      category: sub.category || 'outros',
      date: new Date().toISOString().split('T')[0],
      member: session?.name?.split(' ')[0] || 'Família',
      paymentMethod: sub.paymentMethod,
      bankId: bank.id,
    };

    const updatedBanks = data.banks.map((b) => {
      if (b.id !== bank.id) return b;
      if (sub.paymentMethod === 'credito') {
        return { ...b, currentInvoice: Number((b.currentInvoice + Number(sub.amount)).toFixed(2)) };
      } else {
        return { ...b, balance: Number((b.balance - Number(sub.amount)).toFixed(2)) };
      }
    });

    setData((prev) => ({
      ...prev,
      banks: updatedBanks,
      transactions: [newTx, ...prev.transactions],
    }));

    showToast(`${sub.name} (${formatBRL(sub.amount)}) lançado no ${bank.name}!`);
  };

  const handleClearSampleData = () => {
    setConfirmDialog({
      open: true,
      title: 'Limpar Dados de Exemplo?',
      message: 'Isso zerará os lançamentos e manterá apenas uma conta inicial zerada.',
      onConfirm: () => {
        setData({
          isSample: false,
          banks: [
            {
              id: 'bank-init',
              name: 'Conta Principal',
              balance: 0,
              creditLimit: 2000,
              currentInvoice: 0,
              dueDay: 10,
              theme: 'nubank',
            },
          ],
          transactions: [],
          subscriptions: [],
          quickPresets: INITIAL_SAMPLE_DATA.quickPresets,
        });
        setConfirmDialog({ open: false });
        showToast('Dados de exemplo removidos!');
      },
    });
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financas-${session.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado com sucesso!');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.banks && Array.isArray(parsed.banks)) {
          setData({ ...parsed, isSample: false });
          showToast('Dados restaurados com sucesso!');
        } else {
          showToast('Arquivo de backup inválido.', 'error');
        }
      } catch {
        showToast('Erro ao ler o arquivo JSON.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex justify-center font-sans selection:bg-emerald-200">
      <div className="w-full max-w-md bg-slate-50 min-h-screen shadow-2xl relative flex flex-col pb-24 selection:bg-purple-200">
        
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-sm animate-bounce">
            <div
              className={`px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-white text-sm font-medium ${
                toast.type === 'error'
                  ? 'bg-rose-600'
                  : toast.type === 'info'
                  ? 'bg-slate-800'
                  : 'bg-purple-800 border border-amber-400/40'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-5 h-5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0" />
              )}
              <span className="leading-snug">{toast.message}</span>
            </div>
          </div>
        )}

        {/* HEADER SUPERIOR */}
        <header className="bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-950 text-white pt-4 pb-5 px-5 rounded-b-3xl shadow-lg border-b-2 border-amber-400/60">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveTab('perfil')}
              title="Abrir Menu do Usuário"
              className="text-left group active:scale-95 transition min-w-0"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-amber-300 text-[10px] font-black uppercase tracking-wider">
                  {session.role === 'admin' ? '⭐ Administrador Master' : 'Menu do Usuário'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </div>
              <h1 className="text-lg font-black tracking-tight flex items-center gap-2 mt-0.5 truncate">
                <User className="w-5 h-5 text-amber-400 shrink-0" />
                <span className="truncate group-hover:underline">{session.name}</span>
              </h1>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setActiveTab('perfil')}
                title="Menu do Usuário (Perfil e Resumo Mensal)"
                className={`p-2 border active:scale-95 rounded-xl transition ${
                  activeTab === 'perfil'
                    ? 'bg-amber-400 text-purple-950 border-amber-300'
                    : 'bg-purple-950/60 hover:bg-purple-950 border-purple-700/50 text-amber-200'
                }`}
              >
                <User className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onInstallClick}
                title="Instalar no celular"
                className="px-2.5 py-1.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-purple-950 font-black text-[11px] rounded-xl shadow active:scale-95 transition flex items-center gap-1"
              >
                <Smartphone className="w-3.5 h-3.5" />
                App
              </button>
              <button
                onClick={handleExportJSON}
                title="Exportar Backup"
                className="p-2 bg-purple-950/60 hover:bg-purple-950 border border-purple-700/50 active:scale-95 rounded-xl transition"
              >
                <Download className="w-3.5 h-3.5 text-amber-200" />
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                title="Importar Backup"
                className="p-2 bg-purple-950/60 hover:bg-purple-950 border border-purple-700/50 active:scale-95 rounded-xl transition"
              >
                <Upload className="w-3.5 h-3.5 text-amber-200" />
              </button>
              <button
                onClick={onLogout}
                title="Sair da conta"
                className="p-2 bg-rose-950/60 hover:bg-rose-900 border border-rose-700/50 active:scale-95 rounded-xl transition text-rose-300"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </div>
          </div>

          {data.isSample && (
            <div className="mt-3 bg-purple-950/70 border border-amber-400/40 rounded-2xl p-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-purple-100">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Usando dados de exemplo para teste.</span>
              </div>
              <button
                onClick={handleClearSampleData}
                className="px-2.5 py-1 bg-amber-400 text-purple-950 text-xs font-black rounded-xl shadow-sm active:scale-95 shrink-0"
              >
                Limpar exemplos
              </button>
            </div>
          )}
        </header>

        {/* CONTEÚDO PRINCIPAL */}
        <main className="flex-1 px-4 pt-4 space-y-5">
          {/* ============================================================ */}
          {/* ABA MENU DO USUÁRIO (PERFIL, SENHA, E-MAIL E RESUMO MENSAL) */}
          {/* ============================================================ */}
          {activeTab === 'perfil' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-purple-700" />
                    Menu do Usuário
                  </h2>
                  <p className="text-xs text-slate-500">
                    Perfil, segurança e resumo de todos os meses
                  </p>
                </div>
                <span className="text-[11px] bg-purple-100 text-purple-900 font-extrabold px-2.5 py-1 rounded-full">
                  {session.role === 'admin' ? 'Admin' : 'Membro'}
                </span>
              </div>

              {/* RESUMO DE TODOS OS MESES (DÉBITO, CRÉDITO E SALDO) */}
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                      <BarChart3 className="w-4 h-4 text-purple-700" />
                      Resumo de Todos os Meses
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Débito/À vista, Crédito, Entradas e Saldo mês a mês
                    </p>
                  </div>
                  <span className="text-[11px] font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-xl">
                    {totals.allMonthsSummary.length}{' '}
                    {totals.allMonthsSummary.length === 1 ? 'mês' : 'meses'}
                  </span>
                </div>

                {/* Totalizador Geral Acumulado */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-blue-50/80 border border-blue-100 rounded-2xl p-2.5 text-center">
                    <p className="text-[10px] font-bold text-blue-700 uppercase">Débito/À vista</p>
                    <p className="text-xs font-black text-blue-950 mt-0.5">
                      {formatBRL(totals.allMonthsTotals.debito)}
                    </p>
                  </div>
                  <div className="bg-purple-50/80 border border-purple-100 rounded-2xl p-2.5 text-center">
                    <p className="text-[10px] font-bold text-purple-700 uppercase">Crédito</p>
                    <p className="text-xs font-black text-purple-950 mt-0.5">
                      {formatBRL(totals.allMonthsTotals.credito)}
                    </p>
                  </div>
                  <div
                    className={`rounded-2xl p-2.5 text-center border ${
                      totals.allMonthsTotals.saldo >= 0
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-rose-50 border-rose-200'
                    }`}
                  >
                    <p className="text-[10px] font-bold text-slate-600 uppercase">Saldo Geral</p>
                    <p
                      className={`text-xs font-black mt-0.5 ${
                        totals.allMonthsTotals.saldo >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {formatBRL(totals.allMonthsTotals.saldo)}
                    </p>
                  </div>
                </div>

                {/* Lista Mês a Mês */}
                <div className="space-y-2.5">
                  {totals.allMonthsSummary.map((m) => (
                    <div
                      key={m.ym}
                      className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-slate-800">{m.label}</span>
                        <span
                          className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                            m.saldo >= 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          Saldo: {formatBRL(m.saldo)}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                        <div className="bg-white rounded-xl p-2 border border-slate-100">
                          <span className="text-slate-400 font-semibold block">Débito/À vista</span>
                          <span className="font-extrabold text-blue-700">
                            {formatBRL(m.debito)}
                          </span>
                        </div>
                        <div className="bg-white rounded-xl p-2 border border-slate-100">
                          <span className="text-slate-400 font-semibold block">Crédito</span>
                          <span className="font-extrabold text-purple-700">
                            {formatBRL(m.credito)}
                          </span>
                        </div>
                        <div className="bg-white rounded-xl p-2 border border-slate-100">
                          <span className="text-slate-400 font-semibold block">Recebido</span>
                          <span className="font-extrabold text-amber-600">
                            {formatBRL(m.recebido)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DADOS DO USUÁRIO: NOME E E-MAIL */}
              <form
                onSubmit={handleUpdateProfile}
                className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100/80 space-y-4"
              >
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4 text-purple-700" />
                  Dados do Usuário (Nome e E-mail)
                </h3>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    Nome
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      placeholder="Seu nome completo"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      placeholder="seu.email@exemplo.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-purple-800 hover:bg-purple-700 text-amber-300 font-extrabold py-3.5 rounded-2xl shadow-md active:scale-95 transition text-sm"
                >
                  Salvar Nome e E-mail
                </button>
              </form>

              {/* ALTERAÇÃO DE SENHA */}
              <form
                onSubmit={handleChangePassword}
                className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100/80 space-y-4"
              >
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-purple-700" />
                  Alterar Senha
                </h3>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    Senha Atual
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Digite sua senha atual"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                      Nova Senha
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mín. 4 caracteres"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                      Confirmar
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Repita a senha"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-purple-950 font-black py-3.5 rounded-2xl shadow-md active:scale-95 transition text-sm"
                >
                  Atualizar Senha
                </button>
              </form>
            </div>
          )}

          {/* ============================================================ */}
          {/* ABA ADMIN (EXCLUSIVA PARA O ENGº MURILO) */}
          {/* ============================================================ */}
          {activeTab === 'admin' && session.role === 'admin' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-500" />
                    Painel do Administrador
                  </h2>
                  <p className="text-xs text-slate-500">
                    Controle de acessos de usuários da plataforma
                  </p>
                </div>
                <span className="text-xs bg-amber-100 text-amber-900 font-black px-2.5 py-1 rounded-full border border-amber-300">
                  Engº Murilo
                </span>
              </div>

              {/* CARD DE POLÍTICA DE PRIVACIDADE ESTRITA */}
              <div className="bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 text-white rounded-3xl p-4 shadow-md border border-amber-400/40 space-y-2">
                <div className="flex items-center gap-2 text-amber-400 font-extrabold text-xs uppercase tracking-wide">
                  <ShieldAlert className="w-4 h-4" />
                  Diretriz de Privacidade Ativa
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Por diretriz técnica do <strong>Engº Murilo Miranda da Silva</strong>, o administrador gerencia apenas <strong>quem são os usuários</strong> e o status de acesso. Os <strong>gastos, saldos e extratos</strong> de cada família permanecem 100% criptografados e restritos ao próprio usuário.
                </p>
              </div>

              {/* ESTATÍSTICAS RÁPIDAS DE USUÁRIOS */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-white p-3 rounded-2xl border border-slate-200 text-center shadow-xs">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Total</p>
                  <p className="text-xl font-black text-slate-900 mt-0.5">{usersList.length}</p>
                  <p className="text-[9px] text-slate-400 font-semibold">cadastrados</p>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-emerald-100 text-center shadow-xs">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase">Ativos</p>
                  <p className="text-xl font-black text-emerald-600 mt-0.5">
                    {usersList.filter((u) => u.status === 'ativo').length}
                  </p>
                  <p className="text-[9px] text-slate-400 font-semibold">com acesso</p>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-rose-100 text-center shadow-xs">
                  <p className="text-[10px] font-bold text-rose-600 uppercase">Inativos</p>
                  <p className="text-xl font-black text-rose-600 mt-0.5">
                    {usersList.filter((u) => u.status === 'inativo').length}
                  </p>
                  <p className="text-[9px] text-slate-400 font-semibold">bloqueados</p>
                </div>
              </div>

              {/* LISTA DE USUÁRIOS */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-xs font-black uppercase text-slate-700 tracking-wide flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-purple-700" />
                    Banco de Usuários Cadastrados
                  </h3>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    Sem exibição de gastos
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {usersList.map((usr) => {
                    const isAdmin = usr.role === 'admin';
                    const isActive = usr.status === 'ativo';

                    return (
                      <div key={usr.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-sm font-extrabold text-slate-900 truncate">
                              {usr.name}
                            </p>
                            {isAdmin && (
                              <span className="text-[9px] bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded font-black">
                                ADMIN MASTER
                              </span>
                            )}
                            <span
                              className={`text-[9px] px-1.5 py-0.2 rounded font-black ${
                                isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {isActive ? 'ATIVO' : 'BLOQUEADO'}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                            {usr.email}
                          </p>

                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                            <span>Cadastro: {usr.createdAt || 'Inicial'}</span>
                            <span>•</span>
                            <span>Último Acesso: {usr.lastLogin || 'Recente'}</span>
                          </div>
                        </div>

                        {!isAdmin && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => handleResetUserPassword(usr)}
                              title="Redefinir senha para padrão (1234)"
                              className="p-2 text-slate-400 hover:text-purple-700 bg-slate-50 rounded-xl"
                            >
                              <Key className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleToggleUserStatus(usr)}
                              title={isActive ? 'Bloquear acesso' : 'Desbloquear acesso'}
                              className={`p-2 rounded-xl transition ${
                                isActive
                                  ? 'text-rose-500 hover:bg-rose-50 bg-slate-50'
                                  : 'text-emerald-600 hover:bg-emerald-50 bg-slate-50'
                              }`}
                            >
                              {isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* ABA RESUMO */}
          {/* ============================================================ */}
          {activeTab === 'resumo' && (
            <>
              {/* ATALHOS 1-TOQUE */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-purple-100/80">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="p-1 bg-amber-100 text-amber-600 rounded-lg">
                      <Zap className="w-3.5 h-3.5 fill-amber-500" />
                    </span>
                    <h2 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                      Lançamento 1-Toque
                    </h2>
                  </div>
                  <button
                    onClick={() => setPresetModal({ open: true, preset: null })}
                    className="text-[11px] font-bold text-purple-700 hover:underline flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" /> Criar Atalho
                  </button>
                </div>

                <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    onClick={() => setQuickLaunchModal({ open: true, preset: null })}
                    className="min-w-[105px] bg-gradient-to-br from-purple-900 to-purple-950 text-white rounded-2xl p-3 flex flex-col justify-between items-start shadow-sm active:scale-95 transition shrink-0 border border-amber-400/30"
                  >
                    <div className="w-7 h-7 rounded-xl bg-amber-400 text-purple-950 flex items-center justify-center">
                      <Zap className="w-4 h-4 fill-purple-950" />
                    </div>
                    <div className="mt-2 text-left">
                      <p className="text-xs font-extrabold leading-tight">Digitar Valor</p>
                      <p className="text-[10px] text-amber-200/80 mt-0.5">Teclado rápido</p>
                    </div>
                  </button>

                  {data.quickPresets.map((preset) => {
                    const cat = getCategoryConfig(preset.category);
                    const CatIcon = cat.icon;
                    const bank = data.banks.find((b) => b.id === preset.bankId);
                    return (
                      <div
                        key={preset.id}
                        className="min-w-[125px] bg-slate-50 hover:bg-purple-50/60 border border-slate-200/80 rounded-2xl p-3 flex flex-col justify-between relative group shrink-0"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className={`p-1.5 rounded-xl ${cat.bgLight} ${cat.text}`}>
                            <CatIcon className="w-3.5 h-3.5" />
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setPresetModal({ open: true, preset });
                            }}
                            className="p-1 text-slate-300 hover:text-slate-600"
                            title="Editar atalho"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => handleOneTapPreset(preset)}
                          className="mt-2 text-left w-full active:scale-95 transition"
                        >
                          <p className="text-xs font-extrabold text-slate-800 truncate">
                            {preset.label}
                          </p>
                          <p className="text-xs font-black text-purple-700 mt-0.5">
                            {preset.amount > 0 ? formatBRL(preset.amount) : 'Valor livre'}
                          </p>
                          <p className="text-[9px] text-slate-400 font-semibold truncate mt-0.5">
                            {bank?.name || 'Banco'} • {getPaymentConfig(preset.paymentMethod).label}
                          </p>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* CARD DE SALDO TOTAL */}
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100/80">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Saldo Total em Contas
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setDepositModal({ open: true, bank: data.banks[0] || null })}
                      className="text-[11px] font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300/60 px-2.5 py-0.5 rounded-full flex items-center gap-1 active:scale-95 transition"
                    >
                      <Plus className="w-3 h-3" /> Receita
                    </button>
                    <span className="text-xs font-medium text-purple-800 bg-purple-50 px-2.5 py-0.5 rounded-full">
                      {data.banks.length} {data.banks.length === 1 ? 'banco' : 'bancos'}
                    </span>
                  </div>
                </div>
                <div
                  className={`text-3xl font-extrabold tracking-tight ${
                    totals.totalBalance < 0 ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {formatBRL(totals.totalBalance)}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-700">
                      Balanço do Mês (Recebido vs Gastos)
                    </span>
                    <span
                      className={`text-xs font-extrabold px-2 py-0.5 rounded-lg ${
                        totals.monthlyNetBalance >= 0
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {totals.monthlyNetBalance >= 0 ? 'Superávit: ' : 'Déficit: '}
                      {formatBRL(totals.monthlyNetBalance)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-amber-50/80 border border-amber-200/70 p-2.5 rounded-2xl">
                      <div className="flex items-center gap-1 text-amber-800 text-[11px] font-bold">
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        Recebido no Mês
                      </div>
                      <p className="text-sm font-extrabold text-amber-950 mt-0.5">
                        {formatBRL(totals.totalMonthlyIncome)}
                      </p>
                    </div>

                    <div className="bg-rose-50/70 border border-rose-100 p-2.5 rounded-2xl">
                      <div className="flex items-center gap-1 text-rose-700 text-[11px] font-bold">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        Gastos do Mês
                      </div>
                      <p className="text-sm font-extrabold text-rose-950 mt-0.5">
                        {formatBRL(totals.totalMonthlySpent)}
                      </p>
                    </div>
                  </div>

                  {totals.totalMonthlyIncome > 0 && (
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-slate-500 mb-1">
                        <span>Comprometimento da renda</span>
                        <span>
                          {Math.min(
                            100,
                            Math.round((totals.totalMonthlySpent / totals.totalMonthlyIncome) * 100)
                          )}
                          % gasto
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            totals.totalMonthlySpent > totals.totalMonthlyIncome
                              ? 'bg-rose-500'
                              : totals.totalMonthlySpent > totals.totalMonthlyIncome * 0.8
                              ? 'bg-amber-500'
                              : 'bg-purple-700'
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((totals.totalMonthlySpent / totals.totalMonthlyIncome) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-100">
                  <div className="bg-purple-50/80 p-3 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-purple-800 text-xs font-semibold">
                      <CreditCard className="w-3.5 h-3.5" />
                      Fatura Atual
                    </div>
                    <p className="text-base font-bold text-purple-950 mt-0.5">
                      {formatBRL(totals.totalInvoices)}
                    </p>
                    <p className="text-[10px] text-purple-700/80 font-medium mt-0.5">
                      {totals.projectedInvoiceRatio}% do limite
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-900 to-purple-950 text-white p-3 rounded-2xl border border-amber-400/40">
                    <div className="flex items-center gap-1.5 text-amber-300 text-xs font-semibold">
                      <TrendingUp className="w-3.5 h-3.5" />
                      Projeção Fatura
                    </div>
                    <p className="text-base font-extrabold text-white mt-0.5">
                      {formatBRL(totals.projectedCreditInvoice)}
                    </p>
                    <p className="text-[10px] text-amber-200/80 font-medium mt-0.5">
                      {totals.pendingCreditSubsAmount > 0
                        ? `+${formatBRL(totals.pendingCreditSubsAmount)} fixos no crédito`
                        : 'Fixos inclusos'}
                    </p>
                  </div>
                </div>

                {/* PROJEÇÃO DO MÊS */}
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                    <TrendingUp className="w-3.5 h-3.5 text-purple-700" />
                    Projeção até o fim do mês
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-2xl">
                      <p className="text-[10px] font-bold text-slate-500">Gastos + Fixos pendentes</p>
                      <p className="text-sm font-extrabold text-slate-900">
                        {formatBRL(totals.projectedMonthSpend)}
                      </p>
                      <p className="text-[9px] text-slate-400">
                        Fixos a pagar: {formatBRL(totals.pendingFixedTotal)}
                      </p>
                    </div>
                    <div
                      className={`p-2.5 rounded-2xl border ${
                        totals.projectedBalance >= 0
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-rose-50 border-rose-200'
                      }`}
                    >
                      <p className="text-[10px] font-bold text-slate-500">Saldo após pagar tudo</p>
                      <p
                        className={`text-sm font-extrabold ${
                          totals.projectedBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {formatBRL(totals.projectedBalance)}
                      </p>
                      <p className="text-[9px] text-slate-400">Saldo − fixos − faturas</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARROSSEL DE BANCOS */}
              <div>
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <h2 className="text-sm font-bold text-slate-700">Meus Bancos e Cartões</h2>
                  <button
                    onClick={() => setActiveTab('bancos')}
                    className="text-xs font-bold text-purple-700 hover:underline"
                  >
                    Gerenciar
                  </button>
                </div>

                <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
                  {data.banks.map((bank) => {
                    const theme = getThemeConfig(bank.theme);
                    const limitPercent =
                      bank.creditLimit > 0
                        ? Math.min(100, Math.round((bank.currentInvoice / bank.creditLimit) * 100))
                        : 0;

                    return (
                      <div
                        key={bank.id}
                        className={`min-w-[250px] snap-start bg-gradient-to-br ${theme.gradient} text-white rounded-3xl p-4 shadow-md flex flex-col justify-between`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-base tracking-tight">{bank.name}</span>
                          <Building2 className="w-4 h-4 text-white/70" />
                        </div>

                        <div className="my-3">
                          <p className="text-[11px] text-white/75 uppercase">Saldo Disponível</p>
                          <p className="text-xl font-extrabold">{formatBRL(bank.balance)}</p>
                        </div>

                        <div className="bg-black/20 rounded-2xl p-2.5 backdrop-blur-sm">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-white/80">
                              Fatura (vence {totals.bankProjection[bank.id]?.dueLabel})
                            </span>
                            <span className="font-bold">{formatBRL(bank.currentInvoice)}</span>
                          </div>
                          {totals.bankProjection[bank.id]?.pendingCredit > 0 && (
                            <div className="flex items-center justify-between text-[10px] text-amber-200 mt-0.5">
                              <span>Projeção do mês</span>
                              <span className="font-bold">
                                {formatBRL(totals.bankProjection[bank.id]?.projected)}
                              </span>
                            </div>
                          )}
                          <div className="w-full bg-white/20 h-1.5 rounded-full mt-1.5 overflow-hidden">
                            <div
                              className="bg-white h-full rounded-full transition-all"
                              style={{ width: `${limitPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* GASTOS POR CATEGORIA */}
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100/80">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-slate-800">Gastos do Mês por Categoria</h2>
                  <button
                    onClick={() => setActiveTab('graficos')}
                    className="text-xs font-bold text-purple-700 flex items-center gap-1 hover:underline"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    Ver Gráficos
                  </button>
                </div>

                {totals.byCategory.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">
                    Nenhum gasto registrado neste mês ainda.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {totals.byCategory.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <div key={cat.id}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <div className="flex items-center gap-2 font-semibold text-slate-700">
                              <span className={`p-1.5 rounded-lg ${cat.bgLight} ${cat.text}`}>
                                <Icon className="w-3.5 h-3.5" />
                              </span>
                              <span>{cat.label}</span>
                            </div>
                            <div className="text-right">
                              <span className="font-bold text-slate-800">{formatBRL(cat.total)}</span>
                              <span className="text-slate-400 ml-1.5">({cat.percentage}%)</span>
                            </div>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className={`${cat.color} h-full rounded-full transition-all duration-500`}
                              style={{ width: `${cat.percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ÚLTIMOS LANÇAMENTOS */}
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100/80">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-slate-800">Últimos Lançamentos</h2>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {filteredTransactions.length} {filteredTransactions.length === 1 ? 'item' : 'itens'}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Buscar compra no histórico..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl pl-8 pr-3 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={filterBank}
                      onChange={(e) => setFilterBank(e.target.value)}
                      className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-purple-600"
                    >
                      <option value="all">Todos os Bancos</option>
                      {data.banks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={filterPayment}
                      onChange={(e) => setFilterPayment(e.target.value)}
                      className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-purple-600"
                    >
                      <option value="all">Todas as Formas</option>
                      {PAYMENT_METHODS.map((pm) => (
                        <option key={pm.id} value={pm.id}>
                          {pm.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="all">Todos os Tipos de Compra</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  {filterCategory !== 'all' && (
                    <div className="flex items-center justify-between bg-purple-50 border border-purple-100 rounded-xl px-3 py-2 text-xs">
                      <span className="font-bold text-purple-900">
                        Total em {getCategoryConfig(filterCategory).label}:
                      </span>
                      <span className="font-black text-purple-900">
                        {formatBRL(
                          filteredTransactions
                            .filter((t) => t.type === 'expense')
                            .reduce((acc, t) => acc + (Number(t.amount) || 0), 0)
                        )}
                      </span>
                    </div>
                  )}
                </div>

                {filteredTransactions.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    Nenhum lançamento encontrado para este filtro.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredTransactions.map((tx) => {
                      const cat = getCategoryConfig(tx.category);
                      const CatIcon = cat.icon;
                      const bank = data.banks.find((b) => b.id === tx.bankId);
                      const payConfig = getPaymentConfig(tx.paymentMethod);
                      const isIncome = tx.type === 'income';

                      return (
                        <div
                          key={tx.id}
                          className="py-3 flex items-center justify-between gap-3 group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                                isIncome
                                  ? 'bg-amber-100 text-amber-700'
                                  : `${cat.bgLight} ${cat.text}`
                              }`}
                            >
                              {isIncome ? (
                                <ArrowDownLeft className="w-5 h-5" />
                              ) : (
                                <CatIcon className="w-5 h-5" />
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-800 truncate">
                                {tx.description}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                <span className="text-[11px] font-semibold text-slate-500">
                                  {bank ? bank.name : 'Banco removido'}
                                </span>
                                <span className="text-slate-300">•</span>
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${payConfig.badge}`}
                                >
                                  {payConfig.label}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0 flex items-center gap-2">
                            <div>
                              <p
                                className={`text-sm font-extrabold ${
                                  isIncome ? 'text-amber-600' : 'text-slate-900'
                                }`}
                              >
                                {isIncome ? '+' : '-'} {formatBRL(tx.amount)}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {formatDateBR(tx.date)}
                              </p>
                            </div>
                            <button
                              onClick={() => handleDeleteTransaction(tx)}
                              title="Excluir lançamento"
                              className="p-2 text-slate-300 hover:text-rose-600 active:scale-90 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ============================================================ */}
          {/* ABA LANÇAR */}
          {/* ============================================================ */}
          {activeTab === 'lancar' && (
            <form
              onSubmit={handleAddExpense}
              className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-800">Registrar Novo Gasto</h2>
                <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-full">
                  Rápido
                </span>
              </div>

              <div className="bg-purple-50/40 border-2 border-purple-600/40 focus-within:border-purple-700 rounded-2xl p-4 transition">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Valor da Compra (R$)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-extrabold text-purple-700">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0,00"
                    required
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    className="w-full bg-transparent text-3xl font-extrabold text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  O que foi comprado?
                </label>
                <input
                  type="text"
                  placeholder="Ex: Supermercado, Farmácia, Gasolina..."
                  required
                  value={expenseForm.description}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, description: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Forma de Pagamento
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = expenseForm.paymentMethod === pm.id;
                    return (
                      <button
                        type="button"
                        key={pm.id}
                        onClick={() =>
                          setExpenseForm({ ...expenseForm, paymentMethod: pm.id })
                        }
                        className={`py-3.5 px-3 rounded-2xl border-2 text-sm font-bold transition flex items-center justify-center gap-2 active:scale-95 ${
                          selected
                            ? 'border-purple-700 bg-purple-50 text-purple-900 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {pm.id === 'credito' && <CreditCard className="w-4 h-4" />}
                        {pm.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Qual Banco / Cartão?
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {data.banks.map((bank) => {
                    const theme = getThemeConfig(bank.theme);
                    const selected = expenseForm.bankId === bank.id;
                    return (
                      <button
                        type="button"
                        key={bank.id}
                        onClick={() => setExpenseForm({ ...expenseForm, bankId: bank.id })}
                        className={`p-3 rounded-2xl border-2 text-left transition active:scale-95 ${
                          selected
                            ? 'border-purple-700 bg-purple-50/60 shadow-sm'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-3 h-3 rounded-full bg-gradient-to-br ${theme.gradient}`}
                          />
                          <span className="text-sm font-bold text-slate-800 truncate">
                            {bank.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {expenseForm.paymentMethod === 'credito'
                            ? `Fatura: ${formatBRL(bank.currentInvoice)}`
                            : `Saldo: ${formatBRL(bank.balance)}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Tipo de Compra (Almoço, Mercado, Uber, Conta...)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const selected = expenseForm.category === cat.id;
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setExpenseForm({ ...expenseForm, category: cat.id })}
                        className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
                          selected
                            ? 'border-purple-700 bg-purple-50 text-purple-800 font-bold'
                            : 'border-slate-200 bg-white text-slate-500'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[10px] truncate w-full text-center">
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Data
                  </label>
                  <input
                    type="date"
                    value={expenseForm.date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Quem gastou?
                  </label>
                  <select
                    value={expenseForm.member}
                    onChange={(e) => setExpenseForm({ ...expenseForm, member: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    {FAMILY_MEMBERS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-800 to-purple-950 hover:from-purple-700 hover:to-purple-900 active:scale-[0.98] text-amber-300 font-extrabold py-4 rounded-2xl shadow-lg shadow-purple-900/25 transition flex items-center justify-center gap-2 text-base border border-amber-400/30"
              >
                <CheckCircle2 className="w-5 h-5" />
                Salvar Gasto
              </button>
            </form>
          )}

          {/* ============================================================ */}
          {/* ABA GRÁFICOS */}
          {/* ============================================================ */}
          {activeTab === 'graficos' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-800">Gráficos de Utilização</h2>
                  <p className="text-xs text-slate-500">
                    Análise mensal, categorias, bancos e projeção
                  </p>
                </div>
                <span className="bg-purple-100 text-purple-900 text-xs font-extrabold px-3 py-1.5 rounded-2xl">
                  {formatBRL(totals.totalMonthlySpent)}
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100/80">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-purple-700" />
                    <h3 className="text-sm font-extrabold text-slate-800">
                      Balanço Mensal (Recebido vs Gastos)
                    </h3>
                  </div>
                </div>

                <div className="h-60 w-full mt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={totals.monthlyComparison}
                      margin={{ top: 10, right: 8, left: -15, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="mes"
                        tick={{ fontSize: 11, fontWeight: 700, fill: '#475569' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: '#94a3b8' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value) => formatBRL(value)}
                        contentStyle={{
                          borderRadius: '14px',
                          border: 'none',
                          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                          fontSize: '12px',
                        }}
                      />
                      <Bar
                        dataKey="recebido"
                        name="Recebido"
                        fill="#f59e0b"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="gastos"
                        name="Gastos Totais"
                        fill="#f43f5e"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="credito"
                        name="No Crédito"
                        fill="#7e22ce"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-slate-100 text-[11px] font-bold text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Recebido
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    Gastos Totais
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-700" />
                    Crédito
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100/80">
                <div className="flex items-center gap-2 mb-2">
                  <PieChartIcon className="w-4 h-4 text-purple-700" />
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Distribuição por Categoria (Mês)
                  </h3>
                </div>

                {totals.byCategory.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    Registre gastos neste mês para visualizar o gráfico.
                  </p>
                ) : (
                  <>
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={totals.byCategory}
                            dataKey="total"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={52}
                            outerRadius={82}
                            paddingAngle={3}
                          >
                            {totals.byCategory.map((entry) => (
                              <Cell key={entry.id} fill={entry.hex} stroke="none" />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => formatBRL(value)}
                            contentStyle={{
                              borderRadius: '14px',
                              border: 'none',
                              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                              fontSize: '12px',
                              fontWeight: 'bold',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-slate-100">
                      {totals.byCategory.map((cat) => (
                        <div
                          key={cat.id}
                          className="flex items-center justify-between bg-slate-50 px-2.5 py-2 rounded-xl text-xs"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: cat.hex }}
                            />
                            <span className="font-semibold text-slate-700 truncate">
                              {cat.name}
                            </span>
                          </div>
                          <span className="font-extrabold text-slate-900 shrink-0 ml-1">
                            {cat.percentage}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* ABA BANCOS */}
          {/* ============================================================ */}
          {activeTab === 'bancos' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-800">Bancos e Cartões</h2>
                  <p className="text-xs text-slate-500">
                    Gerencie saldos disponíveis e faturas abertas
                  </p>
                </div>
                <button
                  onClick={() => setBankModal({ open: true, bank: null })}
                  className="bg-purple-800 text-amber-300 px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  Novo Banco
                </button>
              </div>

              {data.banks.map((bank) => {
                const theme = getThemeConfig(bank.theme);
                const limitUsage =
                  bank.creditLimit > 0
                    ? Math.min(100, Math.round((bank.currentInvoice / bank.creditLimit) * 100))
                    : 0;

                return (
                  <div
                    key={bank.id}
                    className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100"
                  >
                    <div className={`bg-gradient-to-r ${theme.gradient} p-4 text-white`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Building2 className="w-5 h-5 text-white/80" />
                          <h3 className="font-extrabold text-lg">{bank.name}</h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setBankModal({ open: true, bank })}
                            className="p-2 bg-white/15 hover:bg-white/25 rounded-xl transition"
                            title="Editar banco"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBank(bank)}
                            className="p-2 bg-white/15 hover:bg-rose-500/80 rounded-xl transition"
                            title="Remover banco"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex items-end justify-between">
                        <div>
                          <p className="text-xs text-white/75">Saldo em Conta</p>
                          <p className="text-2xl font-extrabold">{formatBRL(bank.balance)}</p>
                        </div>
                        <button
                          onClick={() => setDepositModal({ open: true, bank })}
                          className="bg-amber-400 text-purple-950 px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 shadow active:scale-95"
                        >
                          <Plus className="w-3.5 h-3.5 text-purple-950" />
                          Depositar
                        </button>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                            <CreditCard className="w-3.5 h-3.5 text-purple-600" />
                            Fatura Atual (Vence {totals.bankProjection[bank.id]?.dueLabel})
                          </span>
                          <p className="text-lg font-extrabold text-purple-900 mt-0.5">
                            {formatBRL(bank.currentInvoice)}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-500">
                            {totals.bankProjection[bank.id]?.daysLeft === 0
                              ? 'Vence hoje!'
                              : `Faltam ${totals.bankProjection[bank.id]?.daysLeft} dias`}
                          </p>
                        </div>

                        <button
                          onClick={() => handlePayInvoice(bank)}
                          disabled={bank.currentInvoice <= 0}
                          className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 ${
                            bank.currentInvoice > 0
                              ? 'bg-purple-600 text-white shadow-sm hover:bg-purple-700'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          Pagar Fatura
                        </button>
                      </div>

                      <div className="flex items-center justify-between bg-purple-50 border border-purple-100 rounded-2xl px-3 py-2">
                        <div>
                          <p className="text-[10px] font-bold text-purple-700 uppercase">
                            Projeção no vencimento ({totals.bankProjection[bank.id]?.dueLabel})
                          </p>
                          <p className="text-[10px] text-slate-500">
                            Fatura + fixos no crédito deste cartão
                            {totals.bankProjection[bank.id]?.pendingCredit > 0
                              ? ` (+${formatBRL(totals.bankProjection[bank.id]?.pendingCredit)})`
                              : ''}
                          </p>
                        </div>
                        <p className="text-base font-black text-purple-950">
                          {formatBRL(totals.bankProjection[bank.id]?.projected)}
                        </p>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span>Limite utilizado: {limitUsage}%</span>
                          <span>Limite total: {formatBRL(bank.creditLimit)}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              limitUsage > 85 ? 'bg-rose-500' : 'bg-purple-600'
                            }`}
                            style={{ width: `${limitUsage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ============================================================ */}
          {/* ABA FIXOS / ASSINATURAS */}
          {/* ============================================================ */}
          {activeTab === 'assinaturas' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-800">Gastos Fixos Mensais</h2>
                  <p className="text-xs text-slate-500">
                    Parcela apto, escola, água, luz, internet e assinaturas
                  </p>
                </div>
                <button
                  onClick={() => setSubModal({ open: true, sub: null })}
                  className="bg-purple-800 text-amber-300 px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  Novo Fixo
                </button>
              </div>

              <div className="bg-gradient-to-r from-purple-900 to-purple-950 text-white rounded-3xl p-5 shadow-md border border-amber-400/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-amber-300 uppercase font-semibold">
                      Custo Fixo Mensal Total
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatBRL(totals.totalSubscriptions)}
                    </p>
                  </div>
                  <div className="bg-amber-400/15 p-3 rounded-2xl">
                    <Repeat className="w-6 h-6 text-amber-400" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10 text-xs">
                  <div>
                    <p className="text-emerald-300 font-bold">Pago neste mês</p>
                    <p className="font-extrabold">
                      {formatBRL(totals.totalSubscriptions - totals.pendingFixedTotal)}
                    </p>
                  </div>
                  <div>
                    <p className="text-rose-300 font-bold">Falta pagar</p>
                    <p className="font-extrabold">{formatBRL(totals.pendingFixedTotal)}</p>
                  </div>
                </div>
              </div>

              {data.subscriptions.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center text-slate-400 text-xs border border-slate-100">
                  Nenhum gasto fixo cadastrado. Clique em "+ Novo Fixo" para adicionar.
                </div>
              ) : (
                <div className="space-y-3">
                  {[...data.subscriptions]
                    .sort((a, b) => (Number(a.billingDay) || 0) - (Number(b.billingDay) || 0))
                    .map((sub) => {
                    const bank = data.banks.find((b) => b.id === sub.bankId);
                    const payConfig = getPaymentConfig(sub.paymentMethod);
                    const isPaid = totals.paidFixedIds.includes(sub.id);
                    const due = getNextDueDate(sub.billingDay);

                    return (
                      <div
                        key={sub.id}
                        className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-extrabold text-base text-slate-800">
                                {sub.name}
                              </h3>
                              <span className="text-[11px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded-lg">
                                Dia {sub.billingDay}
                              </span>
                              <span
                                className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${
                                  isPaid
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-rose-100 text-rose-700'
                                }`}
                              >
                                {isPaid ? 'PAGO' : `PENDENTE • vence ${due.label}`}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs font-semibold text-slate-500">
                                {bank ? bank.name : 'Sem banco'}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${payConfig.badge}`}
                              >
                                {payConfig.label}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-base font-extrabold text-slate-900">
                              {formatBRL(sub.amount)}
                            </p>
                            <span className="text-[10px] text-slate-400">/mês</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                          <button
                            onClick={() => handleLaunchSubscriptionNow(sub)}
                            disabled={isPaid}
                            className={`font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 active:scale-95 ${
                              isPaid
                                ? 'bg-emerald-50 text-emerald-700 cursor-default'
                                : 'bg-purple-50 hover:bg-purple-100 text-purple-800'
                            }`}
                          >
                            {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
                            {isPaid ? 'Pago este mês' : 'Marcar como pago'}
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => setSubModal({ open: true, sub })}
                              className="p-2 text-slate-400 hover:text-slate-700 rounded-xl"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSubscription(sub)}
                              className="p-2 text-slate-400 hover:text-rose-600 rounded-xl"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* NOTA DE RODAPÉ OBRIGATÓRIA NO CANTO INFERIOR */}
          <div className="text-center pt-6 pb-4">
            <p className="text-[11px] text-slate-400 font-semibold flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{COPYRIGHT_NOTE}</span>
            </p>
          </div>
        </main>

        {/* BARRA INFERIOR FIXA */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-purple-100 px-1 py-2 flex items-center justify-around z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <button
            onClick={() => setActiveTab('resumo')}
            className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition ${
              activeTab === 'resumo'
                ? 'text-purple-800 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Início</span>
          </button>

          <button
            onClick={() => setActiveTab('graficos')}
            className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition ${
              activeTab === 'graficos'
                ? 'text-purple-800 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Gráficos</span>
          </button>

          <button
            onClick={() => setQuickLaunchModal({ open: true, preset: null })}
            className="-mt-7 w-13 h-13 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-purple-950 shadow-lg shadow-amber-500/35 ring-4 ring-white flex flex-col items-center justify-center transition active:scale-90"
            aria-label="Lançamento Rápido"
          >
            <Zap className="w-6 h-6 fill-purple-950" />
          </button>

          <button
            onClick={() => setActiveTab('bancos')}
            className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition ${
              activeTab === 'bancos'
                ? 'text-purple-800 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Bancos</span>
          </button>

          {session.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition ${
                activeTab === 'admin'
                  ? 'text-amber-600 font-black'
                  : 'text-amber-500/70 hover:text-amber-600'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">Admin</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('assinaturas')}
            className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition ${
              activeTab === 'assinaturas'
                ? 'text-purple-800 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Repeat className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Fixos</span>
          </button>
        </nav>

        {quickLaunchModal.open && (
          <QuickLaunchKeypadModal
            banks={data.banks}
            initialPreset={quickLaunchModal.preset}
            recentDescriptions={totals.recentDescriptions}
            onClose={() => setQuickLaunchModal({ open: false, preset: null })}
            onOpenFullForm={() => {
              setQuickLaunchModal({ open: false, preset: null });
              setActiveTab('lancar');
            }}
            onConfirm={(payload) => {
              const ok = executeExpenseCreation(payload);
              if (ok) {
                setQuickLaunchModal({ open: false, preset: null });
              }
            }}
          />
        )}

        {presetModal.open && (
          <QuickPresetFormModal
            banks={data.banks}
            initialPreset={presetModal.preset}
            onClose={() => setPresetModal({ open: false, preset: null })}
            onSave={handleSavePreset}
            onDelete={handleDeletePreset}
          />
        )}

        {bankModal.open && (
          <BankFormModal
            initialBank={bankModal.bank}
            onClose={() => setBankModal({ open: false, bank: null })}
            onSave={handleSaveBank}
          />
        )}

        {depositModal.open && (
          <DepositFormModal
            banks={data.banks}
            initialBank={depositModal.bank}
            onClose={() => setDepositModal({ open: false, bank: null })}
            onSave={handleAddDeposit}
          />
        )}

        {subModal.open && (
          <SubscriptionFormModal
            banks={data.banks}
            initialSub={subModal.sub}
            onClose={() => setSubModal({ open: false, sub: null })}
            onSave={handleSaveSubscription}
          />
        )}

        {showInstallGuide && (
          <InstallGuideModal onClose={() => setShowInstallGuide(false)} />
        )}

        {confirmDialog.open && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
              <h3 className="text-lg font-extrabold text-slate-900">{confirmDialog.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{confirmDialog.message}</p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setConfirmDialog({ open: false })}
                  className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm active:scale-95"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDialog.onConfirm}
                  className="flex-1 py-3 rounded-2xl bg-purple-800 text-amber-300 font-bold text-sm active:scale-95 shadow-md"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTES DE MODAIS
// ============================================================================

function BankFormModal({ initialBank, onClose, onSave }) {
  const [name, setName] = useState(initialBank?.name || '');
  const [balance, setBalance] = useState(initialBank?.balance ?? '');
  const [creditLimit, setCreditLimit] = useState(initialBank?.creditLimit ?? 3000);
  const [currentInvoice, setCurrentInvoice] = useState(initialBank?.currentInvoice ?? 0);
  const [dueDay, setDueDay] = useState(initialBank?.dueDay ?? 10);
  const [theme, setTheme] = useState(initialBank?.theme || 'nubank');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: initialBank?.id,
      name: name.trim(),
      balance: parseFloat(String(balance).replace(',', '.')) || 0,
      creditLimit: parseFloat(String(creditLimit).replace(',', '.')) || 0,
      currentInvoice: parseFloat(String(currentInvoice).replace(',', '.')) || 0,
      dueDay: parseInt(dueDay, 10) || 10,
      theme,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900">
            {initialBank ? 'Editar Banco / Cartão' : 'Adicionar Banco / Cartão'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-slate-100 rounded-full text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Nome do Banco
          </label>
          <input
            type="text"
            required
            placeholder="Ex: Nubank, Itaú, Inter, Caixa..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Saldo Atual (R$)
            </label>
            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Fatura Aberta (R$)
            </label>
            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={currentInvoice}
              onChange={(e) => setCurrentInvoice(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Limite do Cartão (R$)
            </label>
            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={creditLimit}
              onChange={(e) => setCreditLimit(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Vencimento da Fatura
            </label>
            <select
              value={dueDay}
              onChange={(e) => setDueDay(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 text-sm font-semibold"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Todo dia {d}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-purple-700 font-bold mt-1">
              Próximo: {getNextDueDate(dueDay).label} ({getNextDueDate(dueDay).daysLeft} dias)
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
            Cor do Cartão
          </label>
          <div className="grid grid-cols-4 gap-2">
            {BANK_THEMES.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`h-10 rounded-xl bg-gradient-to-br ${t.gradient} flex items-center justify-center transition ${
                  theme === t.id ? 'ring-4 ring-amber-400 scale-95' : 'opacity-80'
                }`}
              >
                {theme === t.id && <CheckCircle2 className="w-5 h-5 text-white" />}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-purple-800 text-amber-300 font-extrabold py-3.5 rounded-2xl shadow-md active:scale-98"
        >
          Salvar Banco
        </button>
      </form>
    </div>
  );
}

function DepositFormModal({ banks, initialBank, onClose, onSave }) {
  const [bankId, setBankId] = useState(initialBank?.id || banks[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Salário / Depósito');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(bankId, amount, description);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900">Adicionar Entrada / Saldo</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-slate-100 rounded-full text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Valor da Entrada (R$)
          </label>
          <input
            type="number"
            step="0.01"
            inputMode="decimal"
            required
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-2xl font-extrabold text-amber-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Banco de Destino
          </label>
          <select
            value={bankId}
            onChange={(e) => setBankId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold"
          >
            {banks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} (Saldo: {formatBRL(b.balance)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Descrição
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-purple-800 text-amber-300 font-extrabold py-3.5 rounded-2xl shadow-md active:scale-98"
        >
          Confirmar Entrada
        </button>
      </form>
    </div>
  );
}

function SubscriptionFormModal({ banks, initialSub, onClose, onSave }) {
  const [name, setName] = useState(initialSub?.name || '');
  const [amount, setAmount] = useState(initialSub?.amount ?? '');
  const [billingDay, setBillingDay] = useState(initialSub?.billingDay ?? 10);
  const [paymentMethod, setPaymentMethod] = useState(initialSub?.paymentMethod || 'credito');
  const [bankId, setBankId] = useState(initialSub?.bankId || banks[0]?.id || '');
  const [category, setCategory] = useState(initialSub?.category || 'lazer');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: initialSub?.id,
      name: name.trim(),
      amount: parseFloat(String(amount).replace(',', '.')) || 0,
      billingDay: parseInt(billingDay, 10) || 10,
      paymentMethod,
      bankId,
      category,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900">
            {initialSub ? 'Editar Gasto Fixo' : 'Novo Gasto Fixo'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-slate-100 rounded-full text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          {!initialSub && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {FIXED_EXPENSE_SUGGESTIONS.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => {
                    setName(s.name);
                    setCategory(s.category);
                    setPaymentMethod(s.paymentMethod);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                    name === s.name
                      ? 'bg-purple-800 text-amber-300 border-purple-800'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Nome do Gasto Fixo
          </label>
          <input
            type="text"
            required
            placeholder="Ex: Parcela Apto, Escola Heitor, Água, Luz..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Valor Mensal (R$)
            </label>
            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              required
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Dia da Cobrança
            </label>
            <input
              type="number"
              min="1"
              max="31"
              value={billingDay}
              onChange={(e) => setBillingDay(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Forma de Pagamento
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 text-sm font-semibold"
            >
              <option value="credito">Cartão de Crédito</option>
              <option value="debito">Débito Automático</option>
              <option value="pix">Pix</option>
              <option value="boleto">Boleto</option>
              <option value="dinheiro">Dinheiro</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Banco / Cartão
            </label>
            <select
              value={bankId}
              onChange={(e) => setBankId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 text-sm font-semibold"
            >
              {banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Categoria
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-semibold"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-purple-800 text-amber-300 font-extrabold py-3.5 rounded-2xl shadow-md active:scale-98"
        >
          Salvar Assinatura
        </button>
      </form>
    </div>
  );
}

function QuickLaunchKeypadModal({
  banks,
  initialPreset,
  recentDescriptions,
  onClose,
  onOpenFullForm,
  onConfirm,
}) {
  const [centsDigits, setCentsDigits] = useState(() => {
    if (initialPreset?.amount > 0) {
      return String(Math.round(initialPreset.amount * 100));
    }
    return '';
  });

  const [description, setDescription] = useState(initialPreset?.label || '');
  const [paymentMethod, setPaymentMethod] = useState(initialPreset?.paymentMethod || 'credito');
  const [bankId, setBankId] = useState(initialPreset?.bankId || banks[0]?.id || '');
  const [category, setCategory] = useState(initialPreset?.category || 'alimentacao');

  const numericValue = (parseInt(centsDigits || '0', 10) / 100);

  const handleDigitPress = (digit) => {
    if (centsDigits.length >= 9) return;
    setCentsDigits((prev) => (prev === '0' ? digit : prev + digit));
  };

  const handleBackspace = () => {
    setCentsDigits((prev) => prev.slice(0, -1));
  };

  const handleAddQuickAmount = (addReais) => {
    const currentCents = parseInt(centsDigits || '0', 10);
    const nextCents = currentCents + addReais * 100;
    setCentsDigits(String(nextCents));
  };

  const handleSave = () => {
    onConfirm({
      amount: numericValue,
      description,
      category,
      date: new Date().toISOString().split('T')[0],
      member: 'Família',
      paymentMethod,
      bankId,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-end justify-center">
      <div className="bg-white w-full max-w-md rounded-t-3xl p-4 pb-6 space-y-3 shadow-2xl animate-slide-up max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-amber-400 text-slate-950 rounded-xl">
              <Zap className="w-4 h-4 fill-slate-950" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 leading-none">
                Lançamento Rápido
              </h3>
              <button
                type="button"
                onClick={onOpenFullForm}
                className="text-[11px] font-semibold text-purple-700 hover:underline mt-0.5"
              >
                Abrir formulário completo →
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-slate-100 rounded-full text-slate-500 active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-gradient-to-r from-purple-950 to-indigo-950 text-white rounded-2xl p-3.5 flex items-center justify-between border border-amber-400/30">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-purple-200 font-bold block">
              Valor do Gasto
            </span>
            <span className="text-3xl font-black tracking-tight text-amber-400">
              {formatBRL(numericValue)}
            </span>
          </div>
          <div className="flex gap-1.5">
            {[10, 20, 50].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleAddQuickAmount(val)}
                className="px-2.5 py-1.5 bg-purple-900 hover:bg-purple-800 text-amber-300 font-extrabold text-xs rounded-xl active:scale-90 border border-amber-400/20"
              >
                +{val}
              </button>
            ))}
          </div>
        </div>

        <div>
          <input
            type="text"
            placeholder="Descrição rápida (opcional, ex: Café, Uber...)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
          {recentDescriptions.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto pt-1.5 no-scrollbar">
              {recentDescriptions.map((desc) => (
                <button
                  key={desc}
                  type="button"
                  onClick={() => setDescription(desc)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-purple-50 text-slate-600 rounded-lg text-[10px] font-semibold whitespace-nowrap shrink-0"
                >
                  {desc}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1">
          {PAYMENT_METHODS.map((pm) => {
            const active = paymentMethod === pm.id;
            return (
              <button
                key={pm.id}
                type="button"
                onClick={() => setPaymentMethod(pm.id)}
                className={`py-2 rounded-xl text-[11px] font-extrabold border transition active:scale-95 ${
                  active
                    ? 'bg-purple-800 text-amber-300 border-purple-800 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {pm.label}
              </button>
            );
          })}
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {banks.map((b) => {
            const active = bankId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setBankId(b.id)}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold border whitespace-nowrap shrink-0 transition active:scale-95 ${
                  active
                    ? 'bg-purple-950 text-white border-purple-950'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {b.name}
              </button>
            );
          })}
        </div>

        <p className="text-[10px] font-black text-slate-500 uppercase -mb-1.5">
          Tipo de compra: <span className="text-purple-800">{getCategoryConfig(category).label}</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1 whitespace-nowrap shrink-0 transition ${
                  active
                    ? 'bg-purple-50 border-purple-700 text-purple-900'
                    : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                <Icon className="w-3 h-3" />
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleDigitPress(key)}
              className="py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-900 font-extrabold text-xl rounded-2xl transition active:scale-95"
            >
              {key}
            </button>
          ))}
          <button
            type="button"
            onClick={handleBackspace}
            className="py-3 bg-rose-50 hover:bg-rose-100 active:bg-rose-200 text-rose-600 font-extrabold rounded-2xl flex items-center justify-center transition active:scale-95"
            aria-label="Apagar"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full bg-gradient-to-r from-purple-800 to-purple-950 hover:from-purple-700 hover:to-purple-900 active:scale-[0.98] text-amber-300 font-extrabold py-4 rounded-2xl shadow-lg shadow-purple-900/25 text-base flex items-center justify-center gap-2 border border-amber-400/30"
        >
          <Zap className="w-5 h-5 fill-amber-300" />
          Confirmar Lançamento
        </button>
      </div>
    </div>
  );
}

function QuickPresetFormModal({ banks, initialPreset, onClose, onSave, onDelete }) {
  const [label, setLabel] = useState(initialPreset?.label || '');
  const [amount, setAmount] = useState(initialPreset?.amount ?? '');
  const [category, setCategory] = useState(initialPreset?.category || 'alimentacao');
  const [paymentMethod, setPaymentMethod] = useState(initialPreset?.paymentMethod || 'pix');
  const [bankId, setBankId] = useState(initialPreset?.bankId || banks[0]?.id || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!label.trim()) return;
    onSave({
      id: initialPreset?.id,
      label: label.trim(),
      amount: parseFloat(String(amount).replace(',', '.')) || 0,
      category,
      paymentMethod,
      bankId,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900">
            {initialPreset ? 'Editar Atalho 1-Toque' : 'Novo Atalho 1-Toque'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-slate-100 rounded-full text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Nome do Atalho
          </label>
          <input
            type="text"
            required
            placeholder="Ex: Padaria, Uber Trabalho, Feira..."
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Valor Fixo (R$) — Deixe 0 para digitar na hora
          </label>
          <input
            type="number"
            step="0.01"
            inputMode="decimal"
            placeholder="0,00 (Valor livre)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-base font-extrabold text-purple-800"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Pagamento
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 text-sm font-semibold"
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm.id} value={pm.id}>
                  {pm.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Banco / Cartão
            </label>
            <select
              value={bankId}
              onChange={(e) => setBankId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 text-sm font-semibold"
            >
              {banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Categoria
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-sm font-semibold"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 pt-1">
          {initialPreset && (
            <button
              type="button"
              onClick={() => onDelete(initialPreset.id)}
              className="px-4 py-3.5 bg-rose-50 text-rose-600 font-bold rounded-2xl text-sm"
            >
              Excluir
            </button>
          )}
          <button
            type="submit"
            className="flex-1 bg-purple-800 text-amber-300 font-extrabold py-3.5 rounded-2xl shadow-md active:scale-98"
          >
            Salvar Atalho
          </button>
        </div>
      </form>
    </div>
  );
}
