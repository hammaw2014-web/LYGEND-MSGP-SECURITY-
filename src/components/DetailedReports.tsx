import { useState, useMemo } from 'react';
import { Employee, Visitor, AccessLog, ReissueLog } from '../types';
import { Language, translations } from '../lib/translations';
import { 
  FileText, 
  Printer, 
  Settings2, 
  Calendar, 
  Check, 
  SlidersHorizontal,
  ChevronRight,
  Database,
  ArrowDownToLine
} from 'lucide-react';

interface DetailedReportsProps {
  employees: Employee[];
  visitors: Visitor[];
  accessLogs: AccessLog[];
  reissueLogs: ReissueLog[];
  lang?: Language;
}

type ReportType = 'employees' | 'visitors' | 'accessLogs' | 'reissueLogs' | 'pob';

interface ColumnOption {
  key: string;
  label: string;
  enabled: boolean;
}

export default function DetailedReports({
  employees,
  visitors,
  accessLogs,
  reissueLogs,
  lang = 'en'
}: DetailedReportsProps) {
  
  const [reportType, setReportType] = useState<ReportType>('employees');
  
  // Custom date-range picker (Defaulting to a wide range for simulation)
  const [fromDate, setFromDate] = useState('2026-06-15');
  const [toDate, setToDate] = useState('2026-06-25');
  
  // Search state within report
  const [reportFilterText, setReportFilterText] = useState('');

  // Column definitions for each report type
  const [employeeColumns, setEmployeeColumns] = useState<ColumnOption[]>([
    { key: 'id', label: 'Employee ID', enabled: true },
    { key: 'name', label: 'Worker Name', enabled: true },
    { key: 'jobTitle', label: 'Job Title', enabled: true },
    { key: 'companyName', label: 'Company / Employer', enabled: true },
    { key: 'department', label: 'Department Segment', enabled: true },
    { key: 'status', label: 'Employment Status', enabled: true },
    { key: 'insideCamp', label: 'Inside Camp Status', enabled: true },
    { key: 'issueCounter', label: 'Print Badge Issued Counter', enabled: false },
    { key: 'nationality', label: 'Nationality', enabled: false },
    { key: 'lastMovementTime', label: 'Last Gate Time', enabled: false }
  ]);

  const [visitorColumns, setVisitorColumns] = useState<ColumnOption[]>([
    { key: 'id', label: 'Visitor Pass ID', enabled: true },
    { key: 'name', label: 'Guest Full Name', enabled: true },
    { key: 'companyName', label: 'Affiliation / Company', enabled: true },
    { key: 'nationalId', label: 'ID / Passport Number', enabled: true },
    { key: 'purposeOfVisit', label: 'Visiting Purpose', enabled: true },
    { key: 'insideCamp', label: 'Inside Camp Status', enabled: true },
    { key: 'hostEmployeeName', label: 'Camp Host Name', enabled: false },
    { key: 'plannedExitTime', label: 'Planned Departure', enabled: false },
    { key: 'actualExitTime', label: 'Actual Gate Out Time', enabled: false }
  ]);

  const [accessLogColumns, setAccessLogColumns] = useState<ColumnOption[]>([
    { key: 'id', label: 'Log Event ID', enabled: true },
    { key: 'timestamp', label: 'Gate Timestamp', enabled: true },
    { key: 'personId', label: 'Person ID Ref', enabled: true },
    { key: 'personName', label: 'Person Name', enabled: true },
    { key: 'personType', label: 'Category', enabled: true },
    { key: 'action', label: 'Gate Action', enabled: true },
    { key: 'operatorName', label: 'Logging Operator', enabled: false }
  ]);

  const [reissueLogColumns, setReissueLogColumns] = useState<ColumnOption[]>([
    { key: 'id', label: 'Reissue Event ID', enabled: true },
    { key: 'timestamp', label: 'Reprinted Time', enabled: true },
    { key: 'employeeId', label: 'Employee ID Ref', enabled: true },
    { key: 'employeeName', label: 'Employee Name', enabled: true },
    { key: 'reason', label: 'Incident Reason', enabled: true },
    { key: 'details', label: 'Incident Details', enabled: true },
    { key: 'previousCounter', label: 'Previous Issue #', enabled: false },
    { key: 'newCounter', label: 'New Issue #', enabled: false },
    { key: 'approvedBy', label: 'Approved Signature', enabled: true }
  ]);

  const [pobColumns, setPobColumns] = useState<ColumnOption[]>([
    { key: 'category', label: 'Category / Class', enabled: true },
    { key: 'id', label: 'Person / Pass ID', enabled: true },
    { key: 'name', label: 'Full Name', enabled: true },
    { key: 'companyName', label: 'Company / Employer', enabled: true },
    { key: 'jobTitleOrPurpose', label: 'Designation / Purpose', enabled: true },
    { key: 'nationality', label: 'Nationality', enabled: true },
    { key: 'lastGateTime', label: 'Gated Check-In Time', enabled: true }
  ]);

  // Toggle utility helper for column builder
  const toggleColumn = (key: string) => {
    if (reportType === 'employees') {
      setEmployeeColumns(prev => prev.map(c => c.key === key ? { ...c, enabled: !c.enabled } : c));
    } else if (reportType === 'visitors') {
      setVisitorColumns(prev => prev.map(c => c.key === key ? { ...c, enabled: !c.enabled } : c));
    } else if (reportType === 'accessLogs') {
      setAccessLogColumns(prev => prev.map(c => c.key === key ? { ...c, enabled: !c.enabled } : c));
    } else if (reportType === 'reissueLogs') {
      setReissueLogColumns(prev => prev.map(c => c.key === key ? { ...c, enabled: !c.enabled } : c));
    } else if (reportType === 'pob') {
      setPobColumns(prev => prev.map(c => c.key === key ? { ...c, enabled: !c.enabled } : c));
    }
  };

  // Currently active columns
  const activeColumns = useMemo(() => {
    if (reportType === 'employees') return employeeColumns;
    if (reportType === 'visitors') return visitorColumns;
    if (reportType === 'accessLogs') return accessLogColumns;
    if (reportType === 'reissueLogs') return reissueLogColumns;
    return pobColumns;
  }, [reportType, employeeColumns, visitorColumns, accessLogColumns, reissueLogColumns, pobColumns]);

  // Process and Filter Data
  const reportData = useMemo(() => {
    let list: any[] = [];
    
    // Choose list
    if (reportType === 'employees') {
      list = [...employees];
    } else if (reportType === 'visitors') {
      list = [...visitors];
    } else if (reportType === 'accessLogs') {
      list = [...accessLogs];
    } else if (reportType === 'reissueLogs') {
      list = [...reissueLogs];
    } else if (reportType === 'pob') {
      // POB report combines inside employees and inside visitors
      const insideEmployees = employees.filter(e => e.insideCamp).map(e => ({
        id: e.id,
        name: e.name,
        companyName: e.companyName,
        category: e.companyName.toLowerCase().includes('lygend') ? 'Direct Employee' : 'Contractor Staff',
        jobTitleOrPurpose: e.jobTitle,
        nationality: e.nationality,
        lastGateTime: e.lastMovementTime ? new Date(e.lastMovementTime).toLocaleString() : 'N/A',
        rawGateTime: e.lastMovementTime,
        insideCamp: true
      }));

      const insideVisitors = visitors.filter(v => v.insideCamp).map(v => ({
        id: v.id,
        name: v.name,
        companyName: v.companyName,
        category: 'Visitor',
        jobTitleOrPurpose: v.purpose,
        nationality: 'N/A',
        lastGateTime: v.entryTime ? new Date(v.entryTime).toLocaleString() : 'N/A',
        rawGateTime: v.entryTime,
        insideCamp: true
      }));

      list = [...insideEmployees, ...insideVisitors];
    }

    // Filter by Custom Date Range if item has a timestamp/date
    const fromTime = new Date(`${fromDate}T00:00:00`).getTime();
    const toTime = new Date(`${toDate}T23:59:59`).getTime();

    list = list.filter(item => {
      if (reportType === 'accessLogs' && item.timestamp) {
        const t = new Date(item.timestamp).getTime();
        return t >= fromTime && t <= toTime;
      }
      if (reportType === 'reissueLogs' && item.timestamp) {
        const t = new Date(item.timestamp).getTime();
        return t >= fromTime && t <= toTime;
      }
      if (reportType === 'visitors' && item.plannedExitTime) {
        // Fallback for visitors: check their expected or exit times
        const t = new Date(item.plannedExitTime).getTime();
        return t >= fromTime && t <= toTime;
      }
      if (reportType === 'pob' && item.rawGateTime) {
        const t = new Date(item.rawGateTime).getTime();
        return t >= fromTime && t <= toTime;
      }
      return true; // Employees return always or based on search query
    });

    // Filter by text search query
    if (reportFilterText.trim()) {
      const q = reportFilterText.toLowerCase();
      list = list.filter(item => {
        const idStr = (item.id || item.employeeId || '').toLowerCase();
        const nameStr = (item.name || item.personName || item.employeeName || '').toLowerCase();
        const descStr = (item.jobTitle || item.companyName || item.reason || item.action || item.category || item.jobTitleOrPurpose || '').toLowerCase();
        return idStr.includes(q) || nameStr.includes(q) || descStr.includes(q);
      });
    }

    return list;
  }, [reportType, employees, visitors, accessLogs, reissueLogs, fromDate, toDate, reportFilterText]);

  // Generate Report / Print Handler
  const handlePrintReport = () => {
    window.print();
  };

  // CSV Simulation download
  const handleExportCSV = () => {
    const headers = activeColumns.filter(c => c.enabled).map(c => c.label).join(',');
    const rows = reportData.map(item => {
      return activeColumns
        .filter(c => c.enabled)
        .map(c => {
          let val = item[c.key];
          if (typeof val === 'boolean') {
            val = val ? 'Y' : 'N';
          }
          if (val === undefined || val === null) {
            val = '';
          }
          // Wrap in quotes
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `lygend_camp_${reportType}_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-500" />
            Comprehensive Safety & Audit Report Studio
          </h2>
          <p className="text-xs text-neutral-500 font-sans mt-0.5">
            Configure data structures, specify specific columns, set custom date scopes, and print official site rosters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 bg-neutral-800 hover:bg-neutral-850 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border border-neutral-200"
          >
            <ArrowDownToLine className="w-3.5 h-3.5 text-amber-500" /> Export CSV
          </button>
          
          <button
            onClick={handlePrintReport}
            className="inline-flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-850 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-3xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-amber-500" /> Print Compiled Report
          </button>
        </div>
      </div>

      {/* Control Panel Grid: Builder & Scope */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side: Report selector & Date Range Pickers */}
        <div className="lg:col-span-1 space-y-4">
          
          {/* Base Report Type Select Card */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-2xs p-4 space-y-3">
            <h3 className="text-xs font-bold text-neutral-900 tracking-wider font-mono uppercase">1. Select Target Directory</h3>
            
            <div className="flex flex-col gap-1">
              <button
                onClick={() => setReportType('employees')}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-sans transition-all flex items-center justify-between ${
                  reportType === 'employees' 
                    ? 'bg-neutral-900 text-white font-bold' 
                    : 'text-neutral-355 hover:bg-neutral-50'
                }`}
              >
                <span>Employee Registry</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setReportType('visitors')}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-sans transition-all flex items-center justify-between ${
                  reportType === 'visitors' 
                    ? 'bg-neutral-900 text-white font-bold' 
                    : 'text-neutral-355 hover:bg-neutral-50'
                }`}
              >
                <span>Temporary Visitors</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setReportType('accessLogs')}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-sans transition-all flex items-center justify-between ${
                  reportType === 'accessLogs' 
                    ? 'bg-neutral-900 text-white font-bold' 
                    : 'text-neutral-355 hover:bg-neutral-50'
                }`}
              >
                <span>Gate Ingress / Egress Logs</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setReportType('reissueLogs')}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-sans transition-all flex items-center justify-between ${
                  reportType === 'reissueLogs' 
                    ? 'bg-neutral-900 text-white font-bold' 
                    : 'text-neutral-355 hover:bg-neutral-50'
                }`}
              >
                <span>Card Reissue Logs</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setReportType('pob')}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-sans transition-all flex items-center justify-between ${
                  reportType === 'pob' 
                    ? 'bg-neutral-900 text-white font-bold' 
                    : 'text-neutral-355 hover:bg-neutral-50'
                }`}
              >
                <span>Personnel On Board (POB)</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Date Picker Range (From / To) */}
          <div className="bg-white rounded-xl border border-neutral-200 shadow-2xs p-4 space-y-4">
            <h3 className="text-xs font-bold text-neutral-900 tracking-wider font-mono uppercase flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-500" />
              2. Custom Date Range
            </h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-450 mb-1">From Date</label>
                <input 
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-2.5 py-1.5 text-xs text-neutral-850"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-450 mb-1">To Date</label>
                <input 
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-2.5 py-1.5 text-xs text-neutral-850"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Builder Panel: Column Select / Builder Design Tool */}
        <div className="lg:col-span-3 space-y-4 flex flex-col justify-between">
          
          <div className="bg-white rounded-xl border border-neutral-200 shadow-2xs p-4 flex-1">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-100 mb-4">
              <h3 className="text-xs font-bold text-neutral-900 tracking-wider font-mono uppercase flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-amber-500" />
                3. Design Custom Report Fields (Column Toggles)
              </h3>
              <span className="text-[10px] text-neutral-450 bg-neutral-50 border border-neutral-200 px-2 py-0.5 rounded-md">
                Blueprint Builder Mode Enabled
              </span>
            </div>

            <p className="text-[11px] text-neutral-450 leading-relaxed mb-4">
              Use the builder grid below to manually select and toggle specific database attributes to render directly in your compiled PDF / Excel sheet structure. Blue indicators suggest the field is printed.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {activeColumns.map(col => (
                <button
                  key={col.key}
                  onClick={() => toggleColumn(col.key)}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                    col.enabled 
                      ? 'bg-amber-50/20 border-amber-500 text-neutral-900 font-bold shadow-3xs' 
                      : 'bg-neutral-50 border-neutral-200 text-neutral-500 hover:bg-neutral-100/55'
                  }`}
                >
                  <span className="truncate">{col.label}</span>
                  <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                    col.enabled 
                      ? 'bg-amber-500 border-amber-500 text-neutral-900' 
                      : 'bg-white border-neutral-300'
                  }`}>
                    {col.enabled && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Compiled Report Live Area */}
      <div className="bg-white rounded-2xl border border-neutral-250 overflow-hidden shadow-sm printable-section mt-6">
        
        {/* Header Block displayed for print aesthetics */}
        <div className="p-6 bg-neutral-900 text-white border-b border-amber-500 flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {/* Logo block */}
              <svg viewBox="0 0 50 50" className="w-8 h-8 flex-shrink-0" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <mask id="reports-logo-mask">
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
                  mask="url(#reports-logo-mask)"
                />
              </svg>
              <div>
                <h3 className="font-bold text-sm tracking-wide text-white uppercase">LYGEND -MSGP Mining Operations</h3>
                <p className="text-[10px] font-mono text-amber-500 tracking-wider">OFFICIAL REGISTERED SITE AUDIT SAFETY DISCLOSURE</p>
              </div>
            </div>
          </div>
          
          <div className="text-right font-mono text-[10px] text-neutral-400 space-y-0.5">
            <p>EXPORT TYPE: <strong className="text-white uppercase">{reportType} REPORT</strong></p>
            <p>RANGE: {fromDate} TO {toDate}</p>
            <p>GENERATED: {new Date().toLocaleDateString()} AT {new Date().toLocaleTimeString()}</p>
          </div>
        </div>

        {/* Live Filter / Search Area */}
        <div className="px-6 py-4 bg-neutral-50/50 border-b border-neutral-200 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-neutral-905 uppercase">
              Filter Compiled Roster Records:
            </span>
          </div>

          <div className="w-full sm:w-72">
            <input 
              type="text"
              placeholder="Search by ID, name, or attribute..."
              value={reportFilterText}
              onChange={(e) => setReportFilterText(e.target.value)}
              className="w-full bg-white border border-neutral-250 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Report Preview Table */}
        <div className="overflow-x-auto text-xs">
          {reportData.length === 0 ? (
            <div className="p-16 text-center text-neutral-450 italic">
              No matching records conform to the set dates and filters. Ensure date-range parameters or search strings are correctly keyed.
            </div>
          ) : (
            <table className="w-full text-left font-sans text-neutral-800 table-auto">
              <thead className="bg-neutral-100 border-b border-neutral-200 text-neutral-650 font-mono text-[9px] uppercase">
                <tr>
                  {activeColumns.filter(c => c.enabled).map(col => (
                    <th key={col.key} className="px-6 py-3 font-bold">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-150">
                {reportData.map((item, index) => (
                  <tr key={item.id || index} className="hover:bg-neutral-50/30 transition-colors">
                    {activeColumns.filter(c => c.enabled).map(col => {
                      let cellVal = item[col.key];

                      // Style specific states beautifully
                      if (col.key === 'insideCamp') {
                        cellVal = (
                          <span className={`inline-flex items-center gap-1 font-semibold ${item.insideCamp ? 'text-emerald-500' : 'text-neutral-450'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${item.insideCamp ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-400'}`} />
                            {item.insideCamp ? 'INSIDE CAMP' : 'OUTSIDE'}
                          </span>
                        );
                      } else if (col.key === 'status') {
                        cellVal = (
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            item.status === 'Active' ? 'bg-emerald-950/20 text-emerald-600 border border-emerald-300' :
                            item.status === 'Suspended' ? 'bg-rose-950/20 text-rose-600 border border-rose-300' :
                            'bg-neutral-100/50 text-neutral-600 border border-neutral-200'
                          }`}>
                            {item.status}
                          </span>
                        );
                      } else if (col.key === 'category') {
                        cellVal = (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            item.category === 'Direct Employee' ? 'bg-amber-50 text-amber-700 border-amber-250' :
                            item.category === 'Contractor Staff' ? 'bg-neutral-50 text-neutral-750 border-neutral-250' :
                            'bg-indigo-50 text-indigo-700 border-indigo-250'
                          }`}>
                            {item.category}
                          </span>
                        );
                      } else if (col.key === 'lastGateTime') {
                        cellVal = (
                          <span className="font-mono text-[11px] text-neutral-500">
                            {cellVal}
                          </span>
                        );
                      } else if (col.key === 'id' && reportType === 'pob') {
                        cellVal = (
                          <span className="font-mono font-bold text-[11px] tracking-wide text-neutral-900 bg-neutral-100 border border-neutral-200 px-1.5 py-0.5 rounded">
                            {cellVal}
                          </span>
                        );
                      } else if (typeof cellVal === 'boolean') {
                        cellVal = cellVal ? 'Yes' : 'No';
                      }

                      return (
                        <td key={col.key} className="px-6 py-3 font-sans truncate max-w-xs text-neutral-700">
                          {cellVal}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Area with security stamps */}
        <div className="p-6 bg-neutral-50 border-t border-neutral-200 flex flex-col sm:flex-row justify-between items-center text-[10px] text-neutral-450 font-mono leading-relaxed gap-4">
          <span>COMPILED FOR LYGEND -MSGP OPERATION MANAGEMENT CO. • CONFIDENTIAL AUDIT DOCUMENT</span>
          <span className="font-bold text-neutral-800">TOTAL PREVIEW RECORDS: {reportData.length}</span>
        </div>

      </div>

    </div>
  );
}
