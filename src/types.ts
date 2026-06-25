export type EmployeeStatus = 'Active' | 'Terminated' | 'Resigned' | 'Suspended' | 'On-Leave' | 'In Camp' | 'ST6' | 'Atbra' | 'Khartoum' | 'PortSudan' | 'Else';
export type ContractType = 'Direct' | 'Contracted';

export interface Employee {
  id: string; // Unique Employee ID (e.g. LYG-0024)
  firstName: string;
  surname: string;
  name: string; // Full name (computed or cached 'firstName surname')
  jobTitle: string;
  companyName: string;
  department: string;
  nationality: string;
  gatePassExpiryDate: string; // YYYY-MM-DD (Expiry Date)
  status: EmployeeStatus;
  contractType?: ContractType;
  photoUrl: string; // Base64 or standard asset
  issueCounter: number;
  
  // Presence status
  insideCamp: boolean;
  lastMovementTime?: string;
}

export interface Visitor {
  id: string; // Unique ID (e.g. VS-9102)
  name: string;
  companyName: string;
  purpose: string;
  nationalId: string;
  entryTime: string; // ISO String
  expectedExitTime: string; // ISO String
  actualExitTime?: string; // ISO String
  insideCamp: boolean;
}

export interface AccessLog {
  id: string;
  personId: string; // Employee ID or Visitor ID
  personName: string;
  personType: 'Employee' | 'Visitor';
  action: 'Check-In' | 'Check-Out';
  timestamp: string;
  operatorId: string;
  operatorName: string;
}

export interface ReissueLog {
  id: string;
  employeeId: string;
  employeeName: string;
  reason: 'Lost Card' | 'Damaged Card' | 'Title Change' | 'Other';
  details: string;
  timestamp: string;
  approvedBy: string; // Manager or Admin who approved
  previousCounter: number;
  newCounter: number;
}

export type UserRole = 'Admin' | 'Manager / Auditor' | 'Data Entry Clerk' | 'Security Operator';

export interface SystemUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  lastLogin?: string;
}

export interface DbBackup {
  id: string;
  fileName: string;
  timestamp: string;
  fileSize: string;
  recordCount: {
    employees: number;
    visitors: number;
    logs: number;
  };
}

export interface SystemErrorLog {
  id: string;
  timestamp: string;
  module: string;
  severity: 'Info' | 'Warning' | 'Error' | 'Critical';
  message: string;
}

export interface PassengerDetail {
  nameId: string;
  companyFunction: string;
  mobilePhone: string;
}

export interface CheckInCall {
  location: string;
  timeOfCall: string;
}

export interface JourneyPlan {
  id: string; // e.g. JMP-2026-001
  dateOfJourney: string;
  durationOfMission: string;
  activityMissionType: string;
  driverNameId: string;
  telephoneNumber: string;
  journeyLeader: string;
  gsfEscortRequired: boolean;
  escortDestination: string;
  passengers: PassengerDetail[];
  departureDateTime: string;
  arrivalDateTime: string;
  vehicleDetails: string;
  vehicleCommunications: string;
  communicationsTelephone: string;
  communicationsRadio: string;
  communicationsSatellite: string;
  trackingDeviceFitted: boolean;
  trackingDeviceCallsign: string;
  checkInCalls: CheckInCall[];
  missionDescription: string;
  signatureDriverLeader: string;
  hodApprovalName: string;
  routeClearanceApprovalName: string;
  specialSecurityInstructions: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Completed' | 'Cancelled';
  createdAt: string;
}

