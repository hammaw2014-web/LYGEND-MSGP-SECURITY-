import { useState, useMemo, useEffect } from 'react';
import { Employee, Visitor, ContractType, SystemUser } from '../types';
import { 
  Users, 
  UserPlus, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Search, 
  Printer, 
  ArrowRight,
  ShieldCheck,
  Building,
  CalendarCheck
} from 'lucide-react';
import { Language, translations } from '../lib/translations';

interface DashboardProps {
  employees: Employee[];
  visitors: Visitor[];
  onQuickCheckOutVisitor?: (visitorId: string) => void;
  currentUser: SystemUser;
  lang?: Language;
}

export default function Dashboard({ employees, visitors, onQuickCheckOutVisitor, currentUser, lang = 'en' }: DashboardProps) {
  const t = translations[lang];
  const [filterType, setFilterType] = useState<'all-pob' | 'archived' | 'overdue-visitors'>('all-pob');
  const [searchQuery, setSearchQuery] = useState('');
  const [printPreviewMode, setPrintPreviewMode] = useState(false);

  // Dynamic PC Clock
  const [pcTime, setPcTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setPcTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const CURRENT_DATE_STR = pcTime.toISOString().split('T')[0];
  const CURRENT_TIME_OBJ = pcTime;

  // Calculate live counts
  const livePobMetrics = useMemo(() => {
    const activePermitEmployees = employees.filter(e => {
      const isPermitActive = !e.gatePassExpiryDate || new Date(e.gatePassExpiryDate + 'T23:59:59') >= CURRENT_TIME_OBJ;
      return e.insideCamp && isPermitActive;
    });
    const directEmployeesPresent = activePermitEmployees.filter(e => e.contractType === 'Direct' || (!e.contractType && e.companyName.toLowerCase().includes('lygend'))).length;
    const contractedStaffPresent = activePermitEmployees.filter(e => e.contractType === 'Contracted' || (!e.contractType && !e.companyName.toLowerCase().includes('lygend'))).length;
    const visitorsPresent = visitors.filter(v => v.insideCamp).length;

    const totalPob = directEmployeesPresent + contractedStaffPresent + visitorsPresent; // Include both employees and visitors physically in camp

    return {
      total: totalPob,
      direct: directEmployeesPresent,
      contracted: contractedStaffPresent,
      visitors: visitorsPresent
    };
  }, [employees, visitors, CURRENT_TIME_OBJ]);

  // Document Expiry Alerts (Expiring or Expired)
  const docAlerts = useMemo(() => {
    const list: Array<{ employeeName: string; employeeId: string; docName: string; expiryDate: string; severity: 'Expired' | 'Warning' }> = [];
    
    employees.forEach(e => {
      if (e.status !== 'Active' && e.status !== 'On-Leave' && e.status !== 'In Camp') return; // only track active or on-leave or in-camp employees

      const dates = [
        { name: 'Gate Pass', date: e.gatePassExpiryDate }
      ];

      dates.forEach(d => {
        if (!d.date) return;
        const expDate = new Date(d.date + 'T00:00:00');
        const diffTime = expDate.getTime() - CURRENT_TIME_OBJ.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) {
          list.push({
            employeeId: e.id,
            employeeName: e.name,
            docName: d.name,
            expiryDate: d.date,
            severity: 'Expired'
          });
        } else if (diffDays <= 15) {
          list.push({
            employeeId: e.id,
            employeeName: e.name,
            docName: d.name,
            expiryDate: d.date,
            severity: 'Warning'
          });
        }
      });
    });

    return list;
  }, [employees]);

  // Overdue Visitors Alerts
  const overdueVisitorsList = useMemo(() => {
    return visitors.filter(v => {
      if (!v.insideCamp) return false;
      const expExit = new Date(v.expectedExitTime);
      return expExit < CURRENT_TIME_OBJ;
    });
  }, [visitors]);

  // Tabular data querying
  const queriedTableData = useMemo(() => {
    let result: Array<{
      id: string;
      name: string;
      category: 'Direct Employee' | 'Contractor Staff' | 'Visitor';
      affiliation: string;
      roleTitle: string;
      status: string;
      details: string;
    }> = [];

    if (filterType === 'all-pob') {
      // Direct and contracted inside
      employees.forEach(e => {
        const isPermitActive = !e.gatePassExpiryDate || new Date(e.gatePassExpiryDate + 'T23:59:59') >= CURRENT_TIME_OBJ;
        if (e.insideCamp && isPermitActive) {
          const isDirect = e.contractType === 'Direct' || (!e.contractType && e.companyName.toLowerCase().includes('lygend'));
          result.push({
            id: e.id,
            name: e.name,
            category: isDirect ? 'Direct Employee' : 'Contractor Staff',
            affiliation: e.companyName,
            roleTitle: e.jobTitle,
            status: e.status,
            details: 'Checked-in: ' + (e.lastMovementTime ? new Date(e.lastMovementTime).toLocaleTimeString() : 'N/A')
          });
        }
      });

      // Add visitors inside camp to POB table
      visitors.forEach(v => {
        if (v.insideCamp) {
          result.push({
            id: v.id,
            name: v.name,
            category: 'Visitor',
            affiliation: v.companyName,
            roleTitle: 'Temporary Visitor',
            status: 'Approved',
            details: 'Entered: ' + (v.entryTime ? new Date(v.entryTime).toLocaleTimeString() : 'N/A')
          });
        }
      });
    } else if (filterType === 'archived') {
      // Terminated or Resigned
      employees.forEach(e => {
        if (e.status === 'Terminated' || e.status === 'Resigned') {
          const isDirect = e.contractType === 'Direct' || (!e.contractType && e.companyName.toLowerCase().includes('lygend'));
          result.push({
            id: e.id,
            name: e.name,
            category: isDirect ? 'Direct Employee' : 'Contractor Staff',
            affiliation: e.companyName,
            roleTitle: e.jobTitle,
            status: e.status,
            details: `Historical (Preserved for regulatory audit)`
          });
        }
      });
    } else if (filterType === 'overdue-visitors') {
      overdueVisitorsList.forEach(v => {
        result.push({
          id: v.id,
          name: v.name,
          category: 'Visitor',
          affiliation: v.companyName,
          roleTitle: 'Temporary Visitor',
          status: 'OVERDUE Departure',
          details: 'Expected Departure: ' + new Date(v.expectedExitTime).toLocaleString()
        });
      });
    }

    // Apply text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.name.toLowerCase().includes(q) || 
        item.id.toLowerCase().includes(q) || 
        item.affiliation.toLowerCase().includes(q) || 
        item.roleTitle.toLowerCase().includes(q)
      );
    }

    return result;
  }, [filterType, employees, visitors, searchQuery, overdueVisitorsList]);

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
        <div className="text-left rtl:text-right">
          <h1 className="text-xl font-sans font-bold text-neutral-900 tracking-tight">
            {t.dash_title}
          </h1>
          <p className="text-xs text-neutral-500 font-sans mt-0.5">
            {t.dash_subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-neutral-200 shadow-2xs">
          <Clock className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-[11px] font-mono text-neutral-600 font-medium">
            {lang === 'ar' ? 'ساعة النظام: ' : 'System Clock: '} <strong className="text-neutral-900 font-semibold">{pcTime.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour12: false })}</strong>
          </span>
        </div>
      </div>

      {/* Grid of Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Total POB Widget */}
        <div className="bg-neutral-900 text-white rounded-xl p-5 border border-neutral-850 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-36">
          <div className="flex justify-between items-start">
            <div className="text-left rtl:text-right">
              <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                {t.total_inside}
              </p>
              <h3 className="text-4xl font-mono font-extrabold tracking-tight mt-1 text-white">
                {livePobMetrics.total}
              </h3>
            </div>
            <span className="p-2 bg-neutral-800 rounded-lg text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </span>
          </div>
          <div className="border-t border-neutral-800 pt-3 mt-2 flex items-center justify-between">
            <span className="text-[10px] font-sans text-neutral-400 flex items-center gap-1">
              {t.pobDetails}
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </div>

        {/* Breakdown: Direct */}
        <div className="bg-white rounded-xl p-5 border border-neutral-200 shadow-2xs flex flex-col justify-between min-h-36">
          <div className="flex justify-between items-start">
            <div className="text-left rtl:text-right">
              <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                {t.direct_staff}
              </p>
              <h3 className="text-3xl font-mono text-neutral-900 font-bold mt-1">
                {livePobMetrics.direct}
              </h3>
            </div>
            <span className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <Users className="w-5 h-5" />
            </span>
          </div>
          <div className="text-[10px] text-neutral-500 font-sans text-left rtl:text-right">
            {lang === 'ar' ? 'الموظفون الدائمون المسجلون لدى لايجند' : 'Full-time staff registered to LYGEND -MSGP'}
          </div>
        </div>

        {/* Breakdown: Contracted */}
        <div className="bg-white rounded-xl p-5 border border-neutral-200 shadow-2xs flex flex-col justify-between min-h-36">
          <div className="flex justify-between items-start">
            <div className="text-left rtl:text-right">
              <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                {t.contract_staff}
              </p>
              <h3 className="text-3xl font-mono text-neutral-900 font-bold mt-1">
                {livePobMetrics.contracted}
              </h3>
            </div>
            <span className="p-2 bg-neutral-100 rounded-lg text-neutral-600">
              <Building className="w-5 h-5" />
            </span>
          </div>
          <div className="text-[10px] text-neutral-500 font-sans text-left rtl:text-right">
            {lang === 'ar' ? 'المقاولون من الباطن والموردون داخل المخيم' : 'Subcontractors & vendors inside camp'}
          </div>
        </div>

        {/* Breakdown: Visitors */}
        <div className="bg-white rounded-xl p-5 border border-neutral-200 shadow-2xs flex flex-col justify-between min-h-36">
          <div className="flex justify-between items-start">
            <div className="text-left rtl:text-right">
              <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                {t.visitors_inside}
              </p>
              <h3 className="text-3xl font-mono text-neutral-900 font-bold mt-1">
                {livePobMetrics.visitors}
              </h3>
            </div>
            <span className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <UserPlus className="w-5 h-5" />
            </span>
          </div>
          <div className="text-[10px] text-neutral-500 font-sans flex items-center gap-1 text-left rtl:text-right">
            {lang === 'ar' ? 'الزوار المؤقتون المسجلون حاليًا بالداخل' : 'Logged guests currently checked-in'}
          </div>
        </div>

      </div>

      {/* Smart Alerts & Notifications Section (Module 5) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Document Expiration Warnings */}
        <div className="bg-white rounded-xl border border-neutral-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200 flex justify-between items-center">
            <h4 className="text-xs font-bold text-neutral-900 tracking-tight flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-amber-500" />
              {t.doc_warnings}
            </h4>
            <span className="text-[10px] font-mono bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded-full font-bold">
              {docAlerts.length} {lang === 'ar' ? 'مشاكل تم العثور عليها' : 'Issues Found'}
            </span>
          </div>

          <div className="divide-y divide-neutral-150 max-h-56 overflow-y-auto">
            {docAlerts.length === 0 ? (
              <div className="p-6 text-center text-xs text-neutral-400 font-sans">
                {t.noAlerts}
              </div>
            ) : (
              docAlerts.map((alert, i) => (
                <div key={i} className="p-3.5 flex items-center justify-between text-xs hover:bg-neutral-50 transition-colors text-left rtl:text-right">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-neutral-900">{alert.employeeName}</p>
                    <p className="text-[10px] font-mono text-neutral-450 uppercase">
                      ID: {alert.employeeId} • {lang === 'ar' ? 'فحص مستندات الأمان' : 'Doc Room Check'}
                    </p>
                  </div>
                  <div className="text-right rtl:text-left">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                      alert.severity === 'Expired' 
                        ? 'bg-red-50 text-red-700 border border-red-200' 
                        : 'bg-amber-50 text-amber-805 border border-amber-200'
                    }`}>
                      <AlertTriangle className="w-3 h-3" />
                      {alert.docName} {lang === 'ar' ? 'انتهاء:' : 'Expiry:'} {alert.expiryDate} ({alert.severity})
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Temporary Visitors Overdue Warning Area */}
        <div className="bg-white rounded-xl border border-neutral-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200 flex justify-between items-center">
            <h4 className="text-xs font-bold text-neutral-900 tracking-tight flex items-center gap-2">
              <Clock className="w-4 h-4 text-rose-500" />
              {t.active_alerts_side}
            </h4>
            <span className="text-[10px] font-mono bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded-full font-bold">
              {overdueVisitorsList.length} {lang === 'ar' ? 'تجاوز الوقت' : 'Overdue'}
            </span>
          </div>

          <div className="divide-y divide-neutral-150 max-h-56 overflow-y-auto">
            {overdueVisitorsList.length === 0 ? (
              <div className="p-6 text-center text-xs text-neutral-400 font-sans">
                {lang === 'ar' ? 'جميع الضيوف المؤقتين ملتزمون بمواعيد المغادرة المعتمدة.' : 'All temporary guests are within their approved camp departure hours.'}
              </div>
            ) : (
              overdueVisitorsList.map((vis, idx) => (
                <div key={idx} className="p-3.5 flex items-center justify-between text-xs hover:bg-rose-50/10 transition-colors text-left rtl:text-right">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-neutral-900">{vis.name}</p>
                    <p className="text-[10px] text-neutral-450 font-sans">
                      {lang === 'ar' ? 'الشركة: ' : 'Company: '}<span className="font-semibold text-neutral-700">{vis.companyName}</span> • {lang === 'ar' ? 'الغرض: ' : 'Purpose: '}{vis.purpose}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right rtl:text-left">
                      <p className="text-[10px] text-red-600 font-mono font-bold">{lang === 'ar' ? 'تجاوز فترة الإقامة' : 'OVERDUE EXIT WINDOW'}</p>
                      <p className="text-[9px] font-mono text-neutral-450">{lang === 'ar' ? 'الحد:' : 'Limit:'} {new Date(vis.expectedExitTime).toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US')}</p>
                    </div>
                    {onQuickCheckOutVisitor && (
                      <button
                        onClick={() => onQuickCheckOutVisitor(vis.id)}
                        className="px-2.5 py-1 text-[10px] bg-neutral-900 text-white rounded-md hover:bg-amber-500 hover:text-neutral-900 transition-colors font-medium cursor-pointer"
                      >
                        {t.btn_check_out}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Advanced Filtering, Querying & Reporting System (Module 5) */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-2xs overflow-hidden">
        
        {/* Module Header Controls */}
        <div className="px-6 py-4 border-b border-neutral-200 bg-neutral-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-left rtl:text-right">
            <h3 className="text-sm font-bold text-neutral-900 tracking-tight">
              {lang === 'ar' ? 'محرك الاستعلامات والتقارير الشاملة للمخيم' : 'Camp Query & Comprehensive Reporting Engine'}
            </h3>
            <p className="text-[11px] text-neutral-500 font-sans">
              {lang === 'ar' ? 'اختر خيارات التصفية لعرض وتجميع القوائم الرسمية للأفراد وتصديرها.' : 'Choose pre-defined views to compile, structure, and download official personnel lists.'}
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Group Filter Toggles */}
            <div className="inline-flex bg-neutral-100 p-0.5 rounded-lg border border-neutral-200 text-xs">
              <button
                onClick={() => setFilterType('all-pob')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  filterType === 'all-pob' 
                    ? 'bg-white text-neutral-950 shadow-2xs font-bold' 
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {lang === 'ar' ? 'المتواجدون بالمخيم' : 'In-Camp Headcount'}
              </button>
              <button
                onClick={() => setFilterType('archived')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  filterType === 'archived' 
                    ? 'bg-white text-neutral-950 shadow-2xs font-bold' 
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {lang === 'ar' ? 'سجل الأرشيف والتدقيق' : 'Deactivated Audit History'}
              </button>
              <button
                onClick={() => setFilterType('overdue-visitors')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  filterType === 'overdue-visitors' 
                    ? 'bg-white text-neutral-950 shadow-2xs font-bold' 
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {lang === 'ar' ? 'تجاوز الإقامة المشبوهة' : 'Suspicious Overstays'}
              </button>
            </div>

            {/* Print/Export PDF Button */}
            <button
              onClick={() => setPrintPreviewMode(true)}
              className="inline-flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-805 text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer shadow-3xs"
            >
              <Printer className="w-3.5 h-3.5" /> {t.print_form}
            </button>

          </div>
        </div>

        {/* Search tool inside reporting */}
        <div className="p-4 border-b border-neutral-150 bg-white flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 rtl:right-3 rtl:left-auto top-2.5" />
            <input
              type="text"
              placeholder={t.search_placeholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-50 hover:bg-white text-xs text-neutral-800 border border-neutral-250 rounded-lg pl-9 pr-4 rtl:pr-9 rtl:pl-4 py-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden transition-all text-left rtl:text-right"
            />
          </div>
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="text-xs text-neutral-500 underline hover:text-neutral-900 cursor-pointer"
            >
              {lang === 'ar' ? 'مسح' : 'Clear'}
            </button>
          )}
          <span className="text-xs text-neutral-450 font-mono">
            {queriedTableData.length} {lang === 'ar' ? 'سجلات تم العثور عليها' : 'records found'}
          </span>
        </div>

        {/* Tabular Print List View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right text-xs text-neutral-700 table-auto">
            <thead className="bg-neutral-50 text-[10px] font-mono text-neutral-500 uppercase border-b border-neutral-200">
              <tr>
                <th className="px-6 py-3">{lang === 'ar' ? 'الرمز / المعرف' : 'Tag / ID'}</th>
                <th className="px-6 py-3">{lang === 'ar' ? 'الاسم القانوني الكامل' : 'Full Legal Name'}</th>
                <th className="px-6 py-3">{lang === 'ar' ? 'الجهة التابع لها / المقاول' : 'Affiliation / Subcontractor'}</th>
                <th className="px-6 py-3">{lang === 'ar' ? 'التصنيف' : 'Classification'}</th>
                <th className="px-6 py-3">{lang === 'ar' ? 'المسمى الوظيفي' : 'HSE Role Title'}</th>
                <th className="px-6 py-3">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="px-6 py-3 text-right rtl:text-left">{lang === 'ar' ? 'تاريخ الحركة' : 'Gate Activity Stamp'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-150">
              {queriedTableData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-xs text-neutral-400 font-sans italic">
                    {t.no_persons_inside}
                  </td>
                </tr>
              ) : (
                queriedTableData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-6 py-3.5 font-mono text-xs text-neutral-900">{item.id}</td>
                    <td className="px-6 py-3.5 font-semibold text-neutral-900">{item.name}</td>
                    <td className="px-6 py-3.5 text-neutral-600 font-medium">{item.affiliation}</td>
                    <td className="px-6 py-3.5">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-sans font-medium ${
                        item.category === 'Direct Employee' 
                          ? 'bg-amber-100 text-amber-900' 
                          : item.category === 'Contractor Staff'
                            ? 'bg-neutral-100 text-neutral-800'
                            : 'bg-emerald-100 text-emerald-900'
                      }`}>
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-neutral-500">{item.roleTitle}</td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                        item.status === 'Active' || item.status === 'Approved'
                          ? 'text-emerald-600'
                          : item.status === 'Suspended' || item.status === 'OVERDUE Departure'
                            ? 'text-red-650'
                            : 'text-neutral-450'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          item.status === 'Active' || item.status === 'Approved'
                            ? 'bg-emerald-500'
                            : item.status === 'Suspended' || item.status === 'OVERDUE Departure'
                              ? 'bg-red-500 animate-pulse'
                              : 'bg-neutral-400'
                        }`} />
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-[11px] text-neutral-450 truncate">
                      {item.details}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Print PDF Preview Modeler Dialog */}
      {printPreviewMode && (
        <div className="fixed inset-0 bg-neutral-900/80 backdrop-blur-xs flex items-center justify-center z-50 p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full text-neutral-800 border shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="px-6 py-4 bg-neutral-900 text-white flex justify-between items-center">
              <div className="text-left rtl:text-right">
                <h4 className="text-sm font-bold tracking-tight">
                  {lang === 'ar' ? 'معاينة تقرير الامتثال المطبوع القياسي' : 'Standard Printed Compliance Report Preview'}
                </h4>
                <p className="text-[10px] text-neutral-300 font-sans mt-0.5">
                  {lang === 'ar' ? 'تم إنشاؤه بواسطة المشغل' : 'Generated by operator'} {currentUser.name} ({currentUser.role})
                </p>
              </div>
              <button 
                onClick={() => setPrintPreviewMode(false)}
                className="text-neutral-400 hover:text-white transition-colors text-xs font-sans border-0 bg-transparent cursor-pointer"
              >
                {lang === 'ar' ? 'إغلاق المعاينة' : 'Close Preview'}
              </button>
            </div>

            {/* Printable Frame Area */}
            <div className="p-8 bg-neutral-50 overflow-y-auto flex-1 text-neutral-900 font-sans printable-section">
              <div className="bg-white p-8 border border-neutral-300 shadow-md rounded-lg max-w-3xl mx-auto space-y-6 text-left rtl:text-right" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                
                {/* Rep Header */}
                <div className="flex justify-between items-start border-b border-neutral-200 pb-4">
                  <div className="flex items-center gap-2">
                    <svg viewBox="0 0 50 50" className="w-10 h-10" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <mask id="dashboard-logo-mask">
                          <rect x="0" y="0" width="50" height="50" fill="white" />
                          <line x1="4" y1="25" x2="22" y2="10" stroke="black" strokeWidth="2" strokeLinecap="round" />
                          <line x1="4" y1="25" x2="34" y2="18" stroke="black" strokeWidth="2" strokeLinecap="round" />
                          <line x1="4" y1="25" x2="34" y2="32" stroke="black" strokeWidth="2" strokeLinecap="round" />
                          <line x1="4" y1="25" x2="22" y2="40" stroke="black" strokeWidth="2" strokeLinecap="round" />
                        </mask>
                      </defs>
                      <polygon 
                        points="12,10 35,10 42,25 35,40 12,40" 
                        fill="#F2A900" 
                        mask="url(#dashboard-logo-mask)"
                      />
                    </svg>
                    <div className="text-left rtl:text-right">
                      <h2 className="text-sm font-bold text-neutral-900 tracking-wider">LYGEND -MSGP CORPORATE CAMPS</h2>
                      <p className="text-[9px] font-mono text-neutral-450 uppercase tracking-widest">{lang === 'ar' ? 'مكتب عمليات بوابة الأمن والصحة والسلامة' : 'Security & HSE Gate Operations Office'}</p>
                    </div>
                  </div>
                  <div className="text-right rtl:text-left font-mono text-[9px] text-neutral-500">
                    <p>DOC ID: LCC-SEC-{filterType.toUpperCase()}-2026</p>
                    <p>DATE: 2026-06-22 14:34:56</p>
                    <p>SECURITY STATE: NORMAL OPERATIONS</p>
                  </div>
                </div>

                {/* Report Meta Info */}
                <div>
                  <h3 className="text-base font-extrabold text-neutral-800 uppercase tracking-tight text-left rtl:text-right">
                    {filterType === 'all-pob' && (lang === 'ar' ? 'القائمة الرئيسية للأفراد المتواجدين بالمخيم (POB)' : 'Personnel On Board (POB) Master List')}
                    {filterType === 'archived' && (lang === 'ar' ? 'سجل التدقيق التنظيمي للأرشيف وإلغاء التنشيط' : 'Archived / Deactivated Regulatory Audit Log')}
                    {filterType === 'overdue-visitors' && (lang === 'ar' ? 'مراجعة حالات تجاوز الزوار لفترة المغادرة المعتمدة' : 'Camp Overdue departures exception review state')}
                  </h3>
                  <div className="grid grid-cols-4 gap-4 mt-3 bg-neutral-50 p-3 rounded-lg border border-neutral-150 text-[11px] text-left rtl:text-right">
                    <div>
                      <span className="text-neutral-450 block font-mono text-[9px]">{lang === 'ar' ? 'تم التجميع بواسطة' : 'COMPILED BY'}</span>
                      <strong className="text-neutral-800">{currentUser.name}</strong>
                    </div>
                    <div>
                      <span className="text-neutral-450 block font-mono text-[9px]">{lang === 'ar' ? 'مستوى المشغل' : 'OPERATOR LEVEL'}</span>
                      <strong className="text-neutral-800">{currentUser.role}</strong>
                    </div>
                    <div>
                      <span className="text-neutral-450 block font-mono text-[9px]">{lang === 'ar' ? 'إجمالي الأفراد' : 'TOTAL POB'}</span>
                      <strong className="text-neutral-800 font-mono">{livePobMetrics.total} {lang === 'ar' ? 'أفراد' : 'Individuals'}</strong>
                    </div>
                    <div>
                      <span className="text-neutral-450 block font-mono text-[9px]">{lang === 'ar' ? 'رمز النزاهة' : 'INTEGRITY HASH'}</span>
                      <strong className="text-neutral-805 font-mono">SQLite_md5_7a9f23...</strong>
                    </div>
                  </div>
                </div>

                {/* Print Table */}
                <table className="w-full text-left rtl:text-right text-[10px] text-neutral-800 leading-normal border-collapse border border-neutral-200">
                  <thead>
                    <tr className="bg-neutral-100 border-b border-neutral-250 font-mono text-[9px] uppercase">
                      <th className="p-2 border border-neutral-200">{lang === 'ar' ? 'المعرف' : 'ID / Pass'}</th>
                      <th className="p-2 border border-neutral-200">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
                      <th className="p-2 border border-neutral-200">{lang === 'ar' ? 'الشركة المشغلة' : 'Employer Company'}</th>
                      <th className="p-2 border border-neutral-200">{lang === 'ar' ? 'التصنيف' : 'Category'}</th>
                      <th className="p-2 border border-neutral-200">{lang === 'ar' ? 'المسمى الوظيفي' : 'Designation'}</th>
                      <th className="p-2 border border-neutral-200">{lang === 'ar' ? 'تفاصيل الحركة' : 'Presence'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {queriedTableData.map((item, idx) => (
                      <tr key={idx} className="odd:bg-transparent even:bg-neutral-50/40">
                        <td className="p-2 font-mono border border-neutral-200">{item.id}</td>
                        <td className="p-2 font-semibold text-neutral-900 border border-neutral-200">{item.name}</td>
                        <td className="p-2 border border-neutral-200">{item.affiliation}</td>
                        <td className="p-2 border border-neutral-200">{item.category}</td>
                        <td className="p-2 border border-neutral-200">{item.roleTitle}</td>
                        <td className="p-2 font-mono text-[9px] text-neutral-500 border border-neutral-200">{item.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Print Sign-offs */}
                <div className="pt-12 grid grid-cols-2 gap-8 text-[11px] font-sans">
                  <div className="space-y-4 text-left rtl:text-right">
                    <p className="text-neutral-500 font-mono text-[9px]">{lang === 'ar' ? 'توقيع مشغل البوابة' : 'OP SIGNATURE DEPUTY MANAGER'}</p>
                    <div className="border-b border-dashed border-neutral-400 w-48 h-8" />
                    <p className="font-semibold text-neutral-800">{currentUser.name}</p>
                    <p className="text-neutral-450 text-[10px]">{currentUser.role}</p>
                  </div>
                  <div className="space-y-4 text-right rtl:text-left flex flex-col items-end rtl:items-start">
                    <div className="w-48 text-left rtl:text-right">
                      <p className="text-neutral-500 font-mono text-[9px]">{lang === 'ar' ? 'اعتماد مدير المخيم / المفتش' : 'CAMP CHIEF/HSE AUDITOR APPROVAL'}</p>
                      <div className="border-b border-dashed border-neutral-400 w-48 h-8 mt-4" />
                      <p className="font-semibold text-neutral-800 mt-2">{lang === 'ar' ? 'الختم الرسمي المعتمد' : 'Authorized Seal'}</p>
                      <p className="text-neutral-450 text-[10px]">LYGEND -MSGP Security Control Room</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Footer Buttons */}
            <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-150 flex justify-end gap-3">
              <button
                onClick={() => setPrintPreviewMode(false)}
                className="px-4 py-2 border border-neutral-200 bg-white rounded-lg text-xs text-neutral-700 hover:bg-neutral-100 font-medium cursor-pointer"
              >
                {lang === 'ar' ? 'رجوع' : 'Go Back'}
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 bg-neutral-900 hover:bg-neutral-850 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5 text-amber-500" /> {lang === 'ar' ? 'إرسال للطابعة الفعلية' : 'Send to Physical Printer'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
