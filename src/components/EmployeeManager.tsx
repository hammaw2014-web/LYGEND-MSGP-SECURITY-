import React, { useState, FormEvent, ChangeEvent, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { Employee, EmployeeStatus, ContractType, SystemUser } from '../types';
import { Language, translations } from '../lib/translations';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  Search, 
  X, 
  Upload, 
  UserPlus, 
  AlertCircle, 
  ShieldAlert,
  Save,
  Check,
  RefreshCw,
  Camera,
  UserCheck,
  FileSpreadsheet,
  Download,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Cropper from './Cropper';
import { placeholderAvatars } from '../mockData';

// Map database fields to standard columns for flexible matching
const HEADER_MAPPED_FIELDS = {
  id: ['id', 'employeeid', 'employee id', 'badgeid', 'badge id', 'tagid', 'tag id', 'uid', 'personalid'],
  firstName: ['firstname', 'first name', 'fname', 'givenname', 'given name'],
  surname: ['surname', 'lastname', 'last name', 'lname', 'familyname', 'family name'],
  jobTitle: ['jobtitle', 'job title', 'role', 'position', 'designation'],
  companyName: ['companyname', 'company name', 'company', 'employer', 'organization'],
  department: ['department', 'dept', 'sector', 'division'],
  nationality: ['nationality', 'nation', 'citizenship'],
  status: ['status', 'employeestatus', 'employee status', 'state'],
  contractType: ['contracttype', 'contract type', 'category', 'employmenttype', 'employment type', 'affiliation', 'contractor', 'status_type'],
  gatePassExpiryDate: ['gatepassexpirydate', 'gate pass expiry', 'gate pass expiry date', 'expirydate', 'expiry date', 'expire date']
};

function parseImportedEmployees(rawRows: any[]): { parsed: Employee[] } {
  const parsedEmployees: Employee[] = [];
  const normalize = (val: any) => String(val || '').toLowerCase().replace(/[\s_-]/g, '');

  rawRows.forEach((row, index) => {
    const obj: Partial<Employee> = {};
    
    // Scan spreadsheet row properties and match to alias maps
    Object.entries(HEADER_MAPPED_FIELDS).forEach(([field, aliases]) => {
      const matchingKey = Object.keys(row).find(k => aliases.includes(normalize(k)));
      if (matchingKey !== undefined) {
        (obj as any)[field] = row[matchingKey];
      }
    });

    // Flexible name fallback: split if they have full name
    let fName = String(obj.firstName || '').trim();
    let sName = String(obj.surname || '').trim();
    
    const nameKey = Object.keys(row).find(k => ['name', 'fullname', 'fullname', 'full name'].includes(normalize(k)));
    const rawFullName = nameKey ? String(row[nameKey] || '').trim() : '';

    if (!fName && !sName && rawFullName) {
      const parts = rawFullName.split(/\s+/);
      fName = parts[0] || '';
      sName = parts.slice(1).join(' ') || 'Employee';
    }

    const fullName = fName && sName ? `${fName} ${sName}` : (rawFullName || fName || sName || `Personnel ${index + 1}`);
    if (!fName) fName = fullName.split(' ')[0] || 'Worker';
    if (!sName) sName = fullName.split(' ').slice(1).join(' ') || 'Crew';

    // Unique ID auto-generation
    let employeeId = String(obj.id || '').trim();
    if (!employeeId) {
      const rndCode = Math.floor(1000 + Math.random() * 9000);
      employeeId = `LYG-IMP${rndCode}`;
    }

    const rawContract = String(obj.contractType || '').trim().toLowerCase();
    const parsedContractType: ContractType = (rawContract.includes('contract') || rawContract.includes('con') || rawContract.includes('sub'))
      ? 'Contracted'
      : 'Direct';

    // Compose fully compatible Employee schema
    const finalEmployee: Employee = {
      id: employeeId,
      firstName: fName,
      surname: sName,
      name: fullName,
      jobTitle: String(obj.jobTitle || 'Crew Specialist').trim(),
      companyName: String(obj.companyName || 'LYGEND -MSGP Mining Inc.').trim(),
      department: String(obj.department || 'Operations').trim(),
      nationality: String(obj.nationality || '').trim() || 'Sudanese',
      status: (obj.status && ['Active', 'Terminated', 'Resigned', 'Suspended', 'On-Leave', 'In Camp', 'ST6', 'Atbra', 'Khartoum', 'PortSudan', 'Else'].includes(String(obj.status).trim()) 
        ? String(obj.status).trim() as EmployeeStatus 
        : (Boolean(obj.insideCamp || false) ? 'In Camp' as EmployeeStatus : 'Active')),
      contractType: parsedContractType,
      photoUrl: String(obj.photoUrl || placeholderAvatars[index % placeholderAvatars.length]),
      issueCounter: Number(obj.issueCounter) || 1,
      gatePassExpiryDate: String(obj.gatePassExpiryDate || '2027-12-31').trim(),
      insideCamp: Boolean(obj.insideCamp || false) || String(obj.status).trim() === 'In Camp',
      lastMovementTime: obj.lastMovementTime ? String(obj.lastMovementTime) : undefined
    };

    parsedEmployees.push(finalEmployee);
  });

  return { parsed: parsedEmployees };
}

interface EmployeeManagerProps {
  employees: Employee[];
  onCreateEmployee: (employee: Employee) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onBulkImportEmployees?: (employees: Employee[]) => void;
  onClearAllEmployees?: () => void;
  onHardDeleteEmployee?: (employeeId: string) => void; // Optional if requested, but soft delete is mandatory!
  currentUser: SystemUser;
  lang?: Language;
}

export default function EmployeeManager({ 
  employees, 
  onCreateEmployee, 
  onUpdateEmployee,
  onBulkImportEmployees,
  onClearAllEmployees,
  onHardDeleteEmployee,
  currentUser,
  lang = 'en'
}: EmployeeManagerProps) {
  const t = translations[lang];
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EmployeeStatus>('Active');
  const [contractFilter, setContractFilter] = useState<'All' | 'Lygend' | 'Subcontractor'>('All');
  
  // Create / Edit modal states
  const [isOpen, setIsOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  
  // Image Upload / Crop states
  const [cropperSrc, setCropperSrc] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  // Excel / CSV Import states
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importedRows, setImportedRows] = useState<Employee[]>([]);
  const [importFileName, setImportFileName] = useState<string>('');
  const [isImportDragging, setIsImportDragging] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        "Employee ID": "LYG-0105",
        "First Name": "Johnathan",
        "Surname": "Doe",
        "Job Title": "Heavy Equipment Operator",
        "Company Name": "Lygend Mining Inc.",
        "Department": "Logistics & Transport",
        "Nationality": "Indonesian",
        "Status": "Active",
        "Gate Pass Expiry Date": "2027-12-31"
      },
      {
        "Employee ID": "LYG-0106",
        "First Name": "Sri",
        "Surname": "Mulyani",
        "Job Title": "HSE Officer",
        "Company Name": "Lygend Mining Inc.",
        "Department": "HSE Operations",
        "Nationality": "Indonesian",
        "Status": "On-Leave",
        "Gate Pass Expiry Date": "2028-06-20"
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Employees Template");
    XLSX.writeFile(workbook, "lygend_personnel_import_template.xlsx");
  };

  const processImportFile = (file: File) => {
    setImportError(null);
    setImportFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonRows = XLSX.utils.sheet_to_json(worksheet);
        
        if (!jsonRows || jsonRows.length === 0) {
          setImportError('The spreadsheet contains no valid rows.');
          setImportedRows([]);
          return;
        }

        const { parsed } = parseImportedEmployees(jsonRows);
        setImportedRows(parsed);
      } catch (err: any) {
        console.error(err);
        setImportError(err.message || 'Error parsing spreadsheet data. Ensure the file is a valid Excel or CSV sheet.');
        setImportedRows([]);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleExcelImportFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImportFile(file);
    }
  };

  const handleImportDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsImportDragging(true);
  };

  const handleImportDragLeave = () => {
    setIsImportDragging(false);
  };

  const handleImportDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsImportDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImportFile(file);
    }
  };

  const handleExecuteImport = () => {
    if (importedRows.length > 0 && onBulkImportEmployees) {
      onBulkImportEmployees(importedRows);
      setIsImportModalOpen(false);
      setImportedRows([]);
      setImportFileName('');
      setImportError(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCropperSrc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Form Fields State
  const [formId, setFormId] = useState('');
  const [formFirstName, setFormFirstName] = useState('');
  const [formSurname, setFormSurname] = useState('');
  const [formName, setFormName] = useState('');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [formCompanyName, setFormCompanyName] = useState('LYGEND -MSGP Mining Inc.');
  const [formDepartment, setFormDepartment] = useState('');
  const [formNationality, setFormNationality] = useState('');
  const [formStatus, setFormStatus] = useState<EmployeeStatus>('Active');
  const [formContractType, setFormContractType] = useState<ContractType>('Direct');
  const [formGatePassExpiry, setFormGatePassExpiry] = useState('2027-12-31');

  // Open modal for Creating a new employee
  const handleOpenCreate = () => {
    setEditingEmployee(null);
    // Auto generate a tentative new ID
    const nextNum = employees.length + 101;
    setFormId(`LYG-0${nextNum}`);
    setFormFirstName('');
    setFormSurname('');
    setFormName('');
    setFormJobTitle('');
    setFormCompanyName('LYGEND -MSGP Mining Inc.');
    setFormDepartment('');
    setFormNationality('');
    setFormStatus('Active');
    setFormContractType('Direct');
    setFormGatePassExpiry('2027-06-22');
    setUploadedBase64(placeholderAvatars[Math.floor(Math.random() * placeholderAvatars.length)]);
    setIsOpen(true);
  };

  // Open modal for Editing an existing employee
  const handleOpenEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormId(emp.id);
    setFormFirstName(emp.firstName || '');
    setFormSurname(emp.surname || '');
    setFormName(emp.name);
    setFormJobTitle(emp.jobTitle);
    setFormCompanyName(emp.companyName);
    setFormDepartment(emp.department);
    setFormNationality(emp.nationality);
    setFormStatus(emp.status);
    setFormContractType(emp.contractType || 'Direct');
    setFormGatePassExpiry(emp.gatePassExpiryDate);
    setUploadedBase64(emp.photoUrl);
    setIsOpen(true);
  };

  // Triggered when file input uploads an image
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCropperSrc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Callback from our high-fidelity Crop component
  const handleCropComplete = (croppedBase64: string) => {
    setUploadedBase64(croppedBase64);
    setCropperSrc(null); // Close crop workspace
  };

  // Handle saving the employee form
  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!formId.trim() || !formFirstName.trim() || !formSurname.trim()) {
      alert('Please fill out Employee ID, First Name, and Surname fields.');
      return;
    }

    const fullName = `${formFirstName.trim()} ${formSurname.trim()}`;

    const employeePayload: Employee = {
      id: formId,
      firstName: formFirstName.trim(),
      surname: formSurname.trim(),
      name: fullName,
      jobTitle: formJobTitle,
      companyName: formCompanyName,
      department: formDepartment,
      nationality: formNationality.trim() === '' ? 'Sudanese' : formNationality.trim(),
      status: formStatus,
      contractType: formContractType,
      photoUrl: uploadedBase64,
      issueCounter: editingEmployee ? editingEmployee.issueCounter : 1,
      gatePassExpiryDate: formGatePassExpiry,
      insideCamp: formStatus === 'In Camp',
      lastMovementTime: editingEmployee ? editingEmployee.lastMovementTime : undefined
    };

    if (editingEmployee) {
      onUpdateEmployee(employeePayload);
    } else {
      // Check for duplicate ID
      if (employees.some(e => e.id === formId)) {
        alert('An employee with this ID tag already exists in the database. Please assign a unique code.');
        return;
      }
      onCreateEmployee(employeePayload);
    }

    setIsOpen(false);
  };

  // Soft Deletion: Toggling status to Terminated or Resigned instead of hard deleting (Module 1 requirement!)
  const handleSoftDelete = (emp: Employee, newStatus: 'Terminated' | 'Resigned') => {
    const updated: Employee = {
      ...emp,
      status: newStatus,
      insideCamp: false // Remove from camp board automatically
    };
    onUpdateEmployee(updated);
  };

  // Filter employees list
  // Filter employees list
  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchesSearch = 
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.companyName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'All' ? true : e.status === statusFilter;
      const matchesContract = contractFilter === 'All' ? true : 
        contractFilter === 'Lygend' ? e.companyName.toLowerCase().includes('lygend') :
        !e.companyName.toLowerCase().includes('lygend');

      return matchesSearch && matchesStatus && matchesContract;
    });
  }, [employees, searchQuery, statusFilter, contractFilter]);

  // Crisp Pagination Calculations
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage) || 1;
  const paginatedEmployees = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredEmployees.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredEmployees, currentPage]);

  const pageNumbers = useMemo(() => {
    const maxButtons = 10;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = startPage + maxButtons - 1;
    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = Math.max(1, endPage - maxButtons + 1);
    }
    return Array.from({ length: (endPage - startPage) + 1 }, (_, i) => startPage + i);
  }, [totalPages, currentPage]);

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight">Personnel Roster</h2>
          <p className="text-xs text-neutral-500 font-sans">
            Add new personnel profiles, crop identity pictures, and manage historical status logs.
          </p>
        </div>
        
        {currentUser.role !== 'Security Operator' && (
          <div className="flex items-center gap-2 flex-wrap">
            {employees.length > 0 && onClearAllEmployees && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Are you sure you want to completely empty the employee table? This will clear all current personnel profiles on this device, so you can fill it fresh from your Excel sheet. This action is irreversible.")) {
                    onClearAllEmployees();
                    setCurrentPage(1);
                  }
                }}
                className="inline-flex items-center gap-2 bg-red-50 hover:bg-red-100/80 text-red-700 border border-red-200 px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4 text-red-500" /> Empty Roster Table
              </button>
            )}
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="inline-flex items-center gap-2 bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-250 px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
            >
              <Upload className="w-4 h-4 text-amber-500" /> Excel/CSV Import
            </button>
            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 bg-neutral-900 hover:bg-neutral-850 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-500" /> New Employee Profile
            </button>
          </div>
        )}
      </div>

      {/* Preservation Policy Information Banner (Module 1 Requirement!) */}
      <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
        <div className="text-xs text-neutral-750 space-y-1">
          <p className="font-bold text-neutral-900">Historical & Regulatory Preservation Policy</p>
          <p className="leading-relaxed">
            In compliance with industrial camp safety standards, the registry acts on a <strong>Soft-Deactivation</strong> protocol.
            Instead of hard-deleting records (which corrupts historic ingress/egress records), update status fields to 
            <strong className="text-neutral-900"> 'Terminated' </strong> or <strong className="text-neutral-900"> 'Resigned'</strong>. This guarantees comprehensive archive reporting for compliance audits.
          </p>
        </div>
      </div>

      {/* Filter and Search Shelf */}
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            <input 
              type="text"
              placeholder="Search by Employee ID, Name, Department, Employer..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full bg-neutral-50 hover:bg-white text-xs text-neutral-800 border border-neutral-250 rounded-xl pl-9 pr-4 py-2.5 focus:ring-1 focus:ring-amber-500 focus:outline-hidden transition-all"
            />
          </div>

          {/* Status Select Filter */}
          <div className="w-full md:w-44">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as any); setCurrentPage(1); }}
              className="w-full bg-neutral-50 hover:bg-white border border-neutral-250 rounded-xl px-3 py-2.5 text-xs text-neutral-700 focus:outline-hidden focus:ring-1 focus:ring-amber-500 font-sans cursor-pointer transition-colors"
            >
              <option value="All">All statuses (Incl. Archived)</option>
              <option value="Active">Active Crew Only</option>
              <option value="On-Leave">On-Leave Only</option>
              <option value="Suspended">Suspended Only</option>
              <option value="Terminated">Deactivated / Terminated</option>
              <option value="Resigned">Deactivated / Resigned</option>
              <option value="In Camp">In Camp Only</option>
              <option value="ST6">ST6 Only</option>
              <option value="Atbra">Atbra Only</option>
              <option value="Khartoum">Khartoum Only</option>
              <option value="PortSudan">PortSudan Only</option>
              <option value="Else">Else Only</option>
            </select>
          </div>

          {/* Contract Select Filter */}
          <div className="w-full md:w-44">
            <select
              value={contractFilter}
              onChange={(e) => { setContractFilter(e.target.value as any); setCurrentPage(1); }}
              className="w-full bg-neutral-50 hover:bg-white border border-neutral-250 rounded-xl px-3 py-2.5 text-xs text-neutral-700 focus:outline-hidden focus:ring-1 focus:ring-amber-500 font-sans cursor-pointer transition-colors"
            >
              <option value="All">All Classifications</option>
              <option value="Lygend">Direct LYGEND -MSGP Staff</option>
              <option value="Subcontractor">Subcontracted Staff</option>
            </select>
          </div>

        </div>
      </div>

      {/* Grid of Employee Profiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedEmployees.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl border border-neutral-200 p-12 text-center text-neutral-400 text-xs italic">
            No active or archived personnel matches the current query parameters.
          </div>
        ) : (
          paginatedEmployees.map((emp) => {
            const isDeactivated = emp.status === 'Terminated' || emp.status === 'Resigned';
            return (
              <div 
                key={emp.id} 
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden relative group ${
                  isDeactivated 
                    ? 'border-neutral-200 opacity-60 hover:opacity-100 bg-neutral-50/40' 
                    : emp.status === 'Suspended'
                      ? 'border-red-200 bg-red-50/5'
                      : 'border-neutral-200 hover:shadow-md hover:border-neutral-300'
                }`}
              >
                {/* Deactivated stamp */}
                {isDeactivated && (
                  <div className="absolute top-3 right-3 bg-neutral-800 text-white font-mono uppercase text-[9px] font-bold px-2 py-0.5 rounded-full z-10">
                    Archived Status
                  </div>
                )}

                {/* Main Card Data */}
                <div className="p-5 flex items-start gap-4">
                  {/* Photo avatar */}
                  <div className="relative w-20 h-24 rounded-xl overflow-hidden border border-neutral-300 bg-neutral-105 shadow-inner flex-shrink-0 flex items-center justify-center">
                    {emp.photoUrl ? (
                      <img 
                        src={emp.photoUrl} 
                        alt={emp.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="text-neutral-400 font-mono text-[9px]">NO PHOTO</span>
                    )}
                  </div>

                  {/* Profile info details */}
                  <div className="space-y-1 my-auto min-w-0 flex-1">
                    <span className="font-mono text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded uppercase tracking-wider inline-block">
                      ID: {emp.id}
                    </span>
                    <div className="mt-1">
                      <span className="text-[9px] text-neutral-400 block uppercase font-mono tracking-wide leading-none font-bold">First Name</span>
                      <p className="text-sm font-black text-neutral-900 truncate leading-snug">{emp.firstName || emp.name.split(' ')[0]}</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-neutral-400 block uppercase font-mono tracking-wide leading-none font-bold mt-1">Surname</span>
                      <p className="text-sm font-black text-neutral-950 truncate leading-snug">{emp.surname || emp.name.split(' ').slice(1).join(' ') || '—'}</p>
                    </div>
                  </div>
                </div>

                {/* Grid details listing of required fields */}
                <div className="px-5 py-3.5 border-t border-b border-neutral-150/70 bg-neutral-50/55 text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-450 font-sans">Department</span>
                    <span className="font-bold text-neutral-800 text-right truncate max-w-[150px]">{emp.department || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-450 font-sans">Job Title</span>
                    <span className="font-bold text-neutral-800 text-right truncate max-w-[150px]">{emp.jobTitle || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-450 font-sans">Company</span>
                    <span className="font-bold text-neutral-800 text-right truncate max-w-[150px]">{emp.companyName || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-dashed border-neutral-200 pt-2 font-mono text-[11px]">
                    <span className="text-neutral-450">Nationality</span>
                    <strong className="text-neutral-800 font-bold">{emp.nationality || '—'}</strong>
                  </div>
                </div>

                {/* Horizontal row for quick stats / presence */}
                <div className="px-5 py-2.5 bg-neutral-100/50 border-b border-neutral-200 flex items-center justify-between text-[11px] font-mono">
                  <div className="flex items-center gap-1.5 font-sans">
                    <span className={`w-2 h-2 rounded-full ${emp.insideCamp ? 'bg-emerald-500' : 'bg-neutral-300'}`} />
                    <span className="text-neutral-500">
                      {emp.insideCamp ? 'Present Inside' : 'Checked-Out'}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold tracking-wider uppercase font-sans ${
                    emp.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                    emp.status === 'On-Leave' ? 'bg-amber-100 text-amber-800' :
                    emp.status === 'Suspended' ? 'bg-red-100 text-red-800' :
                    emp.status === 'In Camp' ? 'bg-blue-100 text-blue-800' :
                    emp.status === 'ST6' ? 'bg-purple-100 text-purple-800' :
                    emp.status === 'Atbra' ? 'bg-cyan-100 text-cyan-800' :
                    emp.status === 'Khartoum' ? 'bg-indigo-100 text-indigo-800' :
                    emp.status === 'PortSudan' ? 'bg-teal-100 text-teal-800' :
                    emp.status === 'Else' ? 'bg-zinc-150 text-zinc-800' :
                    'bg-neutral-200 text-neutral-700'
                  }`}>
                    {emp.status}
                  </span>
                </div>

                {/* Sub details on Document Expirations and Card Prints */}
                <div className="p-4 space-y-2 text-[10px] font-sans text-neutral-500">
                  <div className="grid grid-cols-1 gap-x-2 gap-y-1">
                    <p>Gate Pass Expiry: <strong className="text-neutral-700 font-mono">{emp.gatePassExpiryDate}</strong></p>
                  </div>
                  
                  <div className="border-t border-neutral-150 pt-2 flex items-center justify-between">
                    <span className="font-mono text-[9px] text-neutral-450">Print Counter: <strong className="text-neutral-700 font-mono">{emp.issueCounter}</strong></span>
                    <span className="text-[10px] text-neutral-450 italic truncate max-w-28 text-right">{emp.department}</span>
                  </div>
                </div>

                {/* Hover and status actionable footer row */}
                {currentUser.role !== 'Security Operator' && (
                  <div className="bg-neutral-50 px-4 py-2.5 border-t border-neutral-150 flex items-center justify-between gap-1">
                    <button
                      onClick={() => handleOpenEdit(emp)}
                      className="text-xs text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200 px-3 py-1.5 rounded-md transition-all font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3 text-amber-500" /> Full Edit
                    </button>

                    <div className="flex gap-1.5">
                      {!isDeactivated ? (
                        <div className="relative group/delete">
                          <button
                            className="text-xs text-red-600 hover:text-red-850 hover:bg-red-50 px-2 py-1.5 rounded-md transition-all font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Soft-Delete
                          </button>
                          
                          {/* Hover soft-deactivate dropdown choices */}
                          <div className="absolute right-0 bottom-full mb-1 bg-white border border-neutral-250 rounded-lg shadow-lg py-1 w-32 hidden group-hover/delete:block z-20">
                            <button
                              onClick={() => handleSoftDelete(emp, 'Terminated')}
                              className="w-full text-left px-3 py-1.5 hover:bg-neutral-150 text-[10px] text-neutral-700 font-sans cursor-pointer"
                            >
                              Mark Terminated
                            </button>
                            <button
                              onClick={() => handleSoftDelete(emp, 'Resigned')}
                              className="w-full text-left px-3 py-1.5 hover:bg-neutral-150 text-[10px] text-neutral-700 font-sans cursor-pointer"
                            >
                              Mark Resigned
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            const updated = { ...emp, status: 'Active' as EmployeeStatus };
                            onUpdateEmployee(updated);
                          }}
                          className="text-xs text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-md transition-all font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" /> Reactivate Profile
                        </button>
                      )}
                    </div>
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border border-neutral-200 bg-white px-4 py-3 rounded-xl shadow-2xs">
          <div className="flex flex-1 justify-between sm:hidden">
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-amber-500" />
              Back
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="relative ml-2 inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4 text-amber-500" />
            </button>
          </div>
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between col-span-full">
            <div>
              <p className="text-xs text-neutral-700 font-sans">
                Showing <strong className="font-mono text-amber-600">{(currentPage - 1) * itemsPerPage + 1}</strong> to{' '}
                <strong className="font-mono text-amber-600">
                  {Math.min(currentPage * itemsPerPage, filteredEmployees.length)}
                </strong>{' '}
                of <strong className="font-mono text-amber-600">{filteredEmployees.length}</strong> profiles (Page <strong className="font-mono text-amber-600">{currentPage}</strong> of <strong className="font-mono text-neutral-700">{totalPages}</strong>)
              </p>
            </div>
            <div>
              <nav className="isolate inline-flex -space-x-px rounded-md shadow-2xs gap-1" aria-label="Pagination">
                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-500 hover:bg-neutral-50 disabled:opacity-35 cursor-pointer font-bold gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-amber-500" /> Back
                </button>
                {pageNumbers.map(pageNum => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`relative inline-flex items-center justify-center min-w-8 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                      currentPage === pageNum
                        ? 'z-10 bg-neutral-900 border-neutral-900 text-white shadow-3xs'
                        : 'text-neutral-900 bg-white border-neutral-250 hover:bg-neutral-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-500 hover:bg-neutral-50 disabled:opacity-35 cursor-pointer font-bold gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Main Form Dialog Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center z-40 p-4 overflow-y-auto">
          <form 
            onSubmit={handleSave} 
            className="bg-white rounded-2xl shadow-2xl border max-w-2xl w-full my-auto flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in-50 zoom-in-95"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <h3 className="text-sm font-bold text-neutral-900 tracking-tight flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-amber-500" />
                {editingEmployee ? `Edit Profile: ${editingEmployee.name}` : 'Register New Camp Personnel'}
              </h3>
              <button 
                type="button" 
                onClick={() => setIsOpen(false)}
                className="text-neutral-400 hover:text-neutral-600 transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Fields */}
            <div className="p-6 overflow-y-auto flex-1 space-y-5 text-xs text-neutral-800">
                 {/* Photo Upload and Cropper Integration (Module 1 requirement!) */}
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`p-5 rounded-2xl border-2 border-dashed flex flex-col sm:flex-row items-center gap-5 transition-all duration-200 ${
                  isDragging 
                    ? 'border-amber-500 bg-amber-50/50 scale-[1.01]' 
                    : 'border-neutral-250 bg-neutral-50/80 hover:bg-neutral-50'
                }`}
              >
                
                {/* Photo frame */}
                <div className="relative w-24 h-28 rounded-2xl overflow-hidden border-2 border-neutral-200 bg-neutral-100 shadow-inner flex items-center justify-center group flex-shrink-0">
                  {uploadedBase64 ? (
                    <img 
                      src={uploadedBase64} 
                      alt="Upload Workspace Preview" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="text-center p-2 text-neutral-400">
                      <Camera className="w-8 h-8 mx-auto mb-1 text-neutral-350" />
                      <span className="text-[9px] font-mono">NO IMAGE</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                </div>

                {/* Upload action file choices */}
                <div className="space-y-2.5 flex-1 text-center sm:text-left">
                  <div>
                    <h5 className="font-bold text-neutral-900 text-xs">Employee Badge Profile Photo</h5>
                    <p className="text-[10px] text-neutral-500 max-w-sm leading-normal mt-0.5">
                      Drag and drop high-resolution JPG/PNG picture here, or browse. Ideal size is standard passport ratio. Fully supports interactive cropping.
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 text-white rounded-lg text-[10px] font-semibold hover:bg-neutral-800 cursor-pointer transition-colors shadow-xs">
                      <Upload className="w-3 h-3 text-amber-500" /> Choose File...
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="hidden" 
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        // Reset to random avatar
                        setUploadedBase64(placeholderAvatars[Math.floor(Math.random() * placeholderAvatars.length)]);
                      }}
                      className="px-2.5 py-1.5 border border-neutral-300 rounded-lg text-[10px] text-neutral-600 hover:bg-neutral-100 font-medium cursor-pointer bg-white transition-colors"
                    >
                      Reset Picture
                    </button>
                  </div>
                </div>
              </div>

              {/* General details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Employee ID *
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={formId}
                    onChange={(e) => setFormId(e.target.value)}
                    disabled={!!editingEmployee} // Locked from changing ID on edit
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden disabled:bg-neutral-100 disabled:text-neutral-500 font-mono"
                    placeholder="e.g. LYG-0250"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    First Name *
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={formFirstName}
                    onChange={(e) => setFormFirstName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                    placeholder="e.g. Lin"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Surname *
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={formSurname}
                    onChange={(e) => setFormSurname(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                    placeholder="e.g. Wei"
                  />
                </div>
              </div>

              {/* Employment categorization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Employer Entity Name
                  </label>
                  <input 
                    type="text" 
                    value={formCompanyName}
                    onChange={(e) => setFormCompanyName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                    placeholder="e.g. Lygend Mining Inc."
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    HSE Duty Role / Job Title
                  </label>
                  <input 
                    type="text" 
                    value={formJobTitle}
                    onChange={(e) => setFormJobTitle(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                    placeholder="e.g. HSE Manager"
                  />
                </div>
              </div>

              {/* Secondary meta fields */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Department
                  </label>
                  <input 
                    type="text" 
                    value={formDepartment}
                    onChange={(e) => setFormDepartment(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                    placeholder="e.g. Camp Safety"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Nationality
                  </label>
                  <input 
                    type="text" 
                    value={formNationality}
                    onChange={(e) => setFormNationality(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                    placeholder="Sudanese (Default)"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Category (Direct / Contracted)
                  </label>
                  <select
                    value={formContractType}
                    onChange={(e) => setFormContractType(e.target.value as ContractType)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden font-medium"
                  >
                    <option value="Direct">Direct (Company)</option>
                    <option value="Contracted">Contracted (Contractor)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-neutral-500 uppercase tracking-wider mb-1">
                    Preservation Status Duty
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as EmployeeStatus)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                  >
                    <option value="Active">Active</option>
                    <option value="In Camp">In Camp</option>
                    <option value="ST6">ST6</option>
                    <option value="Atbra">Atbra</option>
                    <option value="Khartoum">Khartoum</option>
                    <option value="PortSudan">PortSudan</option>
                    <option value="Else">Else</option>
                    <option value="On-Leave">On-Leave</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Terminated">Terminated (Soft Deletion)</option>
                    <option value="Resigned">Resigned (Soft Deletion)</option>
                  </select>
                </div>
              </div>

              {/* Critical documents expiry fields */}
              <div className="border-t border-neutral-100 pt-4">
                <h4 className="font-mono text-[10px] font-bold text-neutral-550 uppercase tracking-wider mb-3">
                  Critical Compliance Documents Expirations
                </h4>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-1">
                      Main Gate Pass Expiry
                    </label>
                    <input 
                      type="date" 
                      value={formGatePassExpiry}
                      onChange={(e) => setFormGatePassExpiry(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden font-mono"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-neutral-150 bg-neutral-50 flex justify-end gap-3 flex-shrink-0">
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
                <Save className="w-4 h-4 text-amber-500" /> Commit Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Embedded Crop Modal View overlay */}
      {cropperSrc && (
        <Cropper 
          imageSrc={cropperSrc} 
          onCropComplete={handleCropComplete} 
          onCancel={() => setCropperSrc(null)} 
        />
      )}

      {/* Excel / CSV Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center z-40 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border max-w-3xl w-full my-auto flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in-50 zoom-in-95">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-neutral-150 flex justify-between items-center bg-neutral-50 flex-shrink-0">
              <div>
                <h3 className="text-sm font-black tracking-wider uppercase text-neutral-900 flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  Bulk Personnel Import (Excel / CSV)
                </h3>
                <p className="text-[10px] text-neutral-450 mt-0.5 font-sans">
                  Upload an existing spreadsheet file to sync or register multiple camp profiles instantly.
                </p>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setImportedRows([]);
                  setImportFileName('');
                  setImportError(null);
                }}
                className="text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-5">
              
              {/* Info guideline alert box */}
              <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-neutral-800">Dynamic Multi-Header Mapping Engine</h4>
                  <p className="text-[10.5px] text-neutral-500 leading-relaxed font-sans">
                    The importer dynamically aligns spreadsheet headers like <code className="bg-neutral-200 px-1 py-0.5 rounded text-[9.5px]">Employee ID</code>, <code className="bg-neutral-200 px-1 py-0.5 rounded text-[10px]">Full Name</code>, <code className="bg-neutral-200 px-1 py-0.5 rounded text-[9.5px]">Department</code>, or keys like <code className="bg-neutral-200 px-1 py-0.5 rounded text-[9.5px]">Arrival Date</code>. Perfect matching is not required; best-guess heuristics automatically resolve column identities.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="shrink-0 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200 px-3 py-2 rounded-lg text-[10.5px] font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download Template
                </button>
              </div>

              {/* Drag & Drop Core Zone */}
              <div 
                onDragOver={handleImportDragOver}
                onDragLeave={handleImportDragLeave}
                onDrop={handleImportDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 relative ${
                  isImportDragging 
                    ? 'border-emerald-500 bg-emerald-50/20' 
                    : importFileName 
                      ? 'border-neutral-300 bg-neutral-50/30' 
                      : 'border-neutral-250 hover:border-neutral-350 bg-white'
                }`}
              >
                <input 
                  type="file" 
                  id="excel-file-upload-input" 
                  accept=".xlsx, .xls, .csv"
                  onChange={handleExcelImportFileChange}
                  className="hidden" 
                />

                {importFileName ? (
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                      <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-800 font-mono tracking-wide">{importFileName}</p>
                      <p className="text-[10px] text-neutral-400 mt-1">
                        Loaded and matched <strong className="text-emerald-700 font-bold">{importedRows.length}</strong> records from sheet
                      </p>
                    </div>
                    <label 
                      htmlFor="excel-file-upload-input"
                      className="inline-block bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-300 px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-3xs cursor-pointer transition-colors"
                    >
                      Choose Different File
                    </label>
                  </div>
                ) : (
                  <label 
                    htmlFor="excel-file-upload-input"
                    className="cursor-pointer space-y-2.5 block"
                  >
                    <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto animate-pulse">
                      <Upload className="w-6 h-6 text-[#F2A900]" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-neutral-800 block">Click to upload spreadsheet or drag & drop</span>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">Supports Microsoft Excel (.xlsx, .xls) and standard CSV sheets</span>
                    </div>
                  </label>
                )}
              </div>

              {/* Parsing Errors indicator */}
              {importError && (
                <div className="bg-red-50 text-red-700 rounded-xl p-3 border border-red-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <p className="font-semibold text-[11px]">{importError}</p>
                </div>
              )}

              {/* Grid preview of the parsed columns */}
              {importedRows.length > 0 && (
                <div className="space-y-2.5 text-left text-xs">
                  <div className="flex justify-between items-center border-b border-neutral-200 pb-1.5">
                    <span className="font-bold text-neutral-800 uppercase tracking-widest font-mono text-[9px]">Registry Preview Log</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                      Parsed {importedRows.length} rows successfully
                    </span>
                  </div>

                  <div className="overflow-x-auto border border-neutral-200 rounded-xl max-h-60">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-neutral-50 font-mono text-[10px] text-neutral-500 uppercase tracking-wider border-b border-neutral-200">
                          <th className="p-3">ID</th>
                          <th className="p-3">Full Name</th>
                          <th className="p-3">Employer info</th>
                          <th className="p-3 font-sans">Department & Role</th>
                          <th className="p-3">Expiry Date</th>
                          <th className="p-3 text-center">Outcome</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-150 text-[11px] text-neutral-750">
                        {importedRows.slice(0, 4).map((row, idx) => {
                          const isUpdate = employees.some(e => e.id === row.id);
                          return (
                            <tr key={idx} className="hover:bg-neutral-50/50">
                              <td className="p-3 font-mono font-bold text-amber-605">{row.id}</td>
                              <td className="p-3 font-bold text-neutral-900">{row.name}</td>
                              <td className="p-3 text-neutral-550 truncate max-w-[140px]">{row.companyName}</td>
                              <td className="p-3">
                                <p className="font-semibold">{row.jobTitle}</p>
                                <p className="text-[9.5px] text-neutral-400 font-sans leading-none">{row.department}</p>
                              </td>
                              <td className="p-3 font-mono text-[10px] text-neutral-600">
                                {row.gatePassExpiryDate}
                              </td>
                              <td className="p-3 text-center">
                                <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                  isUpdate 
                                    ? 'bg-blue-100 text-blue-700' 
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}>
                                  {isUpdate ? 'Update' : 'New'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {importedRows.length > 4 && (
                    <p className="text-[10px] text-neutral-400 italic text-center font-sans">
                      And {importedRows.length - 4} more personnel records... Ready to compile!
                    </p>
                  )}
                </div>
              )}

            </div>

            {/* Actions */}
            <div className="px-6 py-4 border-t border-neutral-150 bg-neutral-50 flex justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setImportedRows([]);
                  setImportFileName('');
                  setImportError(null);
                }}
                className="px-4 py-2 border border-neutral-200 bg-white rounded-xl text-neutral-600 hover:bg-neutral-100 font-semibold cursor-pointer text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteImport}
                disabled={importedRows.length === 0}
                className="px-5 py-2 bg-neutral-900 hover:bg-neutral-850 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-3xs disabled:opacity-40 disabled:pointer-events-none text-xs"
              >
                <Check className="w-4 h-4 text-emerald-500" /> Confirm & Import {importedRows.length} Profiles
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
