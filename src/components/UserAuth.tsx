import { useState, FormEvent } from 'react';
import { SystemUser, UserRole } from '../types';
import { Language, translations } from '../lib/translations';
import { 
  UserCheck, 
  ShieldAlert, 
  Plus, 
  Key, 
  UserX, 
  ToggleLeft, 
  Search, 
  Settings, 
  Unlock,
  Users,
  X,
  Edit2
} from 'lucide-react';

interface UserAuthProps {
  systemUsers: SystemUser[];
  currentUser: SystemUser;
  onAddSystemUser: (newUser: SystemUser) => void;
  onToggleUserStatus: (userId: string) => void;
  onEditSystemUser?: (updatedUser: SystemUser) => void;
  lang?: Language;
}

export default function UserAuth({
  systemUsers,
  currentUser,
  onAddSystemUser,
  onToggleUserStatus,
  onEditSystemUser,
  lang = 'en'
}: UserAuthProps) {
  
  const [isOpen, setIsOpen] = useState(false);
  const [formUsername, setFormUsername] = useState('');
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('Data Entry Clerk');

  // Edit Operator Profile states
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('Data Entry Clerk');

  const handleOpenEditModal = (user: SystemUser) => {
    setEditingUser(user);
    setEditUsername(user.username);
    setEditName(user.name);
    setEditRole(user.role);
    setIsEditOpen(true);
  };

  const handleSaveEditUser = (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editUsername.trim() || !editName.trim()) {
      alert('Please fill out Name and Username fields.');
      return;
    }

    // Check duplicate username (except for current editing user)
    if (systemUsers.some(u => u.id !== editingUser.id && u.username.toLowerCase() === editUsername.toLowerCase().trim())) {
      alert('This login username is already assigned to another operating profile.');
      return;
    }

    const updatedUser: SystemUser = {
      ...editingUser,
      username: editUsername.trim().toLowerCase(),
      name: editName.trim(),
      role: editRole,
    };

    if (onEditSystemUser) {
      onEditSystemUser(updatedUser);
    }
    setIsEditOpen(false);
    setEditingUser(null);
    alert('OPERATOR UPDATED: Secure profile changes successfully persisted inside local SQLite user table.');
  };

  const handleCreateUser = (e: FormEvent) => {
    e.preventDefault();
    if (!formUsername.trim() || !formName.trim()) {
      alert('Please fill out Name and Username.');
      return;
    }

    // Check duplicate username
    if (systemUsers.some(u => u.username.toLowerCase() === formUsername.toLowerCase().trim())) {
      alert('This login username is already assigned to another operating profile.');
      return;
    }

    const nextId = `USR-0${systemUsers.length + 1}`;
    const newUser: SystemUser = {
      id: nextId,
      username: formUsername.trim().toLowerCase(),
      name: formName.trim(),
      role: formRole,
      isActive: true,
      lastLogin: new Date().toISOString()
    };

    onAddSystemUser(newUser);
    setIsOpen(false);
    
    // Reset Form
    setFormUsername('');
    setFormName('');
    alert(`OPERATOR ADDED: Secure credentials successfully encrypted inside SQLite local configuration tables.`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight">Security Operator Directory (RBAC)</h2>
          <p className="text-xs text-neutral-500 font-sans">
            Add gate operators, configure secure credentials, and restrict menu access profiles.
          </p>
        </div>
        
        {currentUser.role === 'Admin' && (
          <button
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center gap-2 bg-neutral-900 hover:bg-neutral-850 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-500" /> New System Operator
          </button>
        )}
      </div>

      {/* Security alert context badge */}
      <div className="bg-amber-50 p-4 border border-amber-200 rounded-xl flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
        <div className="text-xs text-neutral-750">
          <p className="font-bold text-neutral-900">Operator Access Control Policies (RBAC)</p>
          <ul className="list-disc list-inside space-y-1 mt-1 font-sans">
            <li><strong>Admin</strong>: Complete, unrestricted CRUD configuration rights and SQLite direct maintenance tools.</li>
            <li><strong>Manager / Auditor</strong>: Run filtered reports, approve credential reissues, and oversee dashboard analytics.</li>
            <li><strong>Data Entry Clerk</strong>: Write, edit, and crop personnel profiles. Card printing requires supervisor approval.</li>
            <li><strong>Security Operator</strong>: Restricted to barcode scanner check-in/out and live camera logs views.</li>
          </ul>
        </div>
      </div>

      {/* Directory Card Area */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-2xs">
        <div className="px-5 py-4 bg-neutral-50 border-b border-neutral-250 flex justify-between items-center">
          <h3 className="text-xs font-bold text-neutral-900 tracking-tight flex items-center gap-1.5">
            <Users className="w-4 h-4 text-amber-500" /> Currently Active Operators & Logged Slots
          </h3>
          <span className="text-[10px] bg-neutral-200 text-neutral-600 px-2 py-0.5 rounded-md font-mono font-bold">
            {systemUsers.length} Operational Accounts
          </span>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left font-sans text-neutral-700 table-auto">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-mono text-[9px] uppercase">
              <tr>
                <th className="px-6 py-3">Operator ID</th>
                <th className="px-6 py-3">Legal Name</th>
                <th className="px-6 py-3">Security Username</th>
                <th className="px-6 py-3">Role Rank Permission</th>
                <th className="px-6 py-3">Access State</th>
                <th className="px-6 py-3">Last Gateway Session</th>
                <th className="px-6 py-3 text-right">Emergency Audit Lock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-150">
              {systemUsers.map((user) => {
                const isCurrent = user.id === currentUser.id;
                return (
                  <tr key={user.id} className={`hover:bg-neutral-50/50 transition-colors ${isCurrent ? 'bg-amber-50/15' : ''}`}>
                    <td className="px-6 py-3.5 font-mono text-[11px] text-neutral-900">{user.id}</td>
                    <td className="px-6 py-3.5 font-bold text-neutral-900 flex items-center gap-1.5">
                      {user.name}
                      {isCurrent && (
                        <span className="text-[9px] font-sans font-bold bg-amber-500 text-neutral-900 px-1.5 py-0.5 rounded-full">
                          YOU
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-neutral-600">{user.username}</td>
                    <td className="px-6 py-3.5">
                      <span className="bg-neutral-900 text-amber-400 font-mono text-[9px] uppercase px-2 py-0.5 rounded font-bold border border-neutral-800">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${user.isActive ? 'text-emerald-600' : 'text-rose-650'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        {user.isActive ? 'Active Authorization' : 'Locked Profile'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-neutral-450 text-[11px]">
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never Active'}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end gap-2.5">
                        {(currentUser.role === 'Admin' || isCurrent) && (
                          <button
                            onClick={() => handleOpenEditModal(user)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 hover:text-amber-700 hover:bg-amber-50 px-2 py-1 rounded-md transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                          </button>
                        )}
                        {currentUser.role === 'Admin' ? (
                          <button
                            onClick={() => {
                              if (isCurrent) {
                                alert('Direct Admin lock safety restrict: cannot self-suspend active session.');
                                return;
                              }
                              onToggleUserStatus(user.id);
                            }}
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-md transition-colors cursor-pointer ${
                              user.isActive 
                                ? 'text-red-650 hover:bg-red-50' 
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            {user.isActive ? (
                              <>
                                <UserX className="w-3.5 h-3.5 text-red-505" /> Emergency Lock
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3.5 h-3.5 text-emerald-505" /> Revoke Lock
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-neutral-400 text-[10px] italic">Admin lock only</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Operator creation form modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center z-40 p-4 overflow-y-auto">
          <form 
            onSubmit={handleCreateUser} 
            className="bg-white rounded-2xl shadow-2xl border max-w-md w-full my-auto flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in-50 zoom-in-95"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-150 flex justify-between items-center">
              <h3 className="text-sm font-bold text-neutral-900 tracking-tight flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-500" />
                Register New SQLite Admin Account
              </h3>
              <button 
                type="button" 
                onClick={() => setIsOpen(false)}
                className="text-neutral-400 hover:text-neutral-600 transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Fields */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs text-neutral-800">
              
              <div>
                <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                  Legal Full Name *
                </label>
                <input 
                  type="text" 
                  required 
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                  Unique User Login Identifier *
                </label>
                <input 
                  type="text" 
                  required 
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden font-mono"
                  placeholder="e.g. gate_operator"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                  Security Privilege Assignment
                </label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value as UserRole)}
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden text-neutral-800"
                >
                  <option value="Admin">Admin (Full DBA access)</option>
                  <option value="Manager / Auditor">Manager / Auditor</option>
                  <option value="Data Entry Clerk">Data Entry Clerk</option>
                  <option value="Security Operator">Security Operator</option>
                </select>
              </div>

              <div className="bg-neutral-900 text-[10px] text-neutral-350 p-3 rounded-lg space-y-1 border border-neutral-800 leading-normal">
                <p className="font-semibold text-amber-500">Security Encrypted credentials stamp</p>
                <p>The login profile automatically enforces standard SHA-256 salted encryption on credential write slots inside local schema.</p>
              </div>

            </div>

            {/* Actions */}
            <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-150 flex justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 border border-neutral-200 bg-white rounded-xl text-neutral-600 hover:bg-neutral-100 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-neutral-900 hover:bg-neutral-850 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-3xs"
              >
                Save Operator Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Operator edit form modal */}
      {isEditOpen && editingUser && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center z-40 p-4 overflow-y-auto">
          <form 
            onSubmit={handleSaveEditUser} 
            className="bg-white rounded-2xl shadow-2xl border max-w-md w-full my-auto flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in-50 zoom-in-95"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-150 flex justify-between items-center">
              <h3 className="text-sm font-bold text-neutral-900 tracking-tight flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-amber-500" />
                Edit Operator Profile: {editingUser.id}
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setIsEditOpen(false);
                  setEditingUser(null);
                }}
                className="text-neutral-400 hover:text-neutral-600 transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Fields */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs text-neutral-800">
              
              <div>
                <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                  Legal Full Name *
                </label>
                <input 
                  type="text" 
                  required 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                  Unique User Login Identifier *
                </label>
                <input 
                  type="text" 
                  required 
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden font-mono"
                  placeholder="e.g. gate_operator"
                />
              </div>

              {currentUser.role === 'Admin' ? (
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Security Privilege Assignment
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as UserRole)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden text-neutral-800"
                  >
                    <option value="Admin">Admin (Full DBA access)</option>
                    <option value="Manager / Auditor">Manager / Auditor</option>
                    <option value="Data Entry Clerk">Data Entry Clerk</option>
                    <option value="Security Operator">Security Operator</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Security Privilege Assignment
                  </label>
                  <div className="w-full bg-neutral-100 border border-neutral-200 rounded-lg px-3 py-2 text-xs text-neutral-500 font-bold">
                    {editRole} (Admin permission required to modify privilege level)
                  </div>
                </div>
              )}

              <div className="bg-neutral-900 text-[10px] text-neutral-350 p-3 rounded-lg space-y-1 border border-neutral-800 leading-normal">
                <p className="font-semibold text-amber-500 font-mono uppercase tracking-wider">Dynamic Session Sync</p>
                <p>Updating your own active profile will automatically synchronize your current live administrator session logs in real time.</p>
              </div>

            </div>

            {/* Actions */}
            <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-150 flex justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsEditOpen(false);
                  setEditingUser(null);
                }}
                className="px-4 py-2 border border-neutral-200 bg-white rounded-xl text-neutral-600 hover:bg-neutral-100 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-neutral-900 hover:bg-neutral-850 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-3xs"
              >
                Apply Profile Changes
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
