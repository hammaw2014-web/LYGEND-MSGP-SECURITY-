import { useState, useMemo, FormEvent } from 'react';
import { Employee, Visitor, ReissueLog, SystemUser } from '../types';
import { Language, translations } from '../lib/translations';
import { 
  Printer, 
  Search, 
  Settings, 
  RefreshCw, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Unlock,
  Building,
  ScanBarcode,
  FileCheck,
  FileText,
  ShieldAlert,
  UserCheck,
  Lock,
  XCircle,
  Sparkles
} from 'lucide-react';
import { mockReissueLogs, placeholderAvatars } from '../mockData';
import LygendLogo, { LygendIcon } from './LygendLogo';
import CardPreRendererModal from './CardPreRendererModal';

interface CardIssuanceProps {
  employees: Employee[];
  visitors: Visitor[];
  reissueLogs: ReissueLog[];
  onReissueCard: (
    employeeId: string, 
    reason: 'Lost Card' | 'Damaged Card' | 'Title Change' | 'Other', 
    details: string, 
    operatorName: string
  ) => void;
  currentUser: SystemUser;
  lang?: Language;
}

const CLEARANCE_OPTIONS = [
  'Camp',
  'Dining Hall',
  'Workshops',
  'Fuel Station',
  'Accommodation',
  'GSS'
];

export default function CardIssuance({
  employees,
  visitors,
  reissueLogs,
  onReissueCard,
  currentUser,
  lang = 'en'
}: CardIssuanceProps) {
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPerson, setSelectedPerson] = useState<{ id: string; type: 'Employee' | 'Visitor' } | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<'badge' | 'permit'>('badge');
  const [cardTheme, setCardTheme] = useState<'corporate' | 'minimalist' | 'secure' | 'standard'>('standard');
  const [selectedClearances, setSelectedClearances] = useState<string[]>([
    'Camp',
    'Dining Hall',
    'Workshops',
    'Fuel Station',
    'Accommodation',
    'GSS'
  ]);
  
  // Custom safety & instruction states matching sys.png layout request
  const [safetyInstruction, setSafetyInstruction] = useState('Adhere to all safety regulations, wear boots and helmets, and follow camp HSE guidelines at all mine sectors.');
  const [emergencyPhone, setEmergencyPhone] = useState('008821644412119');
  const [wearIDNotice, setWearIDNotice] = useState('WARE / WEAR THE ID CARD VISIBLY AT ALL TIMES');
  const [frontBgImage, setFrontBgImage] = useState('/front.png');
  const [backBgImage, setBackBgImage] = useState('/back.png');
  const [overlayOnImages, setOverlayOnImages] = useState(true);
  
  // Reissue forms
  const [reissueReason, setReissueReason] = useState<'Lost Card' | 'Damaged Card' | 'Title Change' | 'Other'>('Lost Card');
  const [reissueDetails, setReissueDetails] = useState('');
  const [approvedByMock, setApprovedByMock] = useState(currentUser.name);
  const [isApproved, setIsApproved] = useState(false);

  // Modal control for Canvas Pre-rendering
  const [isPreRenderOpen, setIsPreRenderOpen] = useState(false);

  // Quick helper to determine current selected details
  const personDetails = useMemo(() => {
    if (!selectedPerson) return null;
    if (selectedPerson.type === 'Employee') {
      return employees.find(e => e.id === selectedPerson.id) || null;
    } else {
      const v = visitors.find(vis => vis.id === selectedPerson.id);
      if (!v) return null;
      // Map visitor to layout structure matching employee
      return {
        id: v.id,
        firstName: v.name.split(' ')[0] || '',
        surname: v.name.split(' ').slice(1).join(' ') || '',
        name: v.name,
        jobTitle: 'Authorized Temporary Visitor',
        companyName: v.companyName,
        department: 'Temporary Access Guest',
        nationality: 'N/A',
        status: v.insideCamp ? 'In Camp' as const : 'Resigned' as const,
        photoUrl: placeholderAvatars[0], // Visitors default to avatar
        issueCounter: 1,
        gatePassExpiryDate: v.expectedExitTime ? v.expectedExitTime.split('T')[0] : '2026-06-22',
        insideCamp: v.insideCamp
      };
    }
  }, [selectedPerson, employees, visitors]);

  // Handle printing command triggering standard print prompt inside browser
  const triggerPrintCard = () => {
    if (!personDetails) return;
    window.print();
  };

  // Submit Reissue Logs
  const handleSubmitReissue = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPerson || selectedPerson.type !== 'Employee') return;
    if (!reissueDetails.trim()) {
      alert('Please enter detailed reasoning for reprinting this security credential.');
      return;
    }

    // RBAC: Clerks require Managerial approval
    const needsManagerApproval = currentUser.role === 'Data Entry Clerk';
    if (needsManagerApproval && !isApproved) {
      alert('Manager approval is required before a Data Entry Clerk can reprint/reissue cards!');
      return;
    }

    onReissueCard(selectedPerson.id, reissueReason, reissueDetails, currentUser.name);
    
    // Reset state
    setReissueDetails('');
    setIsApproved(false);
    alert(`SECURITY AUDIT: Reissue logged. Incident tag assigned. Print counter incremented to: ${(personDetails?.issueCounter || 1) + 1}`);
  };

  const searchableList = useMemo(() => {
    const list: Array<{ id: string; name: string; type: 'Employee' | 'Visitor'; desc: string }> = [];
    employees.forEach(e => {
      // Allow reprinting active, suspended or other employees
      list.push({ id: e.id, name: e.name, type: 'Employee', desc: `${e.jobTitle} • ${e.companyName}` });
    });
    visitors.forEach(v => {
      list.push({ id: v.id, name: v.name, type: 'Visitor', desc: `Visitor Badge • ${v.companyName}` });
    });

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return list.filter(item => 
        item.name.toLowerCase().includes(q) || 
        item.id.toLowerCase().includes(q) || 
        item.desc.toLowerCase().includes(q)
      );
    }
    return list.slice(0, 5); // default slice
  }, [employees, visitors, searchQuery]);

  // Generate a mock barcode or 2D scan structure based on string
  const barcodeSegments = useMemo(() => {
    if (!personDetails) return [];
    const str = personDetails.id;
    // Hash string into numeric values to draw alternate visual lines!
    const lines: Array<{ width: number; spacing: number }> = [];
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      lines.push({
        width: (code % 3) + 1,
        spacing: (code % 2) + 1
      });
    }
    return lines;
  }, [personDetails]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200">
        <h2 className="text-xl font-bold text-neutral-900 tracking-tight font-sans">Badge Printing & Reissue Control Bureau</h2>
        <p className="text-xs text-neutral-500 font-sans mt-0.5">
          Generate secure printed photo badges with embedded barcode identifiers for camp scanning gates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Select Profile and Reissue Audit */}
        <div className="space-y-6">
          
          {/* Lookup Panel */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200">
              <h4 className="text-xs font-bold text-neutral-900 tracking-tight">1. Pick Credential Subject</h4>
            </div>
            
            <div className="p-4 border-b border-neutral-100">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                <input 
                  type="text"
                  placeholder="Query personnel by name or ID tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-neutral-50 hover:bg-white text-xs text-neutral-850 border border-neutral-200 rounded-lg pl-9 pr-4 py-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden text-xs"
                />
              </div>
            </div>

            <div className="divide-y divide-neutral-100 max-h-40 overflow-y-auto">
              {searchableList.map(item => (
                <button
                  key={item.id}
                  onClick={() => setSelectedPerson({ id: item.id, type: item.type })}
                  className={`w-full text-left p-3 text-xs hover:bg-neutral-50 flex items-center justify-between border-l-3 transition-colors ${
                    selectedPerson?.id === item.id 
                      ? 'bg-amber-50/50 border-amber-500 font-bold text-neutral-950' 
                      : 'border-transparent text-neutral-700'
                  }`}
                >
                  <div>
                    <span className="font-mono text-[10px] text-neutral-405 block">{item.id} • {item.type}</span>
                    <strong className="block text-neutral-900 text-xs mt-0.5">{item.name}</strong>
                    <span className="text-[10px] text-neutral-500 font-sans block">{item.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Replacement Issue Control Card (Module 4) */}
          {selectedPerson && selectedPerson.type === 'Employee' && personDetails && (
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden">
              <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200">
                <h4 className="text-xs font-bold text-neutral-900 tracking-tight flex items-center gap-1.5">
                  <RefreshCw className="w-4 h-4 text-amber-500" />
                  Reprint / Replacement Approval Logs
                </h4>
              </div>

              <form onSubmit={handleSubmitReissue} className="p-5 space-y-4 text-xs text-neutral-800">
                <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 text-[10px] text-neutral-600 space-y-1">
                  <p className="font-bold text-neutral-900">Current Print Counter: <strong className="font-mono text-amber-500">{personDetails?.issueCounter || 1}</strong></p>
                  <p className="leading-relaxed">
                    Reprinting requires a logged safety incident entry. This increments the issue tracking ID automatically to protect camp perimeters from duplicate badge clones.
                  </p>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-450 mb-1">Incident Classification Reason</label>
                  <select
                    value={reissueReason}
                    onChange={(e) => setReissueReason(e.target.value as any)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-2.5 py-2 text-xs focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="Lost Card">Lost Card (Full Perimeter Void)</option>
                    <option value="Damaged Card">Damaged Card (Physical Swap)</option>
                    <option value="Title Change">Title Change / Promotion</option>
                    <option value="Other">Other Operational Reprint</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-450 mb-1">Reason / Incident Details *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Provide specific notes regarding replacement event..."
                    value={reissueDetails}
                    onChange={(e) => setReissueDetails(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-2.5 py-2 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                {/* Clerks require Managerial Checkbox */}
                {currentUser.role === 'Data Entry Clerk' ? (
                  <div className="bg-rose-50 border border-rose-150 rounded-xl p-3 space-y-2">
                    <p className="text-[10px] font-bold text-red-750 flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" /> Clerks Require Override Signature
                    </p>
                    <label className="flex items-center gap-2 text-[10px] select-none text-neutral-700 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isApproved}
                        onChange={(e) => setIsApproved(e.target.checked)}
                        className="rounded border-neutral-300 text-amber-500"
                        id="override"
                      />
                      <span>Overridden and physically validated by manager Alice Johnson</span>
                    </label>
                  </div>
                ) : (
                  <div className="bg-emerald-50 text-[10px] text-emerald-800 p-2.5 rounded-lg border border-emerald-150 flex items-center gap-1.5">
                    <Unlock className="w-4 h-4 text-emerald-500" />
                    Operator rank <strong className="uppercase">{currentUser.role}</strong> has automatic reissue approval rights.
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-neutral-900 hover:bg-neutral-850 text-white py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-500" /> Approve & Log Increment
                </button>
              </form>
            </div>
          )}

        </div>

        {/* Middle and Right: Card Layout Print-Preview Engine (Module 4) */}
        <div className="lg:col-span-2 space-y-6">
          
          {selectedPerson && personDetails ? (
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden flex flex-col min-h-[500px]">
              
              <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                <div>
                  <h4 className="text-xs font-bold text-neutral-900 tracking-tight flex items-center gap-1.5">
                    <Printer className="w-4 h-4 text-neutral-500" />
                    Secure Document Layout & Print Engine
                  </h4>
                  <p className="text-[10px] text-neutral-400 font-sans mt-0.5">
                    Toggle layout formats for pocket ID cards or security gate permit credentials.
                  </p>
                </div>

                <div className="flex items-center gap-3.5 flex-wrap">
                  {/* Layout selector */}
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[8px] font-mono font-bold text-neutral-400 uppercase tracking-widest block mb-0.5">Format</span>
                    <div className="bg-neutral-200/60 p-0.5 rounded-lg flex items-center">
                      <button
                        type="button"
                        onClick={() => setSelectedTemplate('badge')}
                        className={`px-2.5 py-1 text-[10px] uppercase font-black tracking-wider rounded-md transition-all cursor-pointer border-0 ${
                          selectedTemplate === 'badge'
                            ? 'bg-white text-neutral-900 shadow-3xs font-black'
                            : 'text-neutral-500 hover:text-neutral-800 bg-transparent'
                        }`}
                      >
                        ID Badge
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedTemplate('permit')}
                        className={`px-2.5 py-1 text-[10px] uppercase font-black tracking-wider rounded-md transition-all cursor-pointer border-0 ${
                          selectedTemplate === 'permit'
                            ? 'bg-white text-neutral-900 shadow-3xs font-black'
                            : 'text-neutral-500 hover:text-neutral-800 bg-transparent'
                        }`}
                      >
                        Gate Permit
                      </button>
                    </div>
                  </div>

                  {/* Template themes (Only show for badge template style) */}
                  {selectedTemplate === 'badge' && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] font-mono font-bold text-neutral-400 uppercase tracking-widest block mb-0.5">Template Theme</span>
                      <div className="bg-neutral-200/60 p-0.5 rounded-lg flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setCardTheme('standard')}
                          className={`px-2 py-1 text-[10px] uppercase font-bold rounded-md transition-all cursor-pointer border-0 ${
                            cardTheme === 'standard'
                              ? 'bg-amber-500 text-white shadow-3xs font-black'
                              : 'text-neutral-600 hover:text-neutral-900 bg-transparent'
                          }`}
                        >
                          LYGEND -MSGP sys.png
                        </button>
                        <button
                          type="button"
                          onClick={() => setCardTheme('corporate')}
                          className={`px-2 py-1 text-[10px] uppercase font-bold rounded-md transition-all cursor-pointer border-0 ${
                            cardTheme === 'corporate'
                              ? 'bg-white text-neutral-900 shadow-3xs font-black'
                              : 'text-neutral-600 hover:text-neutral-900 bg-transparent'
                          }`}
                        >
                          Corporate
                        </button>
                        <button
                          type="button"
                          onClick={() => setCardTheme('minimalist')}
                          className={`px-2 py-1 text-[10px] uppercase font-bold rounded-md transition-all cursor-pointer border-0 ${
                            cardTheme === 'minimalist'
                              ? 'bg-white text-neutral-900 shadow-3xs font-black'
                              : 'text-neutral-600 hover:text-neutral-900 bg-transparent'
                          }`}
                        >
                          Minimalist
                        </button>
                        <button
                          type="button"
                          onClick={() => setCardTheme('secure')}
                          className={`px-2 py-1 text-[10px] uppercase font-bold rounded-md transition-all cursor-pointer border-0 ${
                            cardTheme === 'secure'
                              ? 'bg-white text-neutral-900 shadow-3xs font-black'
                              : 'text-neutral-600 hover:text-neutral-900 bg-transparent'
                          }`}
                        >
                          Onyx Gold
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 flex items-center gap-2">
                    <button
                      onClick={() => setIsPreRenderOpen(true)}
                      className="bg-amber-500 hover:bg-amber-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-black tracking-wide flex items-center gap-1.5 shadow-3xs cursor-pointer border-0 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Pre-render Card (1006x640)
                    </button>
                    <button
                      onClick={triggerPrintCard}
                      className="bg-neutral-900 hover:bg-neutral-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-3xs cursor-pointer border-0"
                    >
                      <Printer className="w-3.5 h-3.5 text-amber-500" /> {selectedTemplate === 'badge' ? 'Print Badge' : 'Print Permit'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Instruction Customizer (Only for standard theme) */}
              {cardTheme === 'standard' && selectedTemplate === 'badge' && (
                <div className="mx-5 my-1.5 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-3.5 select-none shrink-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-amber-500/10 pb-2">
                    <span className="text-[11px] font-mono tracking-wider text-amber-600 font-extrabold uppercase flex items-center gap-1.5">
                      <Settings className="w-3.5 h-3.5" /> CARD DESIGN / sys.png MULTI-LAYER CONTROLS
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer bg-white px-2 py-0.5 rounded border border-neutral-200 shadow-4xs">
                      <input 
                        type="checkbox"
                        checked={overlayOnImages}
                        onChange={(e) => setOverlayOnImages(e.target.checked)}
                        className="w-3.5 h-3.5 accent-amber-500 cursor-pointer"
                      />
                      <span className="text-[9.5px] font-mono text-neutral-700 uppercase font-black">Overlay on Image Designs (front.png / back.png)</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[8.5px] font-mono uppercase text-neutral-500 font-black">1. Safety Instruction Text</label>
                      <input 
                        type="text"
                        value={safetyInstruction}
                        onChange={(e) => setSafetyInstruction(e.target.value)}
                        className="w-full bg-white hover:bg-neutral-50 border border-neutral-200 rounded-md px-2.5 py-1 text-[11px] text-neutral-800 focus:ring-1 focus:ring-amber-500"
                        placeholder="e.g. Adhere to safety guidelines..."
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[8.5px] font-mono uppercase text-neutral-500 font-black">2. Emergency Hotline Number</label>
                      <input 
                        type="text"
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        className="w-full bg-white hover:bg-neutral-50 border border-neutral-200 rounded-md px-2.5 py-1 text-[11px] text-neutral-800 focus:ring-1 focus:ring-amber-500"
                        placeholder="e.g. 008821644412119"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[8.5px] font-mono uppercase text-neutral-500 font-black">3. Wear Directive Notice</label>
                      <input 
                        type="text"
                        value={wearIDNotice}
                        onChange={(e) => setWearIDNotice(e.target.value)}
                        className="w-full bg-white hover:bg-neutral-50 border border-neutral-200 rounded-md px-2.5 py-1 text-[11px] text-neutral-800 focus:ring-1 focus:ring-amber-500"
                        placeholder="e.g. WARE / WEAR THE ID AT ALL TIMES"
                      />
                    </div>
                  </div>
                  {overlayOnImages && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 border-t border-neutral-100 mt-1">
                      <div className="space-y-1">
                        <label className="block text-[8.5px] font-mono uppercase text-neutral-500 font-black">Front Card Design Image source</label>
                        <input 
                          type="text"
                          value={frontBgImage}
                          onChange={(e) => setFrontBgImage(e.target.value)}
                          className="w-full bg-white hover:bg-neutral-50 border border-neutral-200 rounded-md px-2.5 py-1 text-[11px] text-neutral-800 focus:ring-1 focus:ring-amber-500"
                          placeholder="/front.png"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8.5px] font-mono uppercase text-neutral-500 font-black">Back Card Design Image source</label>
                        <input 
                          type="text"
                          value={backBgImage}
                          onChange={(e) => setBackBgImage(e.target.value)}
                          className="w-full bg-white hover:bg-neutral-50 border border-neutral-200 rounded-md px-2.5 py-1 text-[11px] text-neutral-800 focus:ring-1 focus:ring-amber-500"
                          placeholder="/back.png"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Live Clearance Customizer (Only for permit layout) */}
              {selectedTemplate === 'permit' && (
                <div className="mx-5 my-1.5 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-3.5 select-none shrink-0 text-left">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-amber-500/10 pb-2">
                    <span className="text-[11px] font-mono tracking-wider text-amber-600 font-extrabold uppercase flex items-center gap-1.5">
                      <Settings className="w-3.5 h-3.5" /> AUTHORIZED CLEARANCE CHECKLIST
                    </span>
                    <span className="text-[10px] text-neutral-500 font-mono">Select valid transit zones for this print</span>
                  </div>
                  <div className="flex flex-wrap gap-3.5 pt-1">
                    {CLEARANCE_OPTIONS.map((option) => {
                      const isChecked = selectedClearances.includes(option);
                      return (
                        <label 
                          key={option} 
                          className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border transition-all select-none text-xs font-bold leading-none ${
                            isChecked 
                              ? 'bg-neutral-900 border-neutral-900 text-white shadow-3xs' 
                              : 'bg-white border-neutral-200 text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedClearances([...selectedClearances, option]);
                              } else {
                                setSelectedClearances(selectedClearances.filter(item => item !== option));
                              }
                            }}
                            className="w-4 h-4 accent-amber-500 cursor-pointer rounded"
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Badges Layout Canvas Frame centered */}
              <div className="flex-1 bg-neutral-100 flex items-center justify-center p-6 overflow-x-auto">
                            {selectedTemplate === 'badge' ? (
                  /* Visual rendering of ID Card template with selected style */
                  <div id="printable-id-card" className="flex flex-col md:flex-row gap-6 items-center justify-center py-4">
                    
                    {/* Render Standard sys.png Double-Box Theme */}
                    {cardTheme === 'standard' && (
                      <>
                        {/* FRONT SIDE */}
                        <div 
                          className="w-[450px] h-[280px] rounded-3xl border border-neutral-300 shadow-xl relative select-none overflow-hidden bg-white text-black font-sans shrink-0 border-solid"
                          style={overlayOnImages && frontBgImage && frontBgImage !== '/front.png' ? {
                            backgroundImage: `url(${frontBgImage})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          } : {}}
                        >
                          {/* Top-Left Logo Block */}
                          <div className="absolute top-4 left-4 z-10">
                            <LygendLogo className="h-8 w-auto" iconOnly={false} textColorClass="text-black" />
                          </div>

                          {/* Top-Right Employee ID Block in RED */}
                          <div className="absolute top-4 right-4 z-10 font-mono text-xs font-black text-[#E50012] leading-none">
                            {personDetails.id}
                          </div>

                          {/* Left-Side Employee Photo below logo, extending to bottom, and close to middle */}
                          <div className="absolute left-4 top-[56px] bottom-4 w-[190px] z-10 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 shadow-2xs">
                            <img 
                              src={personDetails.photoUrl} 
                              alt={personDetails.name} 
                              className="w-full h-full object-cover grayscale-0 contrast-100 animate-fade-in"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          {/* Right-Side Employee Details in remaining space */}
                          <div className="absolute left-[214px] right-4 top-[56px] bottom-4 z-10 flex flex-col justify-center text-left space-y-2.5 text-black">
                            <div>
                              <span className="text-[7.5px] font-mono tracking-wider block text-neutral-500 uppercase leading-none mb-0.5">Job Title</span>
                              <span className="text-[11.5px] font-extrabold uppercase leading-tight text-black block truncate" title={personDetails.jobTitle}>
                                {personDetails.jobTitle || 'N/A'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono tracking-wider block text-neutral-500 uppercase leading-none mb-0.5">Employee Name</span>
                              <span className="text-[17px] font-black uppercase leading-none text-black block tracking-tight" title={personDetails.name}>
                                {personDetails.name}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono tracking-wider block text-neutral-500 uppercase leading-none mb-0.5">Department</span>
                              <span className="text-[11px] font-semibold uppercase leading-tight text-neutral-800 block truncate" title={personDetails.department}>
                                {personDetails.department || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* CARD BACK */}
                        <div 
                          className="w-[450px] h-[280px] rounded-3xl border border-neutral-300 shadow-xl relative select-none overflow-hidden bg-white text-black font-sans shrink-0 border-solid"
                          style={overlayOnImages && backBgImage && backBgImage !== '/back.png' ? {
                            backgroundImage: `url(${backBgImage})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          } : {}}
                        >
                          {/* Top Left Logo on Back */}
                          <div className="absolute top-4 left-4 z-10">
                            <LygendLogo className="h-7 w-auto" iconOnly={false} textColorClass="text-black" />
                          </div>

                          {/* Upper-right tag */}
                          <div className="absolute top-4 right-4 z-10 font-mono text-[7px] text-neutral-500 font-extrabold uppercase tracking-widest leading-none">
                            ADMINISTRATIVE UNIT
                          </div>

                          {/* Content Section with HSE rules & emergency hotline */}
                          <div className="absolute inset-x-5 top-12 bottom-4 flex flex-col justify-between pt-3 text-black">
                            <div className="space-y-1.5">
                              <h4 className="text-[8.5px] font-black text-black tracking-wider uppercase border-b border-neutral-200 pb-1 text-left">
                                ⚠️ CAMP SAFETY & HEALTH CODE
                              </h4>
                              <p className="text-[10px] font-semibold text-black leading-relaxed text-left">
                                {safetyInstruction || "All personnel inside the Camp must display their badge at all times. Follow site safety rules as directed."}
                              </p>
                            </div>

                            <div className="space-y-1.5 text-black">
                              <h4 className="text-[8.5px] font-black text-black tracking-wider uppercase border-b border-neutral-200 pb-1 text-left">
                                📞 EMERGENCY CONTACTS
                              </h4>
                              <div className="flex justify-between items-center bg-neutral-50 border border-neutral-200/50 rounded-lg px-2.5 py-1.5 text-black">
                                <div>
                                  <span className="text-[7px] font-mono text-neutral-550 uppercase block font-bold leading-none mb-0.5">SITE HOTLINE</span>
                                  <span className="text-[11.5px] font-mono font-black text-black tracking-wider leading-none">
                                    {emergencyPhone || "119"}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[7px] font-mono text-neutral-550 uppercase block font-bold leading-none mb-0.5">DIRECTIVE</span>
                                  <span className="text-[8.5px] font-black text-black uppercase leading-none">
                                    {wearIDNotice || "WEAR ID"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Crisp centered barcode segment */}
                            <div className="flex flex-col items-center pt-1 mt-0.5 border-t border-neutral-100">
                              <div className="flex items-end h-3 w-40 gap-[1px]">
                                {barcodeSegments.slice(0, 20).map((seg, idx) => (
                                  <div 
                                    key={idx} 
                                    className="bg-black shrink-0" 
                                    style={{ 
                                      width: `${seg.width}px`, 
                                      height: '11px',
                                      marginRight: `${seg.spacing}px`
                                    }} 
                                  />
                                ))}
                              </div>
                              <span className="text-[6px] text-neutral-500 uppercase tracking-widest font-mono mt-0.5 font-bold">
                                Return directly to Security Control Room if found.
                              </span>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Render Corporate Theme */}
                    {cardTheme === 'corporate' && (
                      <>
                        {/* FRONT SIDE */}
                        <div 
                          className="w-[450px] h-[280px] rounded-3xl border-[5px] border-double border-black shadow-xl relative select-none overflow-hidden bg-white text-black font-sans shrink-0"
                        >
                          {/* Top-Left Logo Block */}
                          <div className="absolute top-4 left-4 z-10">
                            <LygendLogo className="h-8 w-auto" iconOnly={false} textColorClass="text-black" />
                          </div>

                          {/* Top-Right Employee ID Block in RED */}
                          <div className="absolute top-4.5 right-4 z-10 font-mono text-xs font-black text-[#E50012] leading-none">
                            {personDetails.id}
                          </div>

                          {/* Left-Side Employee Photo: styled with high-contrast sharp black border */}
                          <div className="absolute left-4 top-[56px] bottom-4 w-[190px] z-10 overflow-hidden border border-black p-0.5 bg-neutral-50">
                            <img 
                              src={personDetails.photoUrl} 
                              alt={personDetails.name} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          {/* Right-Side Employee Details in remaining space */}
                          <div className="absolute left-[214px] right-4 top-[56px] bottom-4 z-10 flex flex-col justify-center text-left py-2 border-l border-neutral-100 pl-4 text-black">
                            <div className="space-y-4">
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-500 uppercase leading-none mb-1">Corporate Position</span>
                                <span className="text-[12px] font-extrabold uppercase leading-none text-black block truncate">
                                  {personDetails.jobTitle || 'N/A'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-500 uppercase leading-none mb-1">Personnel Name</span>
                                <span className="text-[18px] font-black uppercase leading-tight text-black block tracking-tight">
                                  {personDetails.name}
                                </span>
                              </div>
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-500 uppercase leading-none mb-1">Business Division</span>
                                <span className="text-[11.5px] font-bold uppercase leading-none text-neutral-800 block truncate">
                                  {personDetails.department || 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* CARD BACK */}
                        <div 
                          className="w-[450px] h-[280px] rounded-3xl border-[5px] border-double border-black shadow-xl relative select-none overflow-hidden bg-white text-black font-sans shrink-0"
                        >
                          {/* Top Left Logo on Back */}
                          <div className="absolute top-4 left-4 z-10">
                            <LygendLogo className="h-7 w-auto" iconOnly={false} textColorClass="text-black" />
                          </div>

                          {/* Upper-right tag */}
                          <div className="absolute top-4.5 right-4 z-10 font-mono text-[7px] text-neutral-600 font-extrabold uppercase tracking-widest leading-none">
                            CENTRAL AUTHORITY CO.
                          </div>

                          {/* Content Section with Corporate HSE rules & hotline */}
                          <div className="absolute inset-x-5 top-12 bottom-4 flex flex-col justify-between pt-3 text-black">
                            <div className="space-y-1.5 font-sans">
                              <h4 className="text-[8.5px] font-black text-black tracking-wider uppercase border-b border-black/10 pb-1 text-left">
                                ⚠️ WORKPLACE COMPLIANCE & SAFETY DIRECTIVES
                              </h4>
                              <p className="text-[10px] font-medium text-black leading-relaxed text-left">
                                {safetyInstruction || "All personnel inside the Camp must display their badge at all times. Follow site safety rules as directed."}
                              </p>
                            </div>

                            <div className="space-y-1.5 text-black">
                              <h4 className="text-[8.5px] font-black text-black tracking-wider uppercase border-b border-black/10 pb-1 text-left">
                                📞 OFFICIAL EMERGENCY SYSTEM
                              </h4>
                              <div className="flex justify-between items-center bg-transparent border border-black/25 rounded-md px-2.5 py-1.5 text-black">
                                <div>
                                  <span className="text-[7px] font-mono text-neutral-550 uppercase block font-bold leading-none mb-0.5">EMERGENCY FIRST RESPONSE</span>
                                  <span className="text-[11.5px] font-mono font-black text-black tracking-wider leading-none">
                                    {emergencyPhone || "119"}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[7px] font-mono text-neutral-550 uppercase block font-bold leading-none mb-0.5">SITE NOTICE</span>
                                  <span className="text-[8.5px] font-bold text-black uppercase leading-none">
                                    {wearIDNotice || "CARD MANDATORY"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Crisp centered barcode segment */}
                            <div className="flex flex-col items-center pt-1 border-t border-black/10">
                              <div className="flex items-end h-3 w-40 gap-[1px]">
                                {barcodeSegments.slice(0, 20).map((seg, idx) => (
                                  <div 
                                    key={idx} 
                                    className="bg-black shrink-0" 
                                    style={{ 
                                      width: `${seg.width}px`, 
                                      height: '11px',
                                      marginRight: `${seg.spacing}px`
                                    }} 
                                  />
                                ))}
                              </div>
                              <span className="text-[6.5px] text-neutral-500 uppercase tracking-widest font-mono mt-0.5 font-semibold">
                                PROPERTY OF LYGEND -MSGP ACCESS SYSTEM - VOID IF ALTERED
                              </span>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Render Minimalist Theme */}
                    {cardTheme === 'minimalist' && (
                      <>
                        {/* FRONT SIDE */}
                        <div 
                          className="w-[450px] h-[280px] rounded-3xl border border-neutral-200 shadow-xl relative select-none overflow-hidden bg-white text-black font-sans shrink-0"
                        >
                          {/* Top-Left Logo Block */}
                          <div className="absolute top-4 left-4 z-10">
                            <LygendLogo className="h-8 w-auto" iconOnly={false} textColorClass="text-black" />
                          </div>

                          {/* Top-Right Employee ID Block in RED */}
                          <div className="absolute top-4 right-4 z-10 font-mono text-xs font-semibold text-[#E50012] leading-none">
                            {personDetails.id}
                          </div>

                          {/* Left-Side Employee Photo */}
                          <div className="absolute left-4 top-[56px] bottom-4 w-[190px] z-10 overflow-hidden rounded-xl border border-neutral-100 bg-neutral-50">
                            <img 
                              src={personDetails.photoUrl} 
                              alt={personDetails.name} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          {/* Right-Side Employee Details in remaining space */}
                          <div className="absolute left-[214px] right-4 top-[56px] bottom-4 z-10 flex flex-col justify-center text-left py-1 text-black">
                            <div className="space-y-4">
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-450 uppercase leading-none mb-1">Employment Title</span>
                                <span className="text-[12px] font-bold uppercase leading-none text-black block truncate">
                                  {personDetails.jobTitle || 'N/A'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-450 uppercase leading-none mb-1">Name</span>
                                <span className="text-[18px] font-extrabold uppercase leading-none text-black block tracking-tight">
                                  {personDetails.name}
                                </span>
                              </div>
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-400 uppercase leading-none mb-1">Department Branch</span>
                                <span className="text-[11.5px] font-medium uppercase leading-none text-neutral-700 block truncate">
                                  {personDetails.department || 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* CARD BACK */}
                        <div 
                          className="w-[450px] h-[280px] rounded-3xl border border-neutral-200 shadow-xl relative select-none overflow-hidden bg-white text-black font-sans shrink-0"
                        >
                          {/* Top Left Logo on Back */}
                          <div className="absolute top-4 left-4 z-10">
                            <LygendLogo className="h-7 w-auto" iconOnly={false} textColorClass="text-black" />
                          </div>

                          {/* Upper-right tag */}
                          <div className="absolute top-4 right-4 z-10 font-mono text-[7px] text-neutral-400 uppercase tracking-widest leading-none font-bold">
                            MINIM CODE SECURE
                          </div>

                          {/* Content Section with HSE rules & emergency hotline */}
                          <div className="absolute inset-x-5 top-12 bottom-4 flex flex-col justify-between pt-3 text-black">
                            <div className="space-y-1">
                              <h4 className="text-[8px] font-bold text-black tracking-widest uppercase border-b border-neutral-100 pb-1 text-left">
                                SAFETY REGULATION
                              </h4>
                              <p className="text-[10px] font-normal text-black leading-relaxed text-left">
                                {safetyInstruction || "All personnel inside the Camp must display their badge at all times. Follow site safety rules as directed."}
                              </p>
                            </div>

                            <div className="space-y-1.5 text-black">
                              <h4 className="text-[8px] font-bold text-black tracking-widest uppercase border-b border-neutral-100 pb-1 text-left">
                                IN CASE OF EMERGENCY
                              </h4>
                              <div className="flex justify-between items-center bg-stone-50/50 border border-neutral-200 rounded-md px-2.5 py-1.5 text-black">
                                <div>
                                  <span className="text-[7.5px] font-mono text-neutral-450 uppercase block leading-none mb-0.5">SITE DIRECT DIAL</span>
                                  <span className="text-[11px] font-mono font-bold text-black tracking-wider leading-none">
                                    {emergencyPhone || "119"}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[7px] font-mono text-neutral-450 uppercase block leading-none mb-0.5">INSTRUCTIONS</span>
                                  <span className="text-[8.5px] font-bold text-black uppercase leading-none">
                                    {wearIDNotice || "WEAR TAG"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Crisp centered barcode segment */}
                            <div className="flex flex-col items-center pt-1 border-t border-neutral-100">
                              <div className="flex items-end h-3 w-40 gap-[1px]">
                                {barcodeSegments.slice(0, 20).map((seg, idx) => (
                                  <div 
                                    key={idx} 
                                    className="bg-black shrink-0" 
                                    style={{ 
                                      width: `${seg.width}px`, 
                                      height: '11px',
                                      marginRight: `${seg.spacing}px`
                                    }} 
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Render Onyx Gold High-Security Theme */}
                    {cardTheme === 'secure' && (
                      <>
                        {/* FRONT SIDE */}
                        <div 
                          className="w-[450px] h-[280px] rounded-3xl border border-neutral-300 shadow-xl relative select-none overflow-hidden bg-white text-black font-sans shrink-0"
                        >
                          {/* Top-Left Logo Block */}
                          <div className="absolute top-4 left-4 z-10">
                            <LygendLogo className="h-8 w-auto" iconOnly={false} textColorClass="text-black" />
                          </div>

                          {/* Top-Right Employee ID Block in RED */}
                          <div className="absolute top-4 right-4 z-10 font-mono text-xs font-black text-[#E50012] leading-none">
                            {personDetails.id}
                          </div>

                          {/* Left-Side Employee Photo */}
                          <div className="absolute left-4 top-[56px] bottom-4 w-[190px] z-10 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
                            <img 
                              src={personDetails.photoUrl} 
                              alt={personDetails.name} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          {/* Right-Side Employee Details in remaining space */}
                          <div className="absolute left-[214px] right-4 top-[56px] bottom-4 z-10 flex flex-col justify-center text-left py-1 text-black">
                            <div className="space-y-4">
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-500 uppercase leading-none mb-1">Position Level</span>
                                <span className="text-[12px] font-extrabold uppercase leading-none text-black block truncate">
                                  {personDetails.jobTitle || 'N/A'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-500 uppercase leading-none mb-1">Employee Name</span>
                                <span className="text-[18px] font-black uppercase leading-none text-black block tracking-tight">
                                  {personDetails.name}
                                </span>
                              </div>
                              <div>
                                <span className="text-[7.5px] font-mono tracking-widest block text-neutral-500 uppercase leading-none mb-1">Company Branch</span>
                                <span className="text-[11.5px] font-bold uppercase leading-none text-neutral-800 block truncate">
                                  {personDetails.department || 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* CARD BACK */}
                        <div 
                          className="w-[450px] h-[280px] rounded-3xl border border-neutral-300 shadow-xl relative select-none overflow-hidden bg-white text-black font-sans shrink-0"
                        >
                          {/* Top Left Logo on Back */}
                          <div className="absolute top-4 left-4 z-10">
                            <LygendLogo className="h-7 w-auto" iconOnly={false} textColorClass="text-black" />
                          </div>

                          {/* Upper-right tag */}
                          <div className="absolute top-4 right-4 z-10 font-mono text-[7px] text-neutral-550 font-extrabold uppercase tracking-widest leading-none">
                            CENTRAL AUTHORITY CONTROL
                          </div>

                          {/* Content Section with HSE rules & emergency hotline */}
                          <div className="absolute inset-x-5 top-12 bottom-4 flex flex-col justify-between pt-3 text-black">
                            <div className="space-y-1.5 font-sans justify-start text-left">
                              <h4 className="text-[8.5px] font-black text-black tracking-wider uppercase border-b border-neutral-200 pb-1 text-left">
                                ⚠️ CAMP SAFETY & HEALTH CODE
                              </h4>
                              <p className="text-[10px] font-semibold text-black leading-relaxed text-left">
                                {safetyInstruction || "All personnel inside the Camp must display their badge at all times. Follow site safety rules as directed."}
                              </p>
                            </div>

                            <div className="space-y-1.5 text-black">
                              <h4 className="text-[8.5px] font-black text-black tracking-wider uppercase border-b border-neutral-200 pb-1 text-left">
                                📞 EMERGENCY CONTACTS
                              </h4>
                              <div className="flex justify-between items-center bg-neutral-50 border border-neutral-200/50 rounded-lg px-2.5 py-1.5 text-black">
                                <div>
                                  <span className="text-[7px] font-mono text-neutral-550 uppercase block font-bold leading-none mb-0.5">SITE HOTLINE</span>
                                  <span className="text-[11.5px] font-mono font-black text-black tracking-wider leading-none">
                                    {emergencyPhone || "119"}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[7px] font-mono text-neutral-550 uppercase block font-bold leading-none mb-0.5">DIRECTIVE</span>
                                  <span className="text-[8.5px] font-black text-black uppercase leading-none">
                                    {wearIDNotice || "WEAR ID"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Crisp centered barcode segment */}
                            <div className="flex flex-col items-center pt-1 mt-0.5 border-t border-neutral-100">
                              <div className="flex items-end h-3 w-40 gap-[1px]">
                                {barcodeSegments.slice(0, 20).map((seg, idx) => (
                                  <div 
                                    key={idx} 
                                    className="bg-black shrink-0" 
                                    style={{ 
                                      width: `${seg.width}px`, 
                                      height: '11px',
                                      marginRight: `${seg.spacing}px`
                                    }} 
                                  />
                                ))}
                              </div>
                              <span className="text-[6px] text-neutral-500 uppercase tracking-widest font-mono mt-0.5 font-bold">
                                Return directly to Security Control Room if found.
                              </span>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                  </div>
                ) : (
                  /* Visual rendering of high-security official paper-sized GATE PASS PERMIT */
                  <div 
                    id="printable-gate-permit" 
                    className="w-full max-w-2xl bg-white border-2 border-neutral-300 shadow-2xl p-7 my-4 text-neutral-950 font-sans relative overflow-hidden text-left rounded-2xl"
                  >
                    {/* Watermark security patterns background */}
                    <div className="absolute inset-0 opacity-[0.015] pointer-events-none flex items-center justify-center select-none rotate-12 transform scale-125">
                      <div className="text-8xl font-mono tracking-widest font-black text-black">LYGEND -MSGP SECURITY</div>
                    </div>

                    {/* Colored corporate layout header borders */}
                    <div className="absolute top-0 left-0 right-0 h-1.5 flex">
                      <div className="flex-1 bg-slate-900" />
                      <div className="flex-1 bg-amber-500" />
                    </div>

                    {/* Standard corporate header strip */}
                    <div className="flex flex-col sm:flex-row items-center sm:justify-between border-b border-neutral-200 pb-3 mt-1.5 gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                          <LygendIcon className="w-6 h-6 flex-shrink-0" />
                        </div>
                        <div className="text-center sm:text-left">
                          <h3 className="text-xs font-black tracking-widest uppercase text-neutral-900 font-sans">LYGEND -MSGP INDUSTRIAL CO.</h3>
                          <p className="text-[9px] font-black text-amber-600 tracking-wider font-mono">GATE & CAMP CONVEX MOVEMENT PERMIT</p>
                        </div>
                      </div>

                      <div className="text-center sm:text-right font-mono space-y-0.5">
                        <span className="text-[8.5px] bg-neutral-900 text-white px-2 py-0.5 rounded font-black tracking-wider block">
                          DOCUMENT REFERENCE
                        </span>
                        <span className="text-xs font-bold text-neutral-800 tracking-wider block pt-0.5">
                          GP-{personDetails.id}-#{personDetails.issueCounter}
                        </span>
                      </div>
                    </div>

                    {/* Expiry dynamic warning banner */}
                    {(() => {
                      const now = new Date('2026-06-22T00:00:00');
                      let expired = false;
                      const gatePermitExp = (personDetails as any).gatePermitExpiryDate;
                      if (gatePermitExp && gatePermitExp !== 'N/A') {
                        try {
                          const exp = new Date(gatePermitExp + 'T00:00:00');
                          expired = exp < now;
                        } catch {
                          expired = false;
                        }
                      }
                      
                      return expired ? (
                        <div className="mt-4 px-4 py-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2">
                          <ShieldAlert className="w-5 h-5 flex-shrink-0 text-rose-600 animate-pulse" />
                          <div className="text-xs text-left">
                            <span className="font-black uppercase tracking-wider block">⚠️ PERMIT STATUS: CRITICAL DOCUMENT EXPIRED</span>
                            <p className="text-[10px] text-rose-600/90 font-medium font-sans mt-0.5">This document is expired and is legally void. Security checkpoint egress is restricted.</p>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 px-4 py-2.5 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-xl flex items-center gap-2">
                          <FileCheck className="w-5 h-5 flex-shrink-0 text-emerald-600" />
                          <div className="text-xs text-left">
                            <span className="font-black uppercase tracking-wider block">🟢 PERMIT STATUS: VERIFIED ACTIVE & COMPLIANT</span>
                            <p className="text-[10px] text-emerald-700/90 font-medium font-sans mt-0.5">Credential matches database logs. Registered access is valid for camp gates entry.</p>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Roster & Information split grid block */}
                    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Left side portrait box */}
                      <div className="flex flex-col items-center gap-2 text-center">
                        <div className="w-32 h-38 bg-neutral-50 rounded-xl border-4 border-double border-neutral-300 p-1 flex items-center justify-center overflow-hidden shadow-sm">
                          <img 
                            src={personDetails.photoUrl} 
                            alt={personDetails.name} 
                            className="w-full h-full object-cover rounded-lg"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-[#F2A900]/10 text-[#C89D34] px-2 py-0.5 rounded border border-[#C89D34]/20 uppercase">
                          Authorized Photo
                        </span>
                      </div>

                      {/* Right side profile table */}
                      <div className="md:col-span-2 space-y-4">
                        <div className="border border-neutral-200 rounded-xl overflow-hidden text-xs">
                          <div className="grid grid-cols-3 bg-neutral-50 border-b border-neutral-200 font-mono text-[10px] font-bold text-neutral-500 uppercase tracking-wider px-3 py-1.5">
                            <div className="col-span-1">Registry Category</div>
                            <div className="col-span-2">Credential Value Details</div>
                          </div>
                          
                          <div className="divide-y divide-neutral-150 font-sans text-neutral-800">
                            <div className="grid grid-cols-3 px-3 py-2">
                              <span className="font-bold text-neutral-500 text-[10px] uppercase font-mono mt-0.5">Full Name</span>
                              <span className="col-span-2 font-black text-neutral-950 uppercase">{personDetails.name}</span>
                            </div>
                            <div className="grid grid-cols-3 px-3 py-2">
                              <span className="font-bold text-neutral-500 text-[10px] uppercase font-mono mt-0.5">UID Number</span>
                              <span className="col-span-2 font-mono font-bold text-blue-700">{personDetails.id}</span>
                            </div>
                            <div className="grid grid-cols-3 px-3 py-2">
                              <span className="font-bold text-neutral-500 text-[10px] uppercase font-mono mt-0.5">Position</span>
                              <span className="col-span-2 font-bold text-neutral-800">{personDetails.jobTitle}</span>
                            </div>
                            <div className="grid grid-cols-3 px-3 py-2">
                              <span className="font-bold text-neutral-500 text-[10px] uppercase font-mono mt-0.5">Department</span>
                              <span className="col-span-2 text-neutral-800 font-semibold">{personDetails.department}</span>
                            </div>
                            <div className="grid grid-cols-3 px-3 py-2">
                              <span className="font-bold text-neutral-500 text-[10px] uppercase font-mono mt-0.5">Organization</span>
                              <span className="col-span-2 text-blue-800 font-black tracking-wide uppercase font-mono text-[11px]">
                                {personDetails.companyName}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 px-3 py-2">
                              <span className="font-bold text-neutral-500 text-[10px] uppercase font-mono mt-0.5">Nationality</span>
                              <span className="col-span-2 text-neutral-800 font-medium text-xs">
                                {personDetails.nationality || "—"}
                                {('nationalId' in personDetails) && ` • ID: ${(personDetails as any).nationalId}`}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Zone Clearance section */}
                    <div className="mt-6 space-y-2 col-span-3 text-left">
                      <h4 className="text-xs font-black uppercase tracking-wider text-neutral-900 border-b border-neutral-200 pb-1 flex items-center gap-1.5 font-mono">
                        <Building className="w-3.5 h-3.5 text-[#F2A900]" />
                        Authorized Camp Transit Clearances
                      </h4>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-[9px]">
                        {CLEARANCE_OPTIONS.map((option) => {
                          const isSelected = selectedClearances.includes(option);
                          return (
                            <div 
                              key={option} 
                              className={`border p-1.5 rounded-lg flex items-center gap-1 transition-all ${
                                isSelected 
                                  ? 'bg-emerald-50/40 border-emerald-300 text-neutral-900 font-bold' 
                                  : 'bg-neutral-50/50 border-neutral-100 text-neutral-400 opacity-60'
                              }`}
                            >
                              {isSelected ? (
                                <CheckCircle className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <XCircle className="w-3 h-3 text-neutral-300 flex-shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="font-extrabold leading-tight text-[8.5px] uppercase truncate" title={option}>{option}</p>
                                <p className="text-[6.5px] text-neutral-450 font-mono tracking-tighter uppercase leading-none">
                                  {isSelected ? 'GRANTED' : 'RESTRICTED'}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Timeline dates validity blocks */}
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-neutral-200 py-4 font-mono text-center">
                      <div>
                        <span className="text-[9px] text-neutral-400 font-bold uppercase block">REGISTRATION STATUS</span>
                        <strong className="text-sm font-black text-neutral-950 tracking-wider block mt-1">
                          {personDetails.status}
                        </strong>
                      </div>
                      <div className="border-t sm:border-t-0 sm:border-l border-neutral-200 pt-3 sm:pt-0">
                        <span className="text-[9px] text-neutral-400 font-bold uppercase block">GATE EXPIRE DATE</span>
                        <strong className="text-sm font-black text-[#C89D34] tracking-wider block mt-1 flex items-center justify-center gap-1.5">
                          {personDetails.gatePassExpiryDate}
                        </strong>
                      </div>
                    </div>

                    {/* Physical terms compliance declaration */}
                    <div className="mt-5 text-[9px] text-neutral-500 leading-relaxed space-y-1 bg-neutral-50 border border-neutral-200/60 p-3.5 rounded-xl text-left">
                      <span className="font-black text-neutral-900 uppercase block tracking-wider">HSE CAMP PERIMETER PROTECTION DIRECTIVE</span>
                      <p>
                        This gatepass document authorizes physical entry. The holder must wear standard safety shoes, protective helmets, and reflex safety vests at all mining sectors. Under no circumstance is this permit transferable. Loss of physical credentials must be logged immediately at the Central Guards Bureau.
                      </p>
                    </div>

                    {/* Verification sign-offs & stamps */}
                    <div className="mt-8 flex flex-col sm:flex-row justify-between items-center bg-white gap-6">
                      
                      {/* Left: Stamp */}
                      <div className="relative select-none flex items-center justify-center p-2">
                        <div className="w-24 h-24 border-4 border-dashed border-red-500/80 rounded-full flex flex-col items-center justify-center text-center text-red-500 font-black rotate-12 bg-white/50 shadow-3xs p-1 select-none pointer-events-none">
                          <span className="text-[7px] tracking-widest font-mono text-red-500/70 border-b border-red-500/30 pb-0.5">LYGEND -MSGP</span>
                          <span className="text-[10px] tracking-wider my-0.5 text-rose-600">APPROVED</span>
                          <span className="text-[5.5px] tracking-widest text-[#C89D34] font-bold">HSE CAMP OFFICE</span>
                          <span className="text-[6.5px] font-mono mt-0.5 tracking-wider text-red-500/70">DEPT SIGN-OFF</span>
                        </div>
                      </div>

                      {/* Right: signatures */}
                      <div className="flex gap-8 text-center text-[10px] font-sans">
                        <div className="space-y-4">
                          <span className="text-neutral-500 uppercase font-bold tracking-wider font-mono text-[8px] block">HSE Operations</span>
                          <span className="font-serif italic font-bold text-sm text-neutral-800 tracking-wider block h-6 border-b border-neutral-300 w-32 border-dashed">
                            Wei Lin
                          </span>
                          <span className="text-neutral-400 block mt-0.5 font-sans">Lin Wei, HSE Manager</span>
                        </div>
                        <div className="space-y-4">
                          <span className="text-neutral-500 uppercase font-bold tracking-wider font-mono text-[8px] block">Corporate Security</span>
                          <span className="font-mono text-neutral-500 text-xs tracking-widest uppercase font-bold block h-6 border-b border-neutral-300 w-32 border-dashed pt-1">
                            GATES CONTROLS
                          </span>
                          <span className="text-neutral-400 block mt-0.5 font-sans">Alpha Desk Guards</span>
                        </div>
                      </div>

                    </div>

                  </div>
                )}

              </div>

              {/* Instructions and help info */}
              <div className="p-4 bg-neutral-50 text-[10px] text-neutral-450 text-center font-sans border-t border-neutral-200">
                {selectedTemplate === 'badge' ? (
                  <span>Tip: Front and Back parts are laid out simultaneously for cleaner printing. Check-in scanners bypass QR constraints.</span>
                ) : (
                  <span>Important: Print documents on certified letterhead or standard paper templates for full legal safety verification.</span>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-neutral-200 p-16 text-center text-neutral-400 text-xs italic flex flex-col items-center justify-center h-full">
              <ScanBarcode className="w-12 h-12 text-neutral-300 mb-2" />
              Pick a member profile from current camp directory sidebar to construct print badges.
            </div>
          )}

        </div>

      </div>

      {/* High-Resolution HD 1006x640 Canvas Pre-Renderer Modal */}
      {personDetails && (
        <CardPreRendererModal
          isOpen={isPreRenderOpen}
          onClose={() => setIsPreRenderOpen(false)}
          personDetails={personDetails}
          selectedTemplate={selectedTemplate}
          cardTheme={cardTheme}
          selectedClearances={selectedClearances}
          safetyInstruction={safetyInstruction}
          emergencyPhone={emergencyPhone}
          wearIDNotice={wearIDNotice}
          frontBgImage={frontBgImage}
          backBgImage={backBgImage}
          overlayOnImages={overlayOnImages}
        />
      )}

    </div>
  );
}
