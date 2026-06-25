import { useState, FormEvent, useEffect } from 'react';
import { Visitor, SystemUser } from '../types';
import { Language, translations } from '../lib/translations';
import { 
  Plus, 
  Search, 
  X, 
  UserPlus, 
  Calendar, 
  Clock, 
  LogOut, 
  CheckCircle,
  FileText,
  AlertTriangle
} from 'lucide-react';

interface VisitorManagerProps {
  visitors: Visitor[];
  onCreateVisitor: (visitor: Visitor) => void;
  onCheckOutVisitor: (visitorId: string) => void;
  currentUser: SystemUser;
  lang?: Language;
}

export default function VisitorManager({ 
  visitors, 
  onCreateVisitor, 
  onCheckOutVisitor,
  currentUser,
  lang = 'en'
}: VisitorManagerProps) {
  
  const [searchQuery, setSearchQuery] = useState('');
  const [presenceFilter, setPresenceFilter] = useState<'All' | 'Inside' | 'Departed'>('All');
  const [isOpen, setIsOpen] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formPurpose, setFormPurpose] = useState('');
  const [formNationalId, setFormNationalId] = useState('');

  // Dynamic PC Clock Sync
  const [pcTime, setPcTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setPcTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const CURRENT_TIME_ISO = pcTime.toISOString();
  const CURRENT_TIME_OBJ = pcTime;

  const [formExpectedExit, setFormExpectedExit] = useState(() => {
    const today = new Date();
    today.setHours(17, 0, 0, 0);
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}T17:00`;
  });

  const handleRegisterVisitor = (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCompany.trim() || !formNationalId.trim()) {
      alert('Please fill out all required fields: Name, Affiliation, and ID Number.');
      return;
    }

    // Generate unique sequential visitor ID
    const nextIdNum = 900 + (visitors.length + 1);
    const newVisitor: Visitor = {
      id: `VS-${nextIdNum}`,
      name: formName,
      companyName: formCompany,
      purpose: formPurpose,
      nationalId: formNationalId,
      entryTime: new Date().toISOString(), // Use current timestamp
      expectedExitTime: new Date(formExpectedExit).toISOString(),
      insideCamp: true
    };

    onCreateVisitor(newVisitor);
    setIsOpen(false);
    
    // Reset form
    setFormName('');
    setFormCompany('');
    setFormPurpose('');
    setFormNationalId('');
  };

  // Filter lists
  const filteredVisitors = visitors.filter(v => {
    const matchesSearch = 
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPresence = 
      presenceFilter === 'All' ? true :
      presenceFilter === 'Inside' ? v.insideCamp : !v.insideCamp;

    return matchesSearch && matchesPresence;
  });

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight">Temporary Visitor Registry</h2>
          <p className="text-xs text-neutral-500 font-sans">
            Log temporary construction inspectors, subcontractors, and emergency fuel drop couriers.
          </p>
        </div>
        
        {currentUser.role !== 'Security Operator' && (
          <button
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center gap-2 bg-neutral-900 hover:bg-neutral-850 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-500" /> New Guest Registration
          </button>
        )}
      </div>

      {/* Visitor telemetry cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-2xs">
          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Total Historic Guests Logged</p>
          <p className="text-2xl font-mono text-neutral-900 font-bold mt-1">{visitors.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-2xs">
          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Active Guests Present inside Camp</p>
          <p className="text-2xl font-mono text-emerald-600 font-bold mt-1">
            {visitors.filter(v => v.insideCamp).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-2xs">
          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Overstay Anomalies Detected</p>
          <p className="text-2xl font-mono text-red-650 font-bold mt-1">
            {visitors.filter(v => v.insideCamp && new Date(v.expectedExitTime) < CURRENT_TIME_OBJ).length}
          </p>
        </div>
      </div>

      {/* Search Shelf */}
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
          <input 
            type="text"
            placeholder="Search visitors by Pass ID, guest name, company affiliation..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-50 hover:bg-white text-xs text-neutral-800 border border-neutral-250 rounded-xl pl-9 pr-4 py-2.5 focus:ring-1 focus:ring-amber-500 focus:outline-hidden transition-all"
          />
        </div>

        <div className="w-full md:w-56">
          <select
            value={presenceFilter}
            onChange={(e) => setPresenceFilter(e.target.value as any)}
            className="w-full bg-neutral-50 hover:bg-white border border-neutral-250 rounded-xl px-3 py-2.5 text-xs text-neutral-700 focus:outline-hidden focus:ring-1 focus:ring-amber-500 font-sans cursor-pointer transition-colors"
          >
            <option value="All">All Registered Visitors (Historic)</option>
            <option value="Inside">Currently Inside Camp (Present)</option>
            <option value="Departed">Already Checked-Out (Departed)</option>
          </select>
        </div>
      </div>

      {/* Table grid of guests */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto font-sans text-xs">
          <table className="w-full text-left table-auto">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-550 font-mono text-[10px] uppercase">
              <tr>
                <th className="px-6 py-3.5">Guest Pass ID</th>
                <th className="px-6 py-3.5">Guest Full Name</th>
                <th className="px-6 py-3.5">Company / Affiliation</th>
                <th className="px-6 py-3.5">Purpose of Visit</th>
                <th className="px-6 py-3.5">National ID / Passport</th>
                <th className="px-6 py-3.5">Entry Stamp</th>
                <th className="px-6 py-3.5">Expected Exit Date</th>
                <th className="px-6 py-3.5 text-center">Security State</th>
                <th className="px-6 py-3.5 text-right">Gate Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-150">
              {filteredVisitors.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-xs text-neutral-400 italic">
                    No visitor records found. Use the layout header to log new guests.
                  </td>
                </tr>
              ) : (
                filteredVisitors.map((v) => {
                  const isOverdue = v.insideCamp && new Date(v.expectedExitTime) < CURRENT_TIME_OBJ;
                  return (
                    <tr key={v.id} className={`hover:bg-neutral-50/50 transition-colors ${isOverdue ? 'bg-red-50/10' : ''}`}>
                      <td className="px-6 py-4 font-mono font-semibold text-neutral-900">{v.id}</td>
                      <td className="px-6 py-4 font-bold text-neutral-900">
                        {v.name}
                      </td>
                      <td className="px-6 py-4 font-medium text-neutral-700">{v.companyName}</td>
                      <td className="px-6 py-4 text-neutral-500">{v.purpose}</td>
                      <td className="px-6 py-4 font-mono text-[11px] text-neutral-450">{v.nationalId}</td>
                      <td className="px-6 py-4 text-neutral-600 font-mono text-[11px]">
                        {new Date(v.entryTime).toLocaleDateString()} {new Date(v.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 text-neutral-600 font-mono text-[11px]">
                        {new Date(v.expectedExitTime).toLocaleDateString()} {new Date(v.expectedExitTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {v.insideCamp ? (
                          isOverdue ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700 animate-pulse">
                              <AlertTriangle className="w-3.5 h-3.5" /> Overdue Departure
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              Checked-In Present
                            </span>
                          )
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium bg-neutral-100 text-neutral-500">
                            Checked-Out (Departed)
                            <br />
                            <span className="text-[9px] font-mono text-neutral-400">
                              {v.actualExitTime ? new Date(v.actualExitTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {v.insideCamp ? (
                          <button
                            onClick={() => onCheckOutVisitor(v.id)}
                            className="inline-flex items-center gap-1.5 bg-neutral-900 hover:bg-rose-600 hover:text-white text-white px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            <LogOut className="w-3 h-3 text-rose-500 hover:text-white" /> Check Out
                          </button>
                        ) : (
                          <span className="text-neutral-400 font-sans text-[11px] font-medium italic">Departed Guard Room</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Guest registration dialog modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center z-40 p-4 overflow-y-auto">
          <form 
            onSubmit={handleRegisterVisitor} 
            className="bg-white rounded-2xl shadow-2xl border max-w-lg w-full my-auto flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in-50 zoom-in-95"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-150 flex justify-between items-center">
              <h3 className="text-sm font-bold text-neutral-900 tracking-tight flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-500" />
                Temporary Guest Access Registration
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
                    Visitor Legal Full Name *
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                    placeholder="e.g. Robert Parker"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                      Employer Company / Affiliation *
                    </label>
                    <input 
                      type="text" 
                      required 
                      value={formCompany}
                      onChange={(e) => setFormCompany(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                      placeholder="e.g. General Electric"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                      National ID / Passport Number *
                    </label>
                    <input 
                      type="text" 
                      required 
                      value={formNationalId}
                      onChange={(e) => setFormNationalId(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden font-mono"
                      placeholder="e.g. Passport/ID No."
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Definitive Purpose of Visit *
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={formPurpose}
                    onChange={(e) => setFormPurpose(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                    placeholder="e.g. Turbine Generator Inspection and HSE assessment"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                      Actual Entry Time Slot
                    </label>
                    <input 
                      type="text" 
                      disabled 
                      value={`${pcTime.toISOString().slice(0, 10)} ${pcTime.toTimeString().slice(0, 5)} (Auto Stamp)`} 
                      className="w-full bg-neutral-100 border border-neutral-250 rounded-lg px-3 py-2 font-mono text-neutral-500"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                      Expected Approved Exit Date Time *
                    </label>
                    <input 
                      type="datetime-local" 
                      required 
                      value={formExpectedExit}
                      onChange={(e) => setFormExpectedExit(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden font-mono text-neutral-700"
                    />
                  </div>
                </div>

                <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200">
                  <p className="font-semibold text-neutral-900 mb-1 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    Guest Security Badge Requirements
                  </p>
                  <p className="text-[10px] text-neutral-500 leading-normal">
                    By submitting registration, an individual gets assigned an temporary ID badge VS-###. Security will print the guest barcode badge for instant scan-gated check-outs.
                  </p>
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
                Log Visitor Entry
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
