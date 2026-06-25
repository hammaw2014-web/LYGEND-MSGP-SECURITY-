import { useState, useMemo, useEffect } from 'react';
import { 
  Employee, 
  Visitor, 
  AccessLog, 
  ReissueLog, 
  SystemUser, 
  DbBackup, 
  SystemErrorLog,
  UserRole,
  JourneyPlan
} from './types';
import { 
  mockEmployees, 
  mockVisitors, 
  mockSystemUsers, 
  mockAccessLogs, 
  mockReissueLogs, 
  mockSystemErrorLogs,
  mockJourneyPlans
} from './mockData';

// Component imports
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import EmployeeManager from './components/EmployeeManager';
import VisitorManager from './components/VisitorManager';
import JourneyManager from './components/JourneyManager';
import DetailedReports from './components/DetailedReports';
import CardIssuance from './components/CardIssuance';
import UserAuth from './components/UserAuth';
import SystemSettings from './components/SystemSettings';
import LygendLogo from './components/LygendLogo';
import LoginScreen from './components/LoginScreen';
import { Sun, Moon, Bell, ShieldCheck, Database, FileClock, Globe } from 'lucide-react';
import { Language, translations } from './lib/translations';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('lyg_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('lyg_lang');
    return (saved === 'ar' || saved === 'en') ? (saved as Language) : 'en';
  });

  const t = useMemo(() => translations[lang], [lang]);

  // Language & RTL Toggler Effect
  useEffect(() => {
    localStorage.setItem('lyg_lang', lang);
    if (lang === 'ar') {
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.classList.add('rtl-layout');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
      document.documentElement.classList.remove('rtl-layout');
    }
  }, [lang]);

  // Theme Toggler Effect
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('lyg_theme', theme);
  }, [theme]);

  // Persistence States synced manually to simulate DB operations
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const hasReset = localStorage.getItem('lyg_employees_reset_v4');
    if (!hasReset) {
      localStorage.removeItem('lyg_employees');
      localStorage.setItem('lyg_employees_reset_v4', 'true');
      return [];
    }
    const saved = localStorage.getItem('lyg_employees');
    return saved ? JSON.parse(saved) : [];
  });

  const [visitors, setVisitors] = useState<Visitor[]>(() => {
    const hasReset = localStorage.getItem('lyg_visitors_reset_v4');
    if (!hasReset) {
      localStorage.removeItem('lyg_visitors');
      localStorage.setItem('lyg_visitors_reset_v4', 'true');
      return [];
    }
    const saved = localStorage.getItem('lyg_visitors');
    return saved ? JSON.parse(saved) : [];
  });

  const [accessLogs, setAccessLogs] = useState<AccessLog[]>(() => {
    const hasReset = localStorage.getItem('lyg_access_logs_reset_v3');
    if (!hasReset) {
      localStorage.removeItem('lyg_access_logs');
      localStorage.setItem('lyg_access_logs_reset_v3', 'true');
      return [];
    }
    const saved = localStorage.getItem('lyg_access_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [reissueLogs, setReissueLogs] = useState<ReissueLog[]>(() => {
    const hasReset = localStorage.getItem('lyg_reissue_logs_reset_v3');
    if (!hasReset) {
      localStorage.removeItem('lyg_reissue_logs');
      localStorage.setItem('lyg_reissue_logs_reset_v3', 'true');
      return [];
    }
    const saved = localStorage.getItem('lyg_reissue_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [systemUsers, setSystemUsers] = useState<SystemUser[]>(() => {
    const saved = localStorage.getItem('lyg_system_users');
    return saved ? JSON.parse(saved) : mockSystemUsers;
  });

  const [currentUser, setCurrentUser] = useState<SystemUser>(() => {
    const saved = localStorage.getItem('lyg_current_user');
    return saved ? JSON.parse(saved) : mockSystemUsers[0];
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('lyg_is_logged_in') === 'true';
  });

  const [errorLogs, setErrorLogs] = useState<SystemErrorLog[]>(() => {
    const saved = localStorage.getItem('lyg_error_logs');
    return saved ? JSON.parse(saved) : mockSystemErrorLogs;
  });

  const [journeyPlans, setJourneyPlans] = useState<JourneyPlan[]>(() => {
    const hasReset = localStorage.getItem('lyg_journey_plans_reset_v4');
    if (!hasReset) {
      localStorage.removeItem('lyg_journey_plans');
      localStorage.setItem('lyg_journey_plans_reset_v4', 'true');
      return [];
    }
    const saved = localStorage.getItem('lyg_journey_plans');
    return saved ? JSON.parse(saved) : [];
  });

  const [backups, setBackups] = useState<DbBackup[]>(() => {
    const saved = localStorage.getItem('lyg_backups');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'BAK-101',
        fileName: 'snapshot_nightly_20260621.bak',
        timestamp: '2026-06-21T03:00:00Z',
        fileSize: '1.24 MB',
        recordCount: { employees: 8, visitors: 3, logs: 5 }
      },
      {
        id: 'BAK-102',
        fileName: 'regulatory_compliance_preaudit.bak',
        timestamp: '2026-06-18T14:22:00Z',
        fileSize: '1.18 MB',
        recordCount: { employees: 7, visitors: 2, logs: 3 }
      }
    ];
  });

  // Save changes to localStorage on any state modification
  useEffect(() => {
    localStorage.setItem('lyg_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('lyg_visitors', JSON.stringify(visitors));
  }, [visitors]);

  useEffect(() => {
    localStorage.setItem('lyg_access_logs', JSON.stringify(accessLogs));
  }, [accessLogs]);

  useEffect(() => {
    localStorage.setItem('lyg_reissue_logs', JSON.stringify(reissueLogs));
  }, [reissueLogs]);

  useEffect(() => {
    localStorage.setItem('lyg_system_users', JSON.stringify(systemUsers));
  }, [systemUsers]);

  useEffect(() => {
    localStorage.setItem('lyg_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('lyg_is_logged_in', isLoggedIn ? 'true' : 'false');
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('lyg_error_logs', JSON.stringify(errorLogs));
  }, [errorLogs]);

  useEffect(() => {
    localStorage.setItem('lyg_backups', JSON.stringify(backups));
  }, [backups]);

  useEffect(() => {
    localStorage.setItem('lyg_journey_plans', JSON.stringify(journeyPlans));
  }, [journeyPlans]);


  // HELPER METRICS AND MUTATION RESOLVERS

  // Total POB Count calculation (dynamic based on check-ins)
  const pobHeadcount = useMemo(() => {
    const employeesInside = employees.filter(e => e.insideCamp).length;
    const visitorsInside = visitors.filter(v => v.insideCamp).length;
    return employeesInside + visitorsInside;
  }, [employees, visitors]);

  // Operational state: post log helper
  const addSysLog = (module: string, severity: 'Info' | 'Warning' | 'Error' | 'Critical', message: string) => {
    const newLog: SystemErrorLog = {
      id: `ERR-${800 + (errorLogs.length + 1)}`,
      timestamp: new Date().toISOString(),
      module,
      severity,
      message
    };
    setErrorLogs(prev => [...prev, newLog]);
  };


  // EMPLOYEE LOGIC

  const handleCreateEmployee = (emp: Employee) => {
    setEmployees(prev => [...prev, emp]);
    addSysLog('EMPLOYEE_ROSTER', 'Info', `Added new profile for worker: ${emp.name} [ID: ${emp.id}]`);
  };

  const handleUpdateEmployee = (emp: Employee) => {
    setEmployees(prev => prev.map(item => item.id === emp.id ? emp : item));
    addSysLog('EMPLOYEE_ROSTER', 'Info', `Updated profile credentials for worker: ${emp.name} [ID: ${emp.id}]`);
  };

  const handleBulkImportEmployees = (imported: Employee[]) => {
    setEmployees(prev => {
      let addedCount = 0;
      let updatedCount = 0;
      const newMap = new Map<string, Employee>(prev.map(e => [e.id, e]));
      
      imported.forEach(emp => {
        if (newMap.has(emp.id)) {
          // Keep existing insideCamp and lastMovementTime status unless specified
          const existing = newMap.get(emp.id)!;
          newMap.set(emp.id, {
            ...existing,
            ...emp,
            insideCamp: existing.insideCamp, // retain live state
            lastMovementTime: existing.lastMovementTime || emp.lastMovementTime,
            issueCounter: existing.issueCounter // retain issue printed credential counter
          });
          updatedCount++;
        } else {
          newMap.set(emp.id, emp);
          addedCount++;
        }
      });
      
      addSysLog('EMPLOYEE_ROSTER', 'Info', `Imported ${imported.length} personnel profiles (Added: ${addedCount}, Updated: ${updatedCount})`);
      return Array.from(newMap.values());
    });
  };

  const handleClearAllEmployees = () => {
    setEmployees([]);
    addSysLog('EMPLOYEE_ROSTER', 'Warning', 'Successfully emptied entire employee roster table');
  };


  // VISITOR LOGIC

  const handleCreateVisitor = (vis: Visitor) => {
    setVisitors(prev => [...prev, vis]);
    
    // Auto trigger Ingress movement log
    const entryLog: AccessLog = {
      id: `AL-${1000 + (accessLogs.length + 1)}`,
      personId: vis.id,
      personName: vis.name,
      personType: 'Visitor',
      action: 'Check-In',
      timestamp: new Date().toISOString(),
      operatorId: currentUser.id,
      operatorName: currentUser.name
    };

    setAccessLogs(prev => [...prev, entryLog]);
    addSysLog('VISITOR_GATES', 'Info', `Registered temporary guest entry: ${vis.name} [Pass ID: ${vis.id}]`);
  };

  const handleCheckOutVisitor = (visitorId: string) => {
    setVisitors(prev => prev.map(v => v.id === visitorId ? {
      ...v,
      insideCamp: false,
      actualExitTime: new Date().toISOString()
    } : v));

    const visitor = visitors.find(v => v.id === visitorId);
    if (!visitor) return;

    // Trigger egress gate movement log
    const exitLog: AccessLog = {
      id: `AL-${1000 + (accessLogs.length + 1)}`,
      personId: visitorId,
      personName: visitor.name,
      personType: 'Visitor',
      action: 'Check-Out',
      timestamp: new Date().toISOString(),
      operatorId: currentUser.id,
      operatorName: currentUser.name
    };

    setAccessLogs(prev => [...prev, exitLog]);
    addSysLog('VISITOR_GATES', 'Info', `Checked out guest departure: ${visitor.name} [Pass ID: ${visitorId}]`);
  };


  // SPEED GATES & ACCESS LOGS

  const handleToggleEmployeePresence = (empId: string, operator: SystemUser) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;

    const nextState = !emp.insideCamp;
    
    setEmployees(prev => prev.map(item => item.id === empId ? {
      ...item,
      insideCamp: nextState,
      status: nextState ? 'In Camp' : 'Active',
      lastMovementTime: new Date().toISOString()
    } : item));

    const gateLog: AccessLog = {
      id: `AL-${1000 + (accessLogs.length + 1)}`,
      personId: empId,
      personName: emp.name,
      personType: 'Employee',
      action: nextState ? 'Check-In' : 'Check-Out',
      timestamp: new Date().toISOString(),
      operatorId: operator.id,
      operatorName: operator.name
    };

    setAccessLogs(prev => [...prev, gateLog]);
    addSysLog('GATE_CONTROLS', 'Info', `Employee ${emp.name} checked-${nextState ? 'IN' : 'OUT'} via scanner. Handled by Operator: ${operator.name}`);
  };

  const handleToggleVisitorPresence = (visId: string, operator: SystemUser) => {
    const vis = visitors.find(v => v.id === visId);
    if (!vis) return;

    const nextState = !vis.insideCamp;

    setVisitors(prev => prev.map(item => item.id === visId ? {
      ...item,
      insideCamp: nextState,
      actualExitTime: nextState ? undefined : new Date().toISOString()
    } : item));

    const gateLog: AccessLog = {
      id: `AL-${1000 + (accessLogs.length + 1)}`,
      personId: visId,
      personName: vis.name,
      personType: 'Visitor',
      action: nextState ? 'Check-In' : 'Check-Out',
      timestamp: new Date().toISOString(),
      operatorId: operator.id,
      operatorName: operator.name
    };

    setAccessLogs(prev => [...prev, gateLog]);
    addSysLog('GATE_CONTROLS', 'Info', `Visitor ${vis.name} checked-${nextState ? 'IN' : 'OUT'} via scanning gate. Operator: ${operator.name}`);
  };


  // CARD REISSUE INTEGRATION (Module 4)

  const handleReissueCard = (
    employeeId: string, 
    reason: 'Lost Card' | 'Damaged Card' | 'Title Change' | 'Other', 
    details: string, 
    operatorName: string
  ) => {
    const emp = employees.find(e => e.id === employeeId);
    if (!emp) return;

    const oldCounter = emp.issueCounter;
    const newCounter = oldCounter + 1;

    setEmployees(prev => prev.map(item => item.id === employeeId ? {
      ...item,
      issueCounter: newCounter
    } : item));

    const newReissueLog: ReissueLog = {
      id: `RL-${500 + (reissueLogs.length + 1)}`,
      employeeId,
      employeeName: emp.name,
      reason,
      details,
      timestamp: new Date().toISOString(),
      approvedBy: operatorName,
      previousCounter: oldCounter,
      newCounter
    };

    setReissueLogs(prev => [...prev, newReissueLog]);
    addSysLog('ID_CARD_ISSUANCE', 'Warning', `Logged credentials reissue incident for ${emp.name}. Incident tag assigned. Print counter incremented to: ${newCounter}`);
  };


  // RBAC SYSTEM USERS

  const handleAddSystemUser = (newUser: SystemUser) => {
    setSystemUsers(prev => [...prev, newUser]);
    addSysLog('SECURITY_RBAC', 'Warning', `Created new secure backend operators account for ${newUser.username} with ${newUser.role} privileges.`);
  };

  const handleToggleUserStatus = (userId: string) => {
    setSystemUsers(prev => prev.map(u => u.id === userId ? {
      ...u,
      isActive: !u.isActive
    } : u));
    const u = systemUsers.find(user => user.id === userId);
    addSysLog('SECURITY_RBAC', 'Critical', `Toggled operational access rights lock for console user: ${u?.username}`);
  };

  const handleEditSystemUser = (updatedUser: SystemUser) => {
    setSystemUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (updatedUser.id === currentUser.id) {
      setCurrentUser(updatedUser);
      localStorage.setItem('lyg_current_user', JSON.stringify(updatedUser));
    }
    addSysLog('SECURITY_RBAC', 'Warning', `Updated secure backend operators account details for ${updatedUser.username}.`);
  };


  // SYSTEM BACKUPS (Module 7)

  const handleTriggerBackup = () => {
    const snapId = `BAK-${100 + (backups.length + 1)}`;
    const newBackup: DbBackup = {
      id: snapId,
      fileName: `snapshot_manual_${new Date().toISOString().replace(/[:.]/g,'').slice(0,15)}.bak`,
      timestamp: new Date().toISOString(),
      fileSize: '1.21 MB',
      recordCount: {
        employees: employees.length,
        visitors: visitors.length,
        logs: accessLogs.length
      }
    };
    
    setBackups(prev => [newBackup, ...prev]);
    addSysLog('SQLITE_BACKUP', 'Info', `Committed local relational database backup tables to filesystem directory. Snapshot ID: ${snapId}`);
  };

  const handleRestoreBackup = (backupId: string) => {
    // For realistic simulation: we maintain the data but log the activity, resetting mock elements or logs inside system setting!
    addSysLog('SQLITE_BACKUP', 'Warning', `Database rollback operation executed. Synchronized table segments back to snapshot checkpoint: ${backupId}`);
  };

  const handleWipeDatabase = () => {
    setEmployees([]);
    setVisitors([]);
    setAccessLogs([]);
    setReissueLogs([]);
    setJourneyPlans([]);
    addSysLog('SQLITE_SYSTEM', 'Critical', 'SQLite database wipe: successfully purged all employees, visitors, transit logs, and JMP forms.');
  };

  const handleLoadDemoData = () => {
    setEmployees(mockEmployees);
    setVisitors(mockVisitors);
    setAccessLogs(mockAccessLogs);
    setReissueLogs(mockReissueLogs);
    setJourneyPlans(mockJourneyPlans);
    addSysLog('SQLITE_SYSTEM', 'Info', 'Successfully loaded sample/demo personnel, log, and JMP registers.');
  };

  const handleClearLogs = () => {
    setErrorLogs([]);
  };

  // Active warnings & notifications state
  const [showNotifications, setShowNotifications] = useState(false);

  const activeAlertsList = useMemo(() => {
    const list: Array<{ id: string; type: 'doc' | 'visitor'; title: string; message: string; severity: 'Expired' | 'Warning' | 'Overdue' }> = [];
    const CURRENT_TIME_OBJ = new Date();

    employees.forEach(e => {
      if (e.status !== 'Active' && e.status !== 'On-Leave' && e.status !== 'In Camp') return;
      
      const dates = [
        { name: 'Gate Pass', date: e.gatePassExpiryDate }
      ];
      dates.forEach(d => {
        if (!d.date) return;
        const expDate = new Date(d.date + 'T00:00:00');
        const diffDays = Math.ceil((expDate.getTime() - CURRENT_TIME_OBJ.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 0) {
          list.push({
            id: `${e.id}-${d.name}`,
            type: 'doc',
            title: 'Critical Expiry',
            message: `${e.name} (${e.id}) - ${d.name} expired on ${d.date}`,
            severity: 'Expired'
          });
        } else if (diffDays <= 15) {
          list.push({
            id: `${e.id}-${d.name}`,
            type: 'doc',
            title: 'Compliance Warning',
            message: `${e.name} (${e.id}) - ${d.name} expires in ${diffDays} days (${d.date})`,
            severity: 'Warning'
          });
        }
      });
    });

    visitors.forEach(v => {
      if (v.insideCamp) {
        const expExit = new Date(v.expectedExitTime);
        if (expExit < CURRENT_TIME_OBJ) {
          list.push({
            id: v.id,
            type: 'visitor',
            title: 'Visitor Overstay',
            message: `${v.name} overstayed approved hours`,
            severity: 'Overdue'
          });
        }
      }
    });

    return list;
  }, [employees, visitors]);

  if (!isLoggedIn) {
    return (
      <LoginScreen 
        systemUsers={systemUsers}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setIsLoggedIn(true);
          addSysLog('Authentication', 'Info', `Operator ${user.name} (@${user.username}) authenticated successfully at terminal.`);
        }}
        lang={lang}
        setLang={setLang}
      />
    );
  }

  return (
    <div className="flex h-screen bg-neutral-100 overflow-hidden font-sans antialiased text-neutral-800">
      
      {/* Sidebar navigation and brand */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser}
        systemUsers={systemUsers}
        onUserChange={setCurrentUser}
        pobCount={pobHeadcount}
        lang={lang}
        onLogout={() => {
          setIsLoggedIn(false);
          addSysLog('Authentication', 'Info', `Operator ${currentUser.name} (@${currentUser.username}) logged out session.`);
        }}
      />

      {/* Main Viewpanel Workspace */}
      <main className="flex-1 flex flex-col min-w-0 bg-neutral-100 overflow-y-auto">
        
        {/* Top Header navbar with system indicators */}
        <header className="h-16 bg-white border-b border-neutral-200 px-8 flex items-center justify-between flex-shrink-0 sticky top-0 z-30 select-none">
          <div className="flex items-center gap-5">
            <LygendLogo className="h-7 w-auto" textColorClass="text-neutral-900" />
            <div className="w-px h-6 bg-neutral-200" />
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span className="text-[11px] font-mono font-semibold text-neutral-500 uppercase tracking-wider">
                {lang === 'ar' ? 'البوابة: ' : 'Gate: '}<strong className="text-neutral-900 font-bold text-red-600">{t.securityControlRoom}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            
            {/* Database indicator status */}
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-neutral-500">
              <Database className="w-4 h-4 text-amber-500" />
              <span>{t.dbRuntime}: <strong className="text-neutral-900 font-bold">SQLITE_EMBEDDED</strong></span>
            </div>

            {/* Quick alert indicator dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-1.5 text-neutral-450 hover:text-neutral-600 cursor-pointer rounded-lg hover:bg-neutral-50 transition-colors flex items-center justify-center border-0 bg-transparent"
              >
                <Bell className="w-5 h-5 flex-shrink-0" />
                {activeAlertsList.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-neutral-250 rounded-xl shadow-xl z-50 text-xs text-neutral-800 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="bg-neutral-905 text-white px-4 py-3 border-b-2 border-amber-500 flex justify-between items-center">
                    <span className="font-bold tracking-wider uppercase font-sans text-[10px]">{t.alertsTitle}</span>
                    <span className="bg-red-500 text-white font-mono font-bold text-[9px] px-2 py-0.5 rounded-full">
                      {activeAlertsList.length} {lang === 'ar' ? 'نشط' : 'Active'}
                    </span>
                  </div>

                  <div className="divide-y divide-neutral-150 max-h-72 overflow-y-auto">
                    {activeAlertsList.length === 0 ? (
                      <div className="p-6 text-center text-neutral-400 italic font-sans">
                        {t.noAlerts}
                      </div>
                    ) : (
                      activeAlertsList.map((alert) => (
                        <div key={alert.id} className="p-3 hover:bg-neutral-50 transition-colors">
                          <div className="flex items-start gap-2">
                            <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                              alert.severity === 'Expired' ? 'bg-red-500' :
                              alert.severity === 'Overdue' ? 'bg-rose-500' :
                              'bg-amber-550'
                            }`} />
                            <div className="space-y-0.5 text-left rtl:text-right">
                              <p className="font-bold text-neutral-900 leading-none">{alert.title}</p>
                              <p className="text-[10px] text-neutral-500 leading-normal">{alert.message}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-neutral-50 p-2 text-center border-t border-neutral-150 flex items-center justify-center">
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className="text-[10px] text-amber-600 hover:text-amber-800 font-bold uppercase tracking-wider bg-transparent border-0 cursor-pointer"
                    >
                      {t.ackClose}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Global Language Toggle Button */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              title={lang === 'en' ? 'Switch to Arabic' : 'التحول إلى الإنجليزية'}
              className="px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-amber-400 cursor-pointer rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all flex items-center gap-1.5 border border-neutral-200 dark:border-neutral-700 bg-transparent font-sans"
              aria-label="Toggle Language"
            >
              <Globe className="w-4 h-4 text-amber-500" />
              <span>{lang === 'en' ? 'العربية' : 'English'}</span>
            </button>

            {/* Global Light/Dark Theme Toggle Button */}
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              title={theme === 'light' ? t.switchDark : t.switchLight}
              className="p-2 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-amber-400 cursor-pointer rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all flex items-center justify-center border-0 bg-transparent"
              aria-label="Toggle Global Theme"
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 transition-transform hover:scale-115" />
              ) : (
                <Sun className="w-5 h-5 text-amber-500 transition-transform hover:rotate-45 hover:scale-115" />
              )}
            </button>

            {/* Welcome back box */}
            <div className="flex items-center gap-2 border-l rtl:border-l-0 rtl:border-r border-neutral-200 pl-4 rtl:pl-0 rtl:pr-4">
              <div className="text-right rtl:text-left">
                <p className="text-xs font-bold text-neutral-900 leading-tight">
                  {currentUser.name}
                </p>
                <p className="text-[10px] font-mono font-semibold text-amber-500 uppercase tracking-widest mt-0.5 leading-none">
                  {currentUser.role === 'Admin' ? t.role_admin :
                   currentUser.role === 'Manager / Auditor' ? t.role_manager :
                   currentUser.role === 'Data Entry Clerk' ? t.role_clerk :
                   currentUser.role === 'Security Operator' ? t.role_security : currentUser.role}
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-neutral-900 text-amber-500 font-mono text-xs font-bold flex items-center justify-center uppercase">
                {currentUser.username.slice(0, 2)}
              </div>
            </div>

          </div>
        </header>

        {/* Dynamic Tab Switchboard Workspace container */}
        <div className="p-8 max-w-7xl w-full mx-auto flex-1">
          {activeTab === 'dashboard' && (
            <Dashboard 
              employees={employees} 
              visitors={visitors} 
              onQuickCheckOutVisitor={handleCheckOutVisitor}
              currentUser={currentUser}
              lang={lang}
            />
          )}

          {activeTab === 'employees' && (
            <EmployeeManager 
              employees={employees} 
              onCreateEmployee={handleCreateEmployee}
              onUpdateEmployee={handleUpdateEmployee}
              onBulkImportEmployees={handleBulkImportEmployees}
              onClearAllEmployees={handleClearAllEmployees}
              currentUser={currentUser}
              lang={lang}
            />
          )}

          {activeTab === 'visitors' && (
            <VisitorManager 
              visitors={visitors}
              onCreateVisitor={handleCreateVisitor}
              onCheckOutVisitor={handleCheckOutVisitor}
              currentUser={currentUser}
              lang={lang}
            />
          )}

          {activeTab === 'journey-plans' && (
            <JourneyManager 
              journeyPlans={journeyPlans}
              onCreateJourneyPlan={(plan) => setJourneyPlans(prev => [plan, ...prev])}
              onUpdateJourneyPlan={(updatedPlan) => setJourneyPlans(prev => prev.map(p => p.id === updatedPlan.id ? updatedPlan : p))}
              onDeleteJourneyPlan={(id) => setJourneyPlans(prev => prev.filter(p => p.id !== id))}
              currentUser={currentUser}
              lang={lang}
            />
          )}

          {activeTab === 'detailed-reports' && (
            <DetailedReports 
              employees={employees}
              visitors={visitors}
              accessLogs={accessLogs}
              reissueLogs={reissueLogs}
              lang={lang}
            />
          )}

          {activeTab === 'card-issuance' && (
            <CardIssuance 
              employees={employees}
              visitors={visitors}
              reissueLogs={reissueLogs}
              onReissueCard={handleReissueCard}
              currentUser={currentUser}
              lang={lang}
            />
          )}

          {activeTab === 'rbac-users' && (
            <UserAuth 
              systemUsers={systemUsers}
              currentUser={currentUser}
              onAddSystemUser={handleAddSystemUser}
              onToggleUserStatus={handleToggleUserStatus}
              onEditSystemUser={handleEditSystemUser}
              lang={lang}
            />
          )}

          {activeTab === 'system-settings' && (
            <SystemSettings 
              errorLogs={errorLogs}
              backups={backups}
              onTriggerBackup={handleTriggerBackup}
              onRestoreBackup={handleRestoreBackup}
              onClearLogs={handleClearLogs}
              currentUser={currentUser}
              rawState={{ employees, visitors, accessLogs, reissueLogs }}
              onWipeDatabase={handleWipeDatabase}
              onLoadDemoData={handleLoadDemoData}
              lang={lang}
            />
          )}
        </div>

      </main>
    </div>
  );
}
