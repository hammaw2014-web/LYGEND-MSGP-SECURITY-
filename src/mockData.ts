import { Employee, Visitor, SystemUser, AccessLog, ReissueLog, SystemErrorLog, JourneyPlan } from './types';

// Let's establish some base64 or SVG data for initial photos to display without broken images.
// We'll use a neat inline styled placeholder system or simple SVG avatars.
export const placeholderAvatars = [
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%234B5563"><circle cx="50" cy="35" r="20"/><path d="M15 85 C 15 60, 85 60, 85 85 Z"/></svg>',
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%231E3A8A"><circle cx="50" cy="35" r="20"/><path d="M15 85 C 15 60, 85 60, 85 85 Z"/></svg>',
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%2310B981"><circle cx="50" cy="35" r="20"/><path d="M15 85 C 15 60, 85 60, 85 85 Z"/></svg>',
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23F59E0B"><circle cx="50" cy="35" r="20"/><path d="M15 85 C 15 60, 85 60, 85 85 Z"/></svg>',
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23EF4444"><circle cx="50" cy="35" r="20"/><path d="M15 85 C 15 60, 85 60, 85 85 Z"/></svg>'
];

export const mockEmployees: Employee[] = [
  {
    id: 'LYG-X545',
    firstName: 'Mohamed',
    surname: 'Okasha',
    name: 'Mohamed Okasha',
    jobTitle: 'Security Supervisor',
    companyName: 'Lygend Mining Inc.',
    department: 'Site Safety & Security',
    nationality: 'Egyptian',
    gatePassExpiryDate: '2026-12-31',
    status: 'In Camp',
    contractType: 'Direct',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    issueCounter: 1,
    insideCamp: true,
    lastMovementTime: '2026-06-22T08:15:00Z'
  },
  {
    id: 'LYG-0102',
    firstName: 'Lin',
    surname: 'Wei',
    name: 'Lin Wei',
    jobTitle: 'HSE Manager',
    companyName: 'Lygend Mining Inc.',
    department: 'Health & Safety',
    nationality: 'Chinese',
    gatePassExpiryDate: '2026-12-31',
    status: 'In Camp',
    contractType: 'Direct',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    issueCounter: 1,
    insideCamp: true,
    lastMovementTime: '2026-06-21T08:15:00Z'
  },
  {
    id: 'LYG-0105',
    firstName: 'Amir',
    surname: 'Hamzah',
    name: 'Amir Hamzah',
    jobTitle: 'Heavy Machinery Lead',
    companyName: 'Bina Karya Sub-Con',
    department: 'Civil Works',
    nationality: 'Indonesian',
    gatePassExpiryDate: '2026-08-15',
    status: 'In Camp',
    contractType: 'Contracted',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
    issueCounter: 3,
    insideCamp: true,
    lastMovementTime: '2026-06-22T06:30:00Z'
  },
  {
    id: 'LYG-0112',
    firstName: 'Sarah',
    surname: 'Connor',
    name: 'Sarah Connor',
    jobTitle: 'Procurement Specialist',
    companyName: 'Lygend Logistics',
    department: 'Supply Chain',
    nationality: 'Australian',
    gatePassExpiryDate: '2026-05-30',
    status: 'On-Leave',
    contractType: 'Contracted',
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    issueCounter: 1,
    insideCamp: false,
    lastMovementTime: '2026-06-19T17:45:00Z'
  }
];

export const mockVisitors: Visitor[] = [
  {
    id: 'VS-901',
    name: 'Robert Parker',
    companyName: 'General Electric',
    purpose: 'Turbine Generator Inspection',
    nationalId: 'US8492019A',
    entryTime: '2026-06-22T08:30:00-07:00',
    expectedExitTime: '2026-06-22T17:00:00-07:00',
    insideCamp: true
  },
  {
    id: 'VS-902',
    name: 'Hadi Prasetyo',
    companyName: 'Pertamina Fuel Supply',
    purpose: 'Diesel Delivery Fuel Drop',
    nationalId: 'ID317329402948',
    entryTime: '2026-06-22T09:15:00-07:00',
    expectedExitTime: '2026-06-22T11:30:00-07:00', // OVERDUE visitor if current time is 02:35 PM
    insideCamp: true
  },
  {
    id: 'VS-903',
    name: 'Elena Rostova',
    companyName: 'Siberian Inspections',
    purpose: 'Environmental Soil Audit',
    nationalId: 'RU29482049A',
    entryTime: '2026-06-21T09:00:00-07:00',
    expectedExitTime: '2026-06-21T18:00:00-07:00',
    actualExitTime: '2026-06-21T17:45:00-07:00',
    insideCamp: false
  }
];

export const mockSystemUsers: SystemUser[] = [
  {
    id: 'USR-01',
    username: 'admin',
    name: 'John Doe',
    role: 'Admin',
    isActive: true,
    lastLogin: '2026-06-22T08:00:00-07:00'
  },
  {
    id: 'USR-02',
    username: 'auditor',
    name: 'Alice Johnson',
    role: 'Manager / Auditor',
    isActive: true,
    lastLogin: '2026-06-22T09:12:00-07:00'
  },
  {
    id: 'USR-03',
    username: 'clerk1',
    name: 'Michael Chang',
    role: 'Data Entry Clerk',
    isActive: true,
    lastLogin: '2026-06-22T08:45:00-07:00'
  },
  {
    id: 'USR-04',
    username: 'gate_operator',
    name: 'Guardsman Budi',
    role: 'Security Operator',
    isActive: true,
    lastLogin: '2026-06-22T06:00:00-07:00'
  }
];

export const mockAccessLogs: AccessLog[] = [
  {
    id: 'AL-1001',
    personId: 'LYG-0102',
    personName: 'Lin Wei',
    personType: 'Employee',
    action: 'Check-In',
    timestamp: '2026-06-21T08:15:00Z',
    operatorId: 'USR-04',
    operatorName: 'Guardsman Budi'
  },
  {
    id: 'AL-1002',
    personId: 'LYG-0112',
    personName: 'Sarah Connor',
    personType: 'Employee',
    action: 'Check-Out',
    timestamp: '2026-06-19T17:45:00Z',
    operatorId: 'USR-04',
    operatorName: 'Guardsman Budi'
  },
  {
    id: 'AL-1003',
    personId: 'LYG-0105',
    personName: 'Amir Hamzah',
    personType: 'Employee',
    action: 'Check-In',
    timestamp: '2026-06-22T06:30:00Z',
    operatorId: 'USR-04',
    operatorName: 'Guardsman Budi'
  },
  {
    id: 'AL-1004',
    personId: 'VS-903',
    personName: 'Elena Rostova',
    personType: 'Visitor',
    action: 'Check-In',
    timestamp: '2026-06-21T09:00:00Z',
    operatorId: 'USR-04',
    operatorName: 'Guardsman Budi'
  },
  {
    id: 'AL-1005',
    personId: 'VS-903',
    personName: 'Elena Rostova',
    personType: 'Visitor',
    action: 'Check-Out',
    timestamp: '2026-06-21T17:45:00Z',
    operatorId: 'USR-04',
    operatorName: 'Guardsman Budi'
  }
];

export const mockReissueLogs: ReissueLog[] = [
  {
    id: 'RL-501',
    employeeId: 'LYG-0105',
    employeeName: 'Amir Hamzah',
    reason: 'Damaged Card',
    details: 'Heavy machinery operator card damaged during drilling operations.',
    timestamp: '2026-04-12T10:00:00Z',
    approvedBy: 'Alice Johnson',
    previousCounter: 1,
    newCounter: 2
  },
  {
    id: 'RL-502',
    employeeId: 'LYG-0105',
    employeeName: 'Amir Hamzah',
    reason: 'Lost Card',
    details: 'Lost during shift transit.',
    timestamp: '2026-05-20T14:30:00Z',
    approvedBy: 'John Doe',
    previousCounter: 2,
    newCounter: 3
  }
];

export const mockSystemErrorLogs: SystemErrorLog[] = [
  {
    id: 'ERR-801',
    timestamp: '2026-06-22T02:00:00Z',
    module: 'ACCESS_BARCODE_READER',
    severity: 'Warning',
    message: 'Port COM5 reports high latency delay (85ms).'
  },
  {
    id: 'ERR-802',
    timestamp: '2026-06-22T02:15:00Z',
    module: 'SQLITE_EMBEDDED_DRIVER',
    severity: 'Info',
    message: 'Vacuum command executed. DB file defragmented successfully.'
  }
];

export const mockJourneyPlans: JourneyPlan[] = [
  {
    id: 'JMP-2026-0001',
    dateOfJourney: '2026-06-22',
    durationOfMission: '1.5 Hours',
    activityMissionType: 'Operations Cargo',
    driverNameId: 'Budi Santoso',
    telephoneNumber: '+62 812-3456-7890',
    journeyLeader: 'Anton Wijaya',
    gsfEscortRequired: false,
    escortDestination: '',
    passengers: [
      { nameId: 'Anton Wijaya', companyFunction: 'Supervisor', mobilePhone: '+62 812-3333-4444' },
      { nameId: 'John Doe', companyFunction: 'Geologist', mobilePhone: '+62 812-5555-6666' }
    ],
    departureDateTime: '2026-06-22T08:00',
    arrivalDateTime: '2026-06-22T09:30',
    vehicleDetails: 'Toyota Hilux 4x4 (White, Plate: DG 8092 AA)',
    vehicleCommunications: 'Satellite and VHF Radio',
    communicationsTelephone: '+62 812-3456-7890',
    communicationsRadio: 'VHF CH-16',
    communicationsSatellite: '+882 16 12345678',
    trackingDeviceFitted: true,
    trackingDeviceCallsign: 'OB-MOBILE-01',
    checkInCalls: [
      { location: 'Checkpoint Alpha', timeOfCall: '2026-06-22T08:30' },
      { location: 'Checkpoint Beta', timeOfCall: '2026-06-22T09:00' }
    ],
    missionDescription: 'Standard transit of geological supervisors to Obi Port for ore sampling checks.',
    signatureDriverLeader: 'Anton & Budi',
    hodApprovalName: 'Heri Susanto',
    routeClearanceApprovalName: 'Sujatmiko',
    specialSecurityInstructions: 'Ensure seatbelts are worn and VHF radio is active at all times on CH-16.',
    status: 'Completed',
    createdAt: '2026-06-22T07:45:00Z'
  },
  {
    id: 'JMP-2026-0002',
    dateOfJourney: '2026-06-22',
    durationOfMission: '2 Hours',
    activityMissionType: 'HSE Inspection',
    driverNameId: 'Rudi Hermawan',
    telephoneNumber: '+62 813-9876-5432',
    journeyLeader: 'Andi Pratama',
    gsfEscortRequired: true,
    escortDestination: 'Limbo Site Office',
    passengers: [
      { nameId: 'Andi Pratama', companyFunction: 'HSE Officer', mobilePhone: '+62 813-2222-1111' }
    ],
    departureDateTime: '2026-06-22T13:00',
    arrivalDateTime: '2026-06-22T15:00',
    vehicleDetails: 'Mitsubishi Triton (Silver, Plate: DG 9231 AB)',
    vehicleCommunications: 'VHF Radio only',
    communicationsTelephone: '+62 813-9876-5432',
    communicationsRadio: 'VHF CH-16',
    communicationsSatellite: 'N/A',
    trackingDeviceFitted: true,
    trackingDeviceCallsign: 'OB-MOBILE-02',
    checkInCalls: [
      { location: 'River Crossing Checkpoint', timeOfCall: '2026-06-22T14:00' }
    ],
    missionDescription: 'Weekly HSE audit and safety kit inspection at Limbo Site Office.',
    signatureDriverLeader: 'Andi & Rudi',
    hodApprovalName: 'Heri Susanto',
    routeClearanceApprovalName: 'Sujatmiko',
    specialSecurityInstructions: 'Check water level at the river crossing before driving through.',
    status: 'Approved',
    createdAt: '2026-06-22T11:30:00Z'
  }
];
