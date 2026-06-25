import { useState, FormEvent } from 'react';
import { SystemUser } from '../types';
import { Language, translations } from '../lib/translations';
import LygendLogo from './LygendLogo';
import { LogIn, ShieldAlert, Globe, User, Key, Eye, EyeOff } from 'lucide-react';

interface LoginScreenProps {
  systemUsers: SystemUser[];
  onLoginSuccess: (user: SystemUser) => void;
  lang: Language;
  setLang: (lang: Language) => void;
}

export default function LoginScreen({
  systemUsers,
  onLoginSuccess,
  lang,
  setLang
}: LoginScreenProps) {
  const t = translations[lang];
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const matchedUser = systemUsers.find(
      u => u.username.toLowerCase().trim() === username.toLowerCase().trim()
    );

    if (!matchedUser) {
      setError(lang === 'ar' ? 'اسم المستخدم غير موجود بالنظام.' : 'Username not found in system database.');
      return;
    }

    if (!matchedUser.isActive) {
      setError(lang === 'ar' ? 'هذا الحساب معطل حالياً من قبل المسؤول.' : 'This operator account has been locked or suspended.');
      return;
    }

    // Success login
    onLoginSuccess(matchedUser);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Decorative background gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main card container */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col">
        
        {/* Top bar with Language Switcher */}
        <div className="px-6 py-3 border-b border-slate-850 flex justify-between items-center bg-slate-900/60">
          <span className="text-[10px] font-mono font-bold text-amber-500 tracking-wider">
            SECURITY GATEWAY TERMINAL v2.4
          </span>
          
          <button
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-750 px-2.5 py-1 rounded-lg transition-all border border-slate-700 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-amber-500" />
            <span>{lang === 'en' ? 'العربية' : 'English'}</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-8 flex flex-col flex-1">
          
          {/* Logo and Headings */}
          <div className="flex flex-col items-center text-center mb-6">
            <LygendLogo className="h-12 w-auto mb-3" textColorClass="text-white" />
            
            <div className="text-[10px] font-mono text-amber-500 tracking-[0.25em] font-black uppercase mt-1 mb-3">
              {t.campSecurity}
            </div>
            
            <h1 className="text-lg font-bold text-slate-100 tracking-tight leading-snug">
              {t.loginTitle}
            </h1>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-xs">
              {t.loginSubtitle}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 bg-rose-950/40 border border-rose-900 text-rose-200 p-3 rounded-xl flex items-start gap-2.5 text-xs animate-in fade-in slide-in-from-top-2 duration-200">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 text-left rtl:text-right">
                {t.usernameLabel}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3 rtl:pl-0 rtl:pr-3 flex items-center text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={lang === 'ar' ? 'أدخل اسم المستخدم (مثال: admin)' : 'Enter username (e.g., admin)'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-9 pr-3 rtl:pl-3 rtl:pr-9 text-xs text-white placeholder-slate-600 focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-mono transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 text-left rtl:text-right">
                {t.passwordLabel}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3 rtl:pl-0 rtl:pr-3 flex items-center text-slate-500">
                  <Key className="w-4 h-4" />
                </span>
                <input
                  type={showPin ? "text" : "password"}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-9 pr-10 rtl:pl-10 rtl:pr-9 text-xs text-white placeholder-slate-600 focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-mono tracking-widest transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute inset-y-0 right-0 rtl:right-auto rtl:left-0 pr-3 rtl:pr-0 rtl:pl-3 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-450 active:bg-amber-650 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/10 mt-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.loginButton}</span>
            </button>

          </form>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950 text-center text-[10px] text-slate-500 font-mono border-t border-slate-850">
          {lang === 'ar' 
            ? 'نظام رقابة الوصول للمخيم - مشفر ومحمي بـ SQLite local storage' 
            : 'Camp Ingress Access Terminal - Local SQLite Sandbox Schema Secured'}
        </div>

      </div>
    </div>
  );
}
