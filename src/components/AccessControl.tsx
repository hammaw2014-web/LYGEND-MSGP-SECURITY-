import { useState, useMemo, FormEvent } from 'react';
import { Employee, Visitor, AccessLog, SystemUser } from '../types';
import { 
  Scan, 
  Search, 
  ArrowRight, 
  ArrowLeft, 
  History, 
  User, 
  Lock, 
  AlertTriangle, 
  Check, 
  Volume2, 
  ArrowUpRight,
  ArrowDownLeft,
  Key,
  LogOut
} from 'lucide-react';

interface AccessControlProps {
  employees: Employee[];
  visitors: Visitor[];
  accessLogs: AccessLog[];
  onToggleEmployeePresence: (id: string, operator: SystemUser) => void;
  onToggleVisitorPresence: (id: string, operator: SystemUser) => void;
  currentUser: SystemUser;
}

export default function AccessControl({
  employees,
  visitors,
  accessLogs,
  onToggleEmployeePresence,
  onToggleVisitorPresence,
  currentUser
}: AccessControlProps) {
  
  const [scanInput, setScanInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [beepActive, setBeepActive] = useState(false);

  // Filter list of eligible personnel to search/toggle manually
  const allAccessEligible = useMemo(() => {
    const list: Array<{
      id: string;
      name: string;
      roleTitle: string;
      affiliation: string;
      type: 'Employee' | 'Visitor';
      insideCamp: boolean;
      status: string;
    }> = [];

    // All active direct/contracted employees
    employees.forEach(e => {
      // Historical (Terminated/Resigned) cannot checked-in. Suspended can't checked-in!
      list.push({
        id: e.id,
        name: e.name,
        roleTitle: e.jobTitle,
        affiliation: e.companyName,
        type: 'Employee',
        insideCamp: e.insideCamp,
        status: e.status
      });
    });

    // All inside visitors + historic visitors registered
    visitors.forEach(v => {
      list.push({
        id: v.id,
        name: v.name,
        roleTitle: 'Visitor Guest',
        affiliation: v.companyName,
        type: 'Visitor',
        insideCamp: v.insideCamp,
        status: v.insideCamp ? 'Approved' : 'Departed'
      });
    });

    return list;
  }, [employees, visitors]);

  // Handle Scanning Simulation via input (Module 3 & 4 requirement!)
  const handleScanSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    const id = scanInput.trim().toUpperCase();
    if (!id) return;

    // Search matched eligible
    const matched = allAccessEligible.find(item => item.id.toUpperCase() === id);

    if (!matched) {
      setErrorMessage(`UNRECOGNIZED TAG: ID ${id} is not registered in SQLite local DB.`);
      setScanInput('');
      return;
    }

    // Role eligibility check: Suspended or Terminated
    if (matched.status === 'Suspended') {
      setErrorMessage(`ACCESS DENIED: Personnel ${matched.name} [ID: ${matched.id}] is currently SUSPENDED for security reasons.`);
      setScanInput('');
      return;
    }
    if (matched.status === 'Terminated' || matched.status === 'Resigned') {
      setErrorMessage(`ACCESS DENIED: Card deactivated because employee is registered as [${matched.status}] (Historical data preservation mode).`);
      setScanInput('');
      return;
    }

    // Process scanning toggle
    setBeepActive(true);
    setTimeout(() => setBeepActive(false), 300); // Visual scanner beep simulation!

    if (matched.type === 'Employee') {
      onToggleEmployeePresence(matched.id, currentUser);
      setSuccessMessage(`SCAN SUCCESS: ID ${matched.id} (${matched.name}) is now checked-${matched.insideCamp ? 'OUT' : 'IN'} of LYGEND -MSGP camp.`);
    } else {
      onToggleVisitorPresence(matched.id, currentUser);
      setSuccessMessage(`SCAN SUCCESS: Visitor ${matched.id} (${matched.name}) checked-${matched.insideCamp ? 'OUT' : 'IN'} successfully.`);
    }

    setScanInput('');
  };

  // Quick manual button clicks
  const handleManualPresenceToggle = (item: typeof allAccessEligible[0]) => {
    if (item.status === 'Suspended' || item.status === 'Terminated' || item.status === 'Resigned') {
      setErrorMessage(`SECURITY LOCK: Level blocked. Cannot toggle status of archived/suspended credential ${item.id}`);
      return;
    }

    setBeepActive(true);
    setTimeout(() => setBeepActive(false), 300);

    if (item.type === 'Employee') {
      onToggleEmployeePresence(item.id, currentUser);
      setSuccessMessage(`MANUAL GATE EVENT: Updated ${item.name} (${item.id}) to Checked-${item.insideCamp ? 'Out' : 'In'}.`);
    } else {
      onToggleVisitorPresence(item.id, currentUser);
      setSuccessMessage(`MANUAL GATE EVENT: Updated Visitor ${item.name} (${item.id}) to Checked-${item.insideCamp ? 'Out' : 'In'}.`);
    }
  };

  const processedSearchList = useMemo(() => {
    if (!searchTerm.trim()) return allAccessEligible.slice(0, 5); // Default list top 5
    const q = searchTerm.toLowerCase();
    return allAccessEligible.filter(item => 
      item.name.toLowerCase().includes(q) || 
      item.id.toLowerCase().includes(q) || 
      item.affiliation.toLowerCase().includes(q)
    );
  }, [allAccessEligible, searchTerm]);

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="pb-4 border-b border-neutral-200">
        <h2 className="text-xl font-bold text-neutral-900 tracking-tight">Security Gate Operations Terminal</h2>
        <p className="text-xs text-neutral-500 font-sans mt-0.5">
          Process instantaneous gate entries by simulating real hardware barcode/QR scans or rapid lists selector.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Barcode & QR Hardware Scanner Emulator (Module 3 & 4) */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-neutral-900 text-white rounded-2xl p-6 border border-neutral-850 shadow-lg relative overflow-hidden">
            
            {/* Ambient scanner light effect */}
            <div className={`absolute top-0 left-0 w-full h-1.5 transition-all duration-300 ${
              beepActive 
                ? 'bg-emerald-400 animate-pulse h-3' 
                : errorMessage 
                  ? 'bg-rose-500' 
                  : 'bg-amber-500'
            }`} />

            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                  <Scan className="w-4 h-4 text-amber-500" />
                  Gated Barcode / QR Code Scanner Emulator
                </h3>
                <p className="text-[10px] text-neutral-400 font-sans">
                  Simulate passing a physical barcode badge under the gate reader beam.
                </p>
              </div>

              {beepActive && (
                <span className="text-[10px] font-mono text-emerald-400 font-bold tracking-widest animate-ping flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" /> BEEP!
                </span>
              )}
            </div>

            {/* Input scanning box */}
            <form onSubmit={handleScanSubmit} className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  placeholder="Paste or Type Badge ID code (e.g. LYG-0102, VS-902)..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3.5 text-sm text-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 font-mono tracking-widest placeholder:tracking-normal placeholder:font-sans placeholder:text-neutral-600"
                  autoFocus
                />
                <button
                  type="submit"
                  className="absolute right-2 top-2 bg-amber-500 hover:bg-amber-400 text-neutral-900 rounded-lg px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                >
                  SIMULATE BEAM
                </button>
              </div>
              <p className="text-[9px] font-mono text-neutral-450 text-center uppercase tracking-widest">
                Operator in control: <span className="text-white font-bold">{currentUser.name} ({currentUser.role})</span>
              </p>
            </form>

            {/* Alarm outputs messages feedback */}
            {successMessage && (
              <div className="mt-4 p-3 bg-neutral-950 border border-emerald-800 rounded-xl text-xs text-emerald-400 flex items-center gap-2 animate-in fade-in duration-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping flex-shrink-0" />
                <p className="font-sans font-medium">{successMessage}</p>
              </div>
            )}

            {errorMessage && (
              <div className="mt-4 p-3 bg-neutral-950 border border-red-900 rounded-xl text-xs text-red-400 flex items-center gap-2 animate-in shake duration-300">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-bounce flex-shrink-0" />
                <p className="font-sans font-medium">{errorMessage}</p>
              </div>
            )}

          </div>

          {/* Quick gate selection roster */}
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs">
            <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200 flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-neutral-900 tracking-tight">Rapid Manual Gate Gatekeeper Search</h4>
                <p className="text-[10px] text-neutral-450">Toss pass tag inputs manually if barcode visual printing fails.</p>
              </div>
              <span className="text-[10px] font-mono bg-neutral-200 text-neutral-600 px-2 py-0.5 rounded-md font-bold">
                {allAccessEligible.length} Registered Inside SQLite DB
              </span>
            </div>

            <div className="p-4 border-b border-neutral-100 bg-white">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Quick lookup by full name or specific company affiliation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-neutral-50 hover:bg-white text-xs text-neutral-800 border border-neutral-200 rounded-lg pl-9 pr-4 py-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden transition-all"
                />
              </div>
            </div>

            {/* list view items */}
            <div className="divide-y divide-neutral-100 max-h-[300px] overflow-y-auto">
              {processedSearchList.map(item => {
                const isSuspended = item.status === 'Suspended';
                const isDeactivated = item.status === 'Terminated' || item.status === 'Resigned';
                const isLocked = isSuspended || isDeactivated;
                
                return (
                  <div key={item.id} className={`p-4 flex items-center justify-between text-xs hover:bg-neutral-50/50 transition-colors ${isLocked ? 'bg-neutral-50/25 opacity-55' : ''}`}>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-neutral-900">{item.id}</span>
                        <span className={`px-1.5 py-0.5 rounded-sm text-[9px] font-mono uppercase ${
                          item.type === 'Employee' ? 'bg-amber-100 text-amber-80 *' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {item.type}
                        </span>
                      </div>
                      <p className="font-bold text-neutral-900">{item.name}</p>
                      <p className="text-[10px] text-neutral-450 font-sans">{item.roleTitle} at {item.affiliation}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      {isLocked ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-[10px] font-bold rounded-md">
                          <Lock className="w-3 h-3" /> Security Lock: {item.status}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleManualPresenceToggle(item)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-3xs hover:shadow-2xs ${
                            item.insideCamp
                              ? 'bg-neutral-100 text-neutral-700 hover:bg-rose-50 hover:text-rose-700 border border-neutral-200 hover:border-rose-100'
                              : 'bg-neutral-900 text-white hover:bg-emerald-600 hover:border-emerald-500'
                          }`}
                        >
                          {item.insideCamp ? (
                            <>
                              <ArrowDownLeft className="w-3.5 h-3.5 text-rose-500" />
                              Simulate Check-Out
                            </>
                          ) : (
                            <>
                              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                              Simulate Check-In
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="p-3 bg-neutral-50 text-center border-t border-neutral-100 text-[10px] text-neutral-450 font-sans italic">
              Currently showing {processedSearchList.length} matches. Narrow queries using search keywords.
            </div>

          </div>

        </div>

        {/* Right Column: Ingress / Egress Gate Activity Feeds Stream (Module 3) */}
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden flex flex-col h-[525px]">
          
          <div className="px-5 py-4 bg-neutral-50 border-b border-neutral-200">
            <h4 className="text-xs font-bold text-neutral-900 tracking-tight flex items-center gap-1.5">
              <History className="w-4 h-4 text-neutral-500" />
              Live Gate Activity Feed Stream
            </h4>
            <p className="text-[10px] text-neutral-400 font-sans">Historical log trace monitored in real time.</p>
          </div>

          <div className="p-4 flex-1 overflow-y-auto divide-y divide-neutral-100">
            {accessLogs.length === 0 ? (
              <p className="text-center py-12 text-neutral-400 text-xs italic font-sans">No gate movements logged yet.</p>
            ) : (
              [...accessLogs].reverse().map((log) => {
                const checkedIn = log.action === 'Check-In';
                return (
                  <div key={log.id} className="py-3 text-[11px] font-sans hover:bg-neutral-50/50 transition-all">
                    <div className="flex justify-between items-start mb-1">
                      <div className="space-y-0.5">
                        <span className="font-mono text-[9px] font-bold text-neutral-450">{log.personId} • {log.personType}</span>
                        <p className="font-bold text-neutral-900">{log.personName}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[9px] font-extrabold tracking-wider uppercase ${
                        checkedIn 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-neutral-100 text-neutral-600 border border-neutral-200'
                      }`}>
                        {checkedIn ? <Check className="w-3 h-3 text-emerald-500" /> : <LogOut className="w-3 h-3 text-neutral-450" />}
                        {log.action}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-neutral-500 font-mono mt-1 pt-0.5 border-t border-dashed border-neutral-100">
                      <span>Time: {new Date(log.timestamp).toLocaleTimeString()}</span>
                      <span className="truncate max-w-28 text-right">By Op: {log.operatorName}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-3.5 bg-neutral-50 text-[10px] text-center border-t border-neutral-205 font-mono text-neutral-450">
            AUTO FEED REFRESH • {accessLogs.length} BLOCKS VALIDATED
          </div>

        </div>

      </div>

    </div>
  );
}
