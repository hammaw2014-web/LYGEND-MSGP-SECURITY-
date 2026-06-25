import { UserRole, SystemUser } from '../types';
import { 
  Users, 
  MapPin, 
  ShieldAlert, 
  LogOut, 
  CreditCard, 
  LayoutDashboard, 
  Settings, 
  Database,
  UserCheck,
  FileText,
  Compass
} from 'lucide-react';
import LygendLogo from './LygendLogo';
import { Language, translations } from '../lib/translations';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: SystemUser;
  systemUsers: SystemUser[];
  onUserChange: (user: SystemUser) => void;
  pobCount: number;
  lang: Language;
  onLogout?: () => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  currentUser, 
  systemUsers, 
  onUserChange,
  pobCount,
  lang,
  onLogout
}: SidebarProps) {
  const t = translations[lang];

  const menuItems = [
    { id: 'dashboard', label: t.tab_dashboard, icon: LayoutDashboard, roles: ['Admin', 'Manager / Auditor', 'Data Entry Clerk', 'Security Operator'] },
    { id: 'employees', label: t.tab_employees, icon: Users, roles: ['Admin', 'Manager / Auditor', 'Data Entry Clerk'] },
    { id: 'visitors', label: t.tab_visitors, icon: MapPin, roles: ['Admin', 'Manager / Auditor', 'Data Entry Clerk'] },
    { id: 'journey-plans', label: t.tab_journey, icon: Compass, roles: ['Admin', 'Manager / Auditor', 'Data Entry Clerk', 'Security Operator'] },
    { id: 'card-issuance', label: t.tab_card, icon: CreditCard, roles: ['Admin', 'Manager / Auditor', 'Data Entry Clerk'] },
    { id: 'detailed-reports', label: t.tab_reports, icon: FileText, roles: ['Admin', 'Manager / Auditor', 'Data Entry Clerk'] },
    { id: 'rbac-users', label: t.tab_rbac, icon: UserCheck, roles: ['Admin'] },
    { id: 'system-settings', label: t.tab_settings, icon: Database, roles: ['Admin', 'Manager / Auditor'] },
  ];

  // Simple filter based on currently logged in user role to demonstrate RBAC gating.
  // We'll show greyed out or just marked with locked icon for visual clarity!
  const currentRole = currentUser.role;

  const getTranslatedRole = (role: string) => {
    if (role === 'Admin') return t.role_admin;
    if (role === 'Manager / Auditor') return t.role_manager;
    if (role === 'Data Entry Clerk') return t.role_clerk;
    if (role === 'Security Operator') return t.role_security;
    return role;
  };

  const getRolePermissionDesc = (role: string) => {
    if (role === 'Admin') return t.perm_admin;
    if (role === 'Manager / Auditor') return t.perm_manager;
    if (role === 'Data Entry Clerk') return t.perm_clerk;
    if (role === 'Security Operator') return t.perm_security;
    return '';
  };

  return (
    <aside className="w-68 bg-slate-900 text-slate-100 flex flex-col h-full border-r border-[#0a0f1d] select-none">
      
      {/* Brand logo (Lygend representation) */}
      <div className="p-6 border-b border-[#0a0f1d] flex items-center justify-between">
        <div className="flex flex-col gap-1.5">
          <LygendLogo className="h-10 w-auto" textColorClass="text-white" />
          <div className="text-[10px] font-mono text-amber-500 tracking-[0.2em] font-black uppercase pl-11 -mt-2.5">
            {t.campSecurity}
          </div>
        </div>
      </div>

      {/* POB Badge */}
      <div className="mx-4 mt-4 p-3 bg-slate-950 rounded-xl border border-slate-800 text-center flex items-center justify-between">
        <div className="text-left rtl:text-right">
          <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
            {t.pobLiveCount}
          </p>
          <p className="text-xl font-mono text-white tracking-widest font-extrabold flex items-center gap-1.5">
            {pobCount}
            <span className="text-xs text-emerald-400 animate-pulse font-sans font-normal text-[10px]">
              ● {t.live}
            </span>
          </p>
        </div>
        <div className="p-2 bg-slate-800 rounded-lg text-amber-500">
          <Users className="w-5 h-5" />
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const hasPermission = item.roles.includes(currentRole);
          const isSelected = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => {
                if (hasPermission) {
                  setActiveTab(item.id);
                }
              }}
              disabled={!hasPermission}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-sans transition-all duration-150 relative ${
                isSelected 
                  ? 'bg-amber-500 text-slate-900 font-semibold shadow-sm' 
                  : hasPermission 
                    ? 'text-slate-300 hover:bg-slate-800 hover:text-white' 
                    : 'text-slate-600 cursor-not-allowed opacity-40'
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span className="truncate">{item.label}</span>
              {!hasPermission && (
                <span className="ml-auto rtl:mr-auto rtl:ml-0 text-[9px] font-mono uppercase bg-slate-800 text-slate-500 px-1 py-0.5 rounded border border-slate-700">
                  {t.locked}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active User Switcher & Credentials */}
      <div className="p-4 border-t border-[#0a0f1d] bg-slate-950">
        <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2 text-left rtl:text-right">
          {t.activeOperator}
        </label>
        <div className="relative">
          <select
            value={currentUser.id}
            onChange={(e) => {
              const matched = systemUsers.find(u => u.id === e.target.value);
              if (matched) onUserChange(matched);
            }}
            className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 font-sans cursor-pointer transition-colors"
          >
            {systemUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({getTranslatedRole(user.role)})
              </option>
            ))}
          </select>
        </div>

        {/* User permissions debug banner */}
        <div className="mt-3 bg-slate-900 rounded-lg p-2.5 border border-slate-800 text-left rtl:text-right">
          <div className="flex items-center gap-1.5 text-[10px] font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span className="text-slate-400">{t.level}: <strong className="text-amber-500 bg-slate-950 px-1 py-0.5 rounded text-[9px] uppercase">{getTranslatedRole(currentRole)}</strong></span>
          </div>
          <p className="text-[9px] font-sans text-slate-500 mt-1 leading-snug">
            {getRolePermissionDesc(currentRole)}
          </p>
        </div>

        {/* Logout Button */}
        {onLogout && (
          <button
            id="btn-sidebar-logout"
            onClick={onLogout}
            className="w-full mt-3 inline-flex items-center justify-center gap-2 bg-red-950/40 hover:bg-red-900/60 text-red-200 hover:text-white px-3 py-2.5 rounded-lg text-xs font-bold transition-all border border-red-900/50 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>{translations[lang].logoutButton}</span>
          </button>
        )}
      </div>

    </aside>
  );
}
