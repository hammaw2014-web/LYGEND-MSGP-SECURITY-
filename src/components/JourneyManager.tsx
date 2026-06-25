import React, { useState, useEffect } from 'react';
import { JourneyPlan, PassengerDetail, CheckInCall, SystemUser } from '../types';
import { Language, translations } from '../lib/translations';
import { 
  FileText, 
  Plus, 
  Search, 
  Printer, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ArrowLeft, 
  Save, 
  Database,
  Calendar,
  Phone,
  User,
  Shield,
  MapPin,
  Compass,
  AlertTriangle,
  Info,
  FileDown
} from 'lucide-react';
import LygendLogo from './LygendLogo';

interface JourneyManagerProps {
  currentUser: SystemUser;
  journeyPlans: JourneyPlan[];
  onCreateJourneyPlan: (jmp: JourneyPlan) => void;
  onUpdateJourneyPlan: (jmp: JourneyPlan) => void;
  onDeleteJourneyPlan: (id: string) => void;
  lang?: Language;
}

const DEFAULT_PASSENGERS: PassengerDetail[] = [
  { nameId: '', companyFunction: '', mobilePhone: '' },
  { nameId: '', companyFunction: '', mobilePhone: '' },
  { nameId: '', companyFunction: '', mobilePhone: '' },
];

const DEFAULT_CHECK_INS: CheckInCall[] = [
  { location: '', timeOfCall: '' },
  { location: '', timeOfCall: '' },
  { location: '', timeOfCall: '' },
];

export default function JourneyManager({
  currentUser,
  journeyPlans,
  onCreateJourneyPlan,
  onUpdateJourneyPlan,
  onDeleteJourneyPlan,
  lang = 'en'
}: JourneyManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'create' | 'edit' | 'print'>('list');
  const [selectedPlan, setSelectedPlan] = useState<JourneyPlan | null>(null);
  
  // Form States
  const [dateOfJourney, setDateOfJourney] = useState('');
  const [durationOfMission, setDurationOfMission] = useState('');
  const [activityMissionType, setActivityMissionType] = useState('');
  const [driverNameId, setDriverNameId] = useState('');
  const [telephoneNumber, setTelephoneNumber] = useState('');
  const [journeyLeader, setJourneyLeader] = useState('');
  const [gsfEscortRequired, setGsfEscortRequired] = useState(false);
  const [escortDestination, setEscortDestination] = useState('');
  const [passengers, setPassengers] = useState<PassengerDetail[]>([...DEFAULT_PASSENGERS]);
  const [departureDateTime, setDepartureDateTime] = useState('');
  const [arrivalDateTime, setArrivalDateTime] = useState('');
  const [vehicleDetails, setVehicleDetails] = useState('');
  const [vehicleCommunications, setVehicleCommunications] = useState('');
  const [communicationsTelephone, setCommunicationsTelephone] = useState('');
  const [communicationsRadio, setCommunicationsRadio] = useState('N/A');
  const [communicationsSatellite, setCommunicationsSatellite] = useState('');
  const [trackingDeviceFitted, setTrackingDeviceFitted] = useState(true);
  const [trackingDeviceCallsign, setTrackingDeviceCallsign] = useState('');
  const [checkInCalls, setCheckInCalls] = useState<CheckInCall[]>([...DEFAULT_CHECK_INS]);
  const [missionDescription, setMissionDescription] = useState('');
  const [signatureDriverLeader, setSignatureDriverLeader] = useState('');
  const [hodApprovalName, setHODApprovalName] = useState('');
  const [routeClearanceApprovalName, setRouteClearanceApprovalName] = useState('');
  const [specialSecurityInstructions, setSpecialSecurityInstructions] = useState('');

  // Live PC Sync Clock
  const [pcTime, setPcTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setPcTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatPcTime = (date: Date) => {
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const handleEdit = (plan: JourneyPlan) => {
    setSelectedPlan(plan);
    setDateOfJourney(plan.dateOfJourney);
    setDurationOfMission(plan.durationOfMission);
    setActivityMissionType(plan.activityMissionType);
    setDriverNameId(plan.driverNameId);
    setTelephoneNumber(plan.telephoneNumber);
    setJourneyLeader(plan.journeyLeader);
    setGsfEscortRequired(plan.gsfEscortRequired);
    setEscortDestination(plan.escortDestination);
    setPassengers(plan.passengers.length > 0 ? [...plan.passengers] : [...DEFAULT_PASSENGERS]);
    setDepartureDateTime(plan.departureDateTime);
    setArrivalDateTime(plan.arrivalDateTime);
    setVehicleDetails(plan.vehicleDetails);
    setVehicleCommunications(plan.vehicleCommunications);
    setCommunicationsTelephone(plan.communicationsTelephone);
    setCommunicationsRadio(plan.communicationsRadio);
    setCommunicationsSatellite(plan.communicationsSatellite);
    setTrackingDeviceFitted(plan.trackingDeviceFitted);
    setTrackingDeviceCallsign(plan.trackingDeviceCallsign);
    setCheckInCalls(plan.checkInCalls.length > 0 ? [...plan.checkInCalls] : [...DEFAULT_CHECK_INS]);
    setMissionDescription(plan.missionDescription);
    setSignatureDriverLeader(plan.signatureDriverLeader);
    setHODApprovalName(plan.hodApprovalName);
    setRouteClearanceApprovalName(plan.routeClearanceApprovalName);
    setSpecialSecurityInstructions(plan.specialSecurityInstructions);
    setActiveSubTab('edit');
  };

  const handlePrintPreview = (plan: JourneyPlan) => {
    setSelectedPlan(plan);
    setActiveSubTab('print');
  };

  const resetForm = () => {
    setSelectedPlan(null);
    const todayStr = new Date().toISOString().split('T')[0];
    setDateOfJourney(todayStr);
    setDurationOfMission('1');
    setActivityMissionType('Personnel Transit / Site Supplies');
    setDriverNameId('');
    setTelephoneNumber('');
    setJourneyLeader('');
    setGsfEscortRequired(false);
    setEscortDestination('');
    setPassengers([
      { nameId: '', companyFunction: '', mobilePhone: '' },
      { nameId: '', companyFunction: '', mobilePhone: '' },
      { nameId: '', companyFunction: '', mobilePhone: '' },
    ]);
    setDepartureDateTime(`${todayStr}T08:00`);
    setArrivalDateTime(`${todayStr}T17:00`);
    setVehicleDetails('LV-');
    setVehicleCommunications('VHF Radio / Mobile');
    setCommunicationsTelephone('');
    setCommunicationsRadio('N/A');
    setCommunicationsSatellite('');
    setTrackingDeviceFitted(true);
    setTrackingDeviceCallsign('');
    setCheckInCalls([
      { location: 'Checkpoint Alpha', timeOfCall: '' },
      { location: 'Highway Junction', timeOfCall: '' },
      { location: 'MSGP Gate', timeOfCall: '' },
    ]);
    setMissionDescription('');
    setSignatureDriverLeader('');
    setHODApprovalName('');
    setRouteClearanceApprovalName('');
    setSpecialSecurityInstructions('');
  };

  const loadDemoTemplate = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    setDateOfJourney(todayStr);
    setDurationOfMission('2');
    setActivityMissionType('Ore Sample Transfer / VIP Escort');
    setDriverNameId('Mohamed Ahmed [ID: LYG-3021]');
    setTelephoneNumber('+249 912 345 678');
    setJourneyLeader('Hassan Ibrahim (Operations Lead)');
    setGsfEscortRequired(true);
    setEscortDestination('Atbara Head Office');
    setPassengers([
      { nameId: 'David Carter [ID: EXP-9011]', companyFunction: 'Lygend HSE Auditor', mobilePhone: '+249 900 111 222' },
      { nameId: 'Aisha Osman [ID: LYG-1043]', companyFunction: 'Senior Geologist', mobilePhone: '+249 900 333 444' },
      { nameId: 'Li Wei [ID: LYG-0824]', companyFunction: 'Metallurgy Specialist', mobilePhone: '+249 900 555 666' },
    ]);
    setDepartureDateTime(`${todayStr}T06:30`);
    setArrivalDateTime(`${todayStr}T14:45`);
    setVehicleDetails('Toyota Hilux 4x4 [LV-841A]');
    setVehicleCommunications('Mobile & Satellite Link');
    setCommunicationsTelephone('+249 912 345 678');
    setCommunicationsRadio('Radio Call Sign: N/A');
    setCommunicationsSatellite('+88216 555 9831');
    setTrackingDeviceFitted(true);
    setTrackingDeviceCallsign('TRACK-HILUX-841');
    setCheckInCalls([
      { location: 'Desert Trail Junction', timeOfCall: '08:00' },
      { location: 'Highway Toll Plaza', timeOfCall: '10:30' },
      { location: 'Atbara Checkpoint', timeOfCall: '13:00' },
    ]);
    setMissionDescription('Transport high-priority ore analysis core samples from MSGP site mine lab to Atbara Regional Facility and escort visiting specialists.');
    setSignatureDriverLeader('Hassan Ibrahim');
    setHODApprovalName('Steven Vance (VP Operations)');
    setRouteClearanceApprovalName('MSGP Security Command Unit');
    setSpecialSecurityInstructions('Stick strictly to approved GSF Route Alpha. GSF escort vehicle must maintain visual tail at all times. Do not stop in high-risk zones. Report checkpoints every 2.5 hours.');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Filter out blank passengers or checkins
    const cleanedPassengers = passengers.filter(p => p.nameId.trim() !== '');
    const cleanedCheckIns = checkInCalls.filter(c => c.location.trim() !== '');

    const data: JourneyPlan = {
      id: selectedPlan ? selectedPlan.id : `JMP-${new Date().getFullYear()}-${String(journeyPlans.length + 1).padStart(3, '0')}`,
      dateOfJourney,
      durationOfMission,
      activityMissionType,
      driverNameId,
      telephoneNumber,
      journeyLeader,
      gsfEscortRequired,
      escortDestination,
      passengers: cleanedPassengers.length > 0 ? cleanedPassengers : DEFAULT_PASSENGERS,
      departureDateTime,
      arrivalDateTime,
      vehicleDetails,
      vehicleCommunications,
      communicationsTelephone,
      communicationsRadio,
      communicationsSatellite,
      trackingDeviceFitted,
      trackingDeviceCallsign,
      checkInCalls: cleanedCheckIns.length > 0 ? cleanedCheckIns : DEFAULT_CHECK_INS,
      missionDescription,
      signatureDriverLeader,
      hodApprovalName,
      routeClearanceApprovalName,
      specialSecurityInstructions,
      status: selectedPlan ? selectedPlan.status : 'Submitted',
      createdAt: selectedPlan ? selectedPlan.createdAt : new Date().toISOString()
    };

    if (selectedPlan) {
      onUpdateJourneyPlan(data);
    } else {
      onCreateJourneyPlan(data);
    }
    setActiveSubTab('list');
  };

  const handleStatusChange = (plan: JourneyPlan, newStatus: JourneyPlan['status']) => {
    const updated = { ...plan, status: newStatus };
    onUpdateJourneyPlan(updated);
    if (selectedPlan && selectedPlan.id === plan.id) {
      setSelectedPlan(updated);
    }
  };

  const filteredPlans = journeyPlans.filter(p => 
    p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.driverNameId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.journeyLeader.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.activityMissionType.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.vehicleDetails.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Page Header with live PC synced clock */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-neutral-200 gap-4">
        <div>
          <h1 className="text-xl font-sans font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-500" />
            Meyas Sand Minerals Journey Management System (JMP)
          </h1>
          <p className="text-xs text-neutral-500 font-sans mt-0.5">
            Create, audit, and print official Journey Management Forms (Doc ID: MSGP-SEC-FRM-031).
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl border border-slate-800 shadow-sm">
          <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-xs font-mono tracking-wider font-semibold">
            PC Synced Time: <span className="text-amber-400">{formatPcTime(pcTime)}</span>
          </span>
        </div>
      </div>

      {activeSubTab === 'list' && (
        <div className="space-y-4">
          
          {/* Action Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-neutral-250 shadow-2xs">
            <div className="relative w-full sm:w-80">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-neutral-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search JMP Plan ID, Driver, Leader..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-neutral-50 hover:bg-neutral-100/70 focus:bg-white border border-neutral-250 rounded-lg pl-9 pr-4 py-2 text-xs text-neutral-800 focus:outline-hidden focus:ring-1 focus:ring-amber-500 transition-all font-sans"
              />
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => {
                  resetForm();
                  setActiveSubTab('create');
                }}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-3xs"
              >
                <Plus className="w-4 h-4" />
                Initialize New JMP Form
              </button>
            </div>
          </div>

          {/* List Workspace */}
          {filteredPlans.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-2xs space-y-3">
              <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-400 mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-neutral-800">No Journey Management Plans Registered</p>
              <p className="text-xs text-neutral-400 leading-normal">
                There are currently no JMP records in the database. Create a new form or load a pre-filled template to begin.
              </p>
              <button
                onClick={() => {
                  resetForm();
                  loadDemoTemplate();
                  setActiveSubTab('create');
                }}
                className="bg-neutral-900 hover:bg-neutral-850 text-white font-medium px-4 py-2 rounded-lg text-xs mt-2 transition-colors inline-flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5 text-amber-500" />
                Quick Populate Demo Template
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPlans.map((plan) => (
                <div key={plan.id} className="bg-white border border-neutral-250 rounded-xl shadow-2xs p-5 flex flex-col justify-between hover:border-neutral-350 transition-colors space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-neutral-100 text-neutral-800 px-2.5 py-1 rounded-md border border-neutral-200">
                          {plan.id}
                        </span>
                        <span className="text-[10px] font-sans font-medium text-neutral-400">
                          Created: {new Date(plan.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        plan.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        plan.status === 'Submitted' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        plan.status === 'Completed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        plan.status === 'Cancelled' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        'bg-neutral-50 text-neutral-600 border-neutral-200'
                      }`}>
                        {plan.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 border-t border-b border-neutral-100 py-3 text-xs font-sans">
                      <div>
                        <span className="block text-[10px] text-neutral-400 uppercase font-mono">Date of Journey</span>
                        <span className="font-semibold text-neutral-800">{plan.dateOfJourney} ({plan.durationOfMission} Days)</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-neutral-400 uppercase font-mono">Driver Name / ID</span>
                        <span className="font-semibold text-neutral-800 truncate block max-w-xs">{plan.driverNameId || 'Unassigned'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-neutral-400 uppercase font-mono">Vehicle (LV Number)</span>
                        <span className="font-semibold text-neutral-800 font-mono text-[11px]">{plan.vehicleDetails || 'Pending'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-neutral-400 uppercase font-mono">GSF Escort</span>
                        <span className="font-semibold text-neutral-800">
                          {plan.gsfEscortRequired ? `Yes (to ${plan.escortDestination})` : 'Not Required'}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-neutral-600 line-clamp-2 italic">
                      &ldquo;{plan.missionDescription || 'No mission description outline provided.'}&rdquo;
                    </div>

                    {plan.passengers.length > 0 && plan.passengers[0].nameId && (
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="text-[10px] text-neutral-400 font-mono uppercase">Passengers:</span>
                        {plan.passengers.map((p, idx) => p.nameId && (
                          <span key={idx} className="bg-neutral-50 border border-neutral-200 text-neutral-700 px-2 py-0.5 rounded text-[10px]">
                            {p.nameId.split(' [')[0]}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-neutral-100 gap-2">
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handlePrintPreview(plan)}
                        className="bg-neutral-800 hover:bg-neutral-900 text-white p-2 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                        title="View & Print JMP Form"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold px-1">View Form</span>
                      </button>
                      
                      <button
                        onClick={() => handleEdit(plan)}
                        className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 p-2 rounded-lg text-xs transition-colors cursor-pointer"
                        title="Edit Plan"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this JMP form record?")) {
                            onDeleteJourneyPlan(plan.id);
                          }
                        }}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-2 rounded-lg text-xs transition-colors cursor-pointer"
                        title="Delete Plan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quick status workflows */}
                    <div className="flex gap-1">
                      {plan.status !== 'Approved' && (
                        <button
                          onClick={() => handleStatusChange(plan, 'Approved')}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white px-2 py-1 rounded text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {plan.status === 'Approved' && (
                        <button
                          onClick={() => handleStatusChange(plan, 'Completed')}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {(activeSubTab === 'create' || activeSubTab === 'edit') && (
        <form onSubmit={handleSave} className="bg-white border border-neutral-250 rounded-2xl shadow-sm overflow-hidden">
          
          <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSubTab('list')}
                className="p-1 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/50 rounded-lg transition-colors cursor-pointer bg-transparent border-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">
                  {activeSubTab === 'create' ? 'Create Journey Management Form' : `Edit JMP Form: ${selectedPlan?.id}`}
                </h3>
                <p className="text-[10px] text-neutral-400 font-sans">Complete the fields below to print the official Meyas Sand Minerals Co. Ltd JMP form.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadDemoTemplate}
                className="bg-neutral-800 hover:bg-neutral-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-amber-500" />
                Fill Sample Data
              </button>
              
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Save Journey Plan
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            
            {/* General Guidance banner */}
            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 flex gap-3">
              <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-[11px] text-amber-800 leading-normal font-sans">
                <strong>Lead Time Policy reminder:</strong> Journey Management Forms must be submitted to the <strong>MSGP Security Command Center</strong> at least <strong>24 hours prior</strong> to departure to obtain approval, GSF support coordination, and final camp egress clearance.
              </div>
            </div>

            {/* SECTION 1: MISSION META */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider border-b border-neutral-100 pb-1 flex items-center gap-1.5 font-mono">
                <Compass className="w-3.5 h-3.5 text-amber-500" />
                1. Mission & Journey Parameters
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Date of Journey</label>
                  <input
                    type="date"
                    required
                    value={dateOfJourney}
                    onChange={(e) => setDateOfJourney(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Duration of Mission (Days)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={durationOfMission}
                    onChange={(e) => setDurationOfMission(e.target.value)}
                    placeholder="e.g. 1"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Activity / Mission Type</label>
                  <input
                    type="text"
                    required
                    value={activityMissionType}
                    onChange={(e) => setActivityMissionType(e.target.value)}
                    placeholder="e.g. Personnel Transit, Site Supplies"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Driver Name & ID Number</label>
                  <input
                    type="text"
                    required
                    value={driverNameId}
                    onChange={(e) => setDriverNameId(e.target.value)}
                    placeholder="e.g. Mohamed Ahmed [ID: LYG-3021]"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Driver Telephone Number</label>
                  <input
                    type="text"
                    required
                    value={telephoneNumber}
                    onChange={(e) => setTelephoneNumber(e.target.value)}
                    placeholder="e.g. +249 912 345 678"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Journey Leader (If Different)</label>
                  <input
                    type="text"
                    value={journeyLeader}
                    onChange={(e) => setJourneyLeader(e.target.value)}
                    placeholder="e.g. Leave blank if driver is leader"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-bold text-neutral-800">GSF Escort Required?</span>
                    <span className="block text-[10px] text-neutral-400">Specify if state security/military force escort is mandated.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={gsfEscortRequired}
                    onChange={(e) => setGsfEscortRequired(e.target.checked)}
                    className="w-4 h-4 text-amber-500 bg-neutral-50 border-neutral-300 rounded-sm focus:ring-amber-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Escort Destination</label>
                  <input
                    type="text"
                    disabled={!gsfEscortRequired}
                    value={escortDestination}
                    onChange={(e) => setEscortDestination(e.target.value)}
                    placeholder={gsfEscortRequired ? "e.g. Atbara, Khartoum" : "Escort destination (Disabled)"}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: PASSENGER DETAILS */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider border-b border-neutral-100 pb-1 flex items-center gap-1.5 font-mono">
                <User className="w-3.5 h-3.5 text-amber-500" />
                2. Passenger Details
              </h4>
              <p className="text-[10px] text-neutral-400 leading-normal font-sans">
                Register up to 3 passengers. If the journey has more passengers, they can be outlined here or attached as a separate manifest.
              </p>

              <div className="space-y-2">
                {passengers.map((passenger, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-neutral-50 p-3 rounded-lg border border-neutral-200">
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-neutral-500 uppercase">Passenger {index + 1}: Name & ID Number</label>
                      <input
                        type="text"
                        value={passenger.nameId}
                        onChange={(e) => {
                          const updated = [...passengers];
                          updated[index].nameId = e.target.value;
                          setPassengers(updated);
                        }}
                        placeholder="Mohamed Al-Amin [ID: LYG-1241]"
                        className="w-full bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-neutral-500 uppercase">Company / Function</label>
                      <input
                        type="text"
                        value={passenger.companyFunction}
                        onChange={(e) => {
                          const updated = [...passengers];
                          updated[index].companyFunction = e.target.value;
                          setPassengers(updated);
                        }}
                        placeholder="Company Name / Department"
                        className="w-full bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-neutral-500 uppercase">Mobile Telephone No. (If Available)</label>
                      <input
                        type="text"
                        value={passenger.mobilePhone}
                        onChange={(e) => {
                          const updated = [...passengers];
                          updated[index].mobilePhone = e.target.value;
                          setPassengers(updated);
                        }}
                        placeholder="e.g. +249 9XX XXX XXX"
                        className="w-full bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION 3: DEPARTURE, ARRIVAL & VEHICLE DETAILS */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider border-b border-neutral-100 pb-1 flex items-center gap-1.5 font-mono">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                3. Departure, Arrival & Vehicle Parameters
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Departure Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={departureDateTime}
                    onChange={(e) => setDepartureDateTime(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Expected Arrival Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={arrivalDateTime}
                    onChange={(e) => setArrivalDateTime(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Vehicle Details - LV Number</label>
                  <input
                    type="text"
                    required
                    value={vehicleDetails}
                    onChange={(e) => setVehicleDetails(e.target.value)}
                    placeholder="e.g. LV-841A Toyota Land Cruiser"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Communications Methods</label>
                  <input
                    type="text"
                    required
                    value={vehicleCommunications}
                    onChange={(e) => setVehicleCommunications(e.target.value)}
                    placeholder="VHF / Mobile / Satellite"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Vehicle Telephone No.</label>
                  <input
                    type="text"
                    value={communicationsTelephone}
                    onChange={(e) => setCommunicationsTelephone(e.target.value)}
                    placeholder="Driver No. or In-Car"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Radio Call Sign</label>
                  <input
                    type="text"
                    value={communicationsRadio}
                    onChange={(e) => setCommunicationsRadio(e.target.value)}
                    placeholder="N/A or Callsign"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Satellite Phone Number</label>
                  <input
                    type="text"
                    value={communicationsSatellite}
                    onChange={(e) => setCommunicationsSatellite(e.target.value)}
                    placeholder="+88216 XXXXXXXX"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-bold text-neutral-800">Vehicle Tracking Device Fitted?</span>
                    <span className="block text-[10px] text-neutral-400">N.B. Verify that the tracking unit is active & sending signals.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={trackingDeviceFitted}
                    onChange={(e) => setTrackingDeviceFitted(e.target.checked)}
                    className="w-4 h-4 text-amber-500 bg-neutral-50 border-neutral-300 rounded-sm focus:ring-amber-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Tracking Device Callsign</label>
                  <input
                    type="text"
                    disabled={!trackingDeviceFitted}
                    value={trackingDeviceCallsign}
                    onChange={(e) => setTrackingDeviceCallsign(e.target.value)}
                    placeholder="e.g. CORESAT-841"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 4: CHECK-IN SCHEDULE */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider border-b border-neutral-100 pb-1 flex items-center gap-1.5 font-mono">
                <Shield className="w-3.5 h-3.5 text-amber-500" />
                4. Mandatory Check-In Points Schedule
              </h4>
              <p className="text-[10px] text-neutral-400 leading-normal font-sans">
                Set checkpoints along the route where the driver or journey leader is strictly required to call the MSGP Security Command Center to confirm safety.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {checkInCalls.map((call, index) => (
                  <div key={index} className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 space-y-2">
                    <span className="block text-[10px] font-bold text-neutral-700">Check-In Point {index + 1}</span>
                    <div className="space-y-1">
                      <label className="block text-[8px] font-mono text-neutral-400 uppercase">Location / Route Marker</label>
                      <input
                        type="text"
                        value={call.location}
                        onChange={(e) => {
                          const updated = [...checkInCalls];
                          updated[index].location = e.target.value;
                          setCheckInCalls(updated);
                        }}
                        placeholder="Checkpoint Alpha"
                        className="w-full bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[8px] font-mono text-neutral-400 uppercase">Target Time of Call</label>
                      <input
                        type="text"
                        value={call.timeOfCall}
                        onChange={(e) => {
                          const updated = [...checkInCalls];
                          updated[index].timeOfCall = e.target.value;
                          setCheckInCalls(updated);
                        }}
                        placeholder="HH:MM (relative / absolute)"
                        className="w-full bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION 5: MISSION DESCRIPTION & INSTRUCTIONS */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider border-b border-neutral-100 pb-1 flex items-center gap-1.5 font-mono">
                <FileText className="w-3.5 h-3.5 text-amber-500" />
                5. Itinerary Description, Approvals & Safety Protocols
              </h4>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-neutral-500 uppercase">Mission Description (Itinerary outline, hotel details, etc.)</label>
                <textarea
                  required
                  rows={3}
                  value={missionDescription}
                  onChange={(e) => setMissionDescription(e.target.value)}
                  placeholder="Describe route, checkpoints, purpose of journey, overnight lodging if any..."
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg p-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-neutral-500 uppercase">Special Security Travel Instructions</label>
                <textarea
                  rows={2}
                  value={specialSecurityInstructions}
                  onChange={(e) => setSpecialSecurityInstructions(e.target.value)}
                  placeholder="Any custom routing, speed limits, armed escort protocols, curfew restrictions..."
                  className="w-full bg-neutral-50 border border-neutral-250 rounded-lg p-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Driver/Leader Printed Name (Signature representation)</label>
                  <input
                    type="text"
                    required
                    value={signatureDriverLeader}
                    onChange={(e) => setSignatureDriverLeader(e.target.value)}
                    placeholder="e.g. Hassan Ibrahim"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">HOD Approval Name / Title</label>
                  <input
                    type="text"
                    required
                    value={hodApprovalName}
                    onChange={(e) => setHODApprovalName(e.target.value)}
                    placeholder="e.g. Steven Vance (VP Ops)"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-neutral-500 uppercase">Security Manager Clearance Name</label>
                  <input
                    type="text"
                    required
                    value={routeClearanceApprovalName}
                    onChange={(e) => setRouteClearanceApprovalName(e.target.value)}
                    placeholder="e.g. MSGP Security Manager"
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

          </div>

          <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-200 flex justify-between items-center">
            <button
              type="button"
              onClick={() => setActiveSubTab('list')}
              className="bg-neutral-200 hover:bg-neutral-300 text-neutral-700 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-600 text-neutral-950 px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-3xs"
            >
              <Save className="w-4 h-4" />
              Save & Register JMP Form
            </button>
          </div>
        </form>
      )}

      {activeSubTab === 'print' && selectedPlan && (
        <div className="space-y-4">
          
          {/* Action header bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white border border-neutral-250 rounded-xl p-4 shadow-2xs no-print">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveSubTab('list')}
                className="p-1 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <span className="text-xs text-neutral-400 font-mono font-bold uppercase">Form Review</span>
                <h3 className="text-sm font-bold text-neutral-900 leading-tight">Print & Export Journey Management Form ({selectedPlan.id})</h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="bg-neutral-800 hover:bg-neutral-900 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shadow-3xs transition-colors"
              >
                <Printer className="w-4 h-4" />
                Print Form Document
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shadow-3xs transition-colors animate-pulse"
              >
                <FileDown className="w-4 h-4" />
                Export to PDF File
              </button>
            </div>
          </div>

          {/* Quick instructions block */}
          <div className="bg-amber-50/70 border border-amber-250 rounded-xl p-4 flex gap-3 text-xs text-amber-900 no-print max-w-4xl mx-auto shadow-2xs">
            <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-amber-950">How to Export or Save as a PDF File:</h4>
              <p className="leading-relaxed">
                To download this official form as a digital PDF file, click the <strong className="text-amber-950">"Export to PDF File"</strong> button above. When your browser's print preview window opens, change the <strong className="text-amber-950">Destination</strong> setting from your regular printer to <strong className="font-bold text-amber-950">"Save as PDF"</strong> (or "Microsoft Print to PDF"), then click Save to download it directly to your computer.
              </p>
              <div className="text-[11px] text-amber-800 font-medium pt-1">
                📌 <strong>Tip:</strong> In the print preview's "More Settings", enable <strong className="text-amber-950">Background Graphics</strong> to preserve the official colors, borders, and Lygend logo styling perfectly on the exported PDF.
              </div>
            </div>
          </div>

          {/* EXACT MATCH PDF REPLICA COMPONENT */}
          <div className="bg-white p-8 border border-neutral-350 shadow-md max-w-4xl mx-auto rounded-xs font-sans text-xs text-neutral-900 select-all print:border-0 print:shadow-none print:p-0 relative overflow-hidden">
            
            {/* Header Title Grid exactly as layout of pdf */}
            <div className="border border-neutral-900 p-4">
              <div className="grid grid-cols-12 items-center gap-4 border-b border-neutral-900 pb-4">
                
                {/* Lygend Logo column */}
                <div className="col-span-4 flex items-center justify-start">
                  <div className="flex flex-col gap-1">
                    <LygendLogo className="h-10 w-auto" textColorClass="text-neutral-950" />
                  </div>
                </div>

                {/* Company Title */}
                <div className="col-span-8 text-right space-y-0.5">
                  <h2 className="text-amber-600 font-extrabold text-base tracking-tight uppercase leading-none font-sans">
                    Meyas Sand Minerals Co. Ltd
                  </h2>
                  <h3 className="text-neutral-700 text-xs font-bold leading-none" dir="rtl">
                    شركة مياس ساند المعدنية المحدودة
                  </h3>
                  <p className="text-[10px] text-amber-500 font-bold leading-none font-mono">
                    Company Registration No. 41188
                  </p>
                </div>
              </div>

              {/* Document Title bar */}
              <div className="text-center py-2 bg-amber-50/20 my-2">
                <h1 className="text-amber-600 font-extrabold text-base tracking-wide uppercase font-sans">
                  Journey Management Form
                </h1>
              </div>

              {/* Lead policy instruction callout box */}
              <div className="border border-neutral-300 p-2.5 text-[9.5px] leading-relaxed text-neutral-700 bg-neutral-50/50 mb-3 font-sans">
                For departure from the MSGP site, this form must be completed by the Journey Leader or delegate and approved by the MSGP security team at least 24 hours before departure. It should be sent electronically to security and the camp manager at MSGP for departure from Atbara.
              </div>

              {/* TABLE GRID SYSTEM EXACT REPLICA OF THE IMAGE */}
              <div className="border border-neutral-900 divide-y divide-neutral-900">
                
                {/* Date / Duration Row */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Date of Journey</div>
                  <div className="col-span-3 p-1.5">{selectedPlan.dateOfJourney || 'N/A'}</div>
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Duration of Mission: Days</div>
                  <div className="col-span-3 p-1.5 font-mono font-bold">{selectedPlan.durationOfMission || '1'}</div>
                </div>

                {/* Mission Type */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Activity / Mission Type</div>
                  <div className="col-span-9 p-1.5 font-semibold text-neutral-800">{selectedPlan.activityMissionType || 'N/A'}</div>
                </div>

                {/* Driver / Phone */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Driver Name & ID number</div>
                  <div className="col-span-5 p-1.5">{selectedPlan.driverNameId || 'N/A'}</div>
                  <div className="col-span-1.5 p-1.5 font-bold bg-neutral-100/50 flex items-center">Telephone Number</div>
                  <div className="col-span-2.5 p-1.5">{selectedPlan.telephoneNumber || 'N/A'}</div>
                </div>

                {/* Journey Leader */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Journey Leader (if different)</div>
                  <div className="col-span-9 p-1.5">{selectedPlan.journeyLeader || 'Same as Driver'}</div>
                </div>

                {/* Escort Required */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900 items-center">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">GSF Escort Required?</div>
                  <div className="col-span-5 p-1.5 flex gap-4">
                    <span className="flex items-center gap-1">
                      <span className="w-3.5 h-3.5 border border-neutral-900 flex items-center justify-center font-mono text-[9px] font-bold">
                        {selectedPlan.gsfEscortRequired ? '☒' : '☐'}
                      </span> YES
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3.5 h-3.5 border border-neutral-900 flex items-center justify-center font-mono text-[9px] font-bold">
                        {!selectedPlan.gsfEscortRequired ? '☒' : '☐'}
                      </span> NO
                    </span>
                  </div>
                  <div className="col-span-1.5 p-1.5 font-bold bg-neutral-100/50">Escort Destination</div>
                  <div className="col-span-2.5 p-1.5 font-semibold text-neutral-800">{selectedPlan.gsfEscortRequired ? selectedPlan.escortDestination : 'N/A'}</div>
                </div>

                {/* Passenger header bar */}
                <div className="bg-neutral-950 text-white font-bold p-1 px-2 uppercase text-[9px] tracking-wider">
                  Passenger Details (If the number exceeds spaces, then attach extra pages or attach the manifest)
                </div>

                {/* Passengers header column tags */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900 font-bold bg-neutral-100 text-[10px]">
                  <div className="col-span-5 p-1.5">Name & ID number</div>
                  <div className="col-span-4 p-1.5">Company/Function</div>
                  <div className="col-span-3 p-1.5">Mobile Telephone No. (If available)</div>
                </div>

                {/* 3 Passenger rows strictly */}
                {Array.from({ length: 3 }).map((_, idx) => {
                  const pass = selectedPlan.passengers[idx] || { nameId: '', companyFunction: '', mobilePhone: '' };
                  return (
                    <div key={idx} className="grid grid-cols-12 divide-x divide-neutral-900 text-[10px]">
                      <div className="col-span-5 p-1.5 min-h-7">{pass.nameId || ''}</div>
                      <div className="col-span-4 p-1.5 min-h-7">{pass.companyFunction || ''}</div>
                      <div className="col-span-3 p-1.5 min-h-7 font-mono">{pass.mobilePhone || ''}</div>
                    </div>
                  );
                })}

                {/* Departure & expected Arrival dates */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Date & time of departure from MSGP</div>
                  <div className="col-span-3 p-1.5 font-mono">{selectedPlan.departureDateTime ? new Date(selectedPlan.departureDateTime).toLocaleString() : 'N/A'}</div>
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Date & expected time of Arrival</div>
                  <div className="col-span-3 p-1.5 font-mono">{selectedPlan.arrivalDateTime ? new Date(selectedPlan.arrivalDateTime).toLocaleString() : 'N/A'}</div>
                </div>

                {/* Vehicle details */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Vehicle details-LV Number</div>
                  <div className="col-span-9 p-1.5 font-mono font-bold text-neutral-800">{selectedPlan.vehicleDetails || 'N/A'}</div>
                </div>

                {/* Vehicle communications */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Vehicle Communications (Inc. numbers)</div>
                  <div className="col-span-9 p-0 grid grid-cols-3 divide-x divide-neutral-900">
                    <div className="p-1.5">Telephone No: <strong className="font-mono">{selectedPlan.communicationsTelephone || 'N/A'}</strong></div>
                    <div className="p-1.5">Radio Call Sign: <strong className="font-mono">{selectedPlan.communicationsRadio || 'N/A'}</strong></div>
                    <div className="p-1.5">Satellite Telephone: <strong className="font-mono">{selectedPlan.communicationsSatellite || 'N/A'}</strong></div>
                  </div>
                </div>

                {/* Vehicle Tracker Fitted check */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900 items-center">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Vehicle Tracking Device Fitted</div>
                  <div className="col-span-4 p-1.5 flex gap-4">
                    <span className="flex items-center gap-1 font-sans">
                      <span className="w-3.5 h-3.5 border border-neutral-900 flex items-center justify-center font-mono text-[9px] font-bold">
                        {selectedPlan.trackingDeviceFitted ? '☒' : '☐'}
                      </span> YES
                    </span>
                    <span className="flex items-center gap-1 font-sans">
                      <span className="w-3.5 h-3.5 border border-neutral-900 flex items-center justify-center font-mono text-[9px] font-bold">
                        {!selectedPlan.trackingDeviceFitted ? '☒' : '☐'}
                      </span> NO
                    </span>
                  </div>
                  <div className="col-span-5 p-1.5 text-amber-600 font-bold text-[10px] bg-amber-50/25">
                    N.B. Check the tracker is reporting before departure
                  </div>
                </div>

                {/* Tracker Device Callsign */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-3 p-1.5 font-bold bg-neutral-100/50">Tracking Device Callsign</div>
                  <div className="col-span-9 p-1.5 font-mono">{selectedPlan.trackingDeviceCallsign || 'N/A'}</div>
                </div>

                {/* Checkin call to MSGP Security Team title header */}
                <div className="bg-neutral-950 text-white font-bold p-1 px-2 uppercase text-[9px] tracking-wider">
                  Check-in Call to MSGP Security Team (As dictated in the Journey management plan)
                </div>

                {/* Checkin columns header */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900 font-bold bg-neutral-100 text-[9px] text-center uppercase">
                  <div className="col-span-3 p-1">Location</div>
                  <div className="col-span-3 p-1">Time of call</div>
                  <div className="col-span-3 p-1">Location</div>
                  <div className="col-span-3 p-1">Time of call</div>
                </div>

                {/* Check-ins schedule table (3 rows matching template layout) */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900 text-[10px]">
                  <div className="col-span-3 p-1.5 min-h-6">{selectedPlan.checkInCalls[0]?.location || ''}</div>
                  <div className="col-span-3 p-1.5 min-h-6 font-mono text-center">{selectedPlan.checkInCalls[0]?.timeOfCall || ''}</div>
                  <div className="col-span-3 p-1.5 min-h-6">{selectedPlan.checkInCalls[1]?.location || ''}</div>
                  <div className="col-span-3 p-1.5 min-h-6 font-mono text-center">{selectedPlan.checkInCalls[1]?.timeOfCall || ''}</div>
                </div>
                <div className="grid grid-cols-12 divide-x divide-neutral-900 text-[10px]">
                  <div className="col-span-3 p-1.5 min-h-6">{selectedPlan.checkInCalls[2]?.location || ''}</div>
                  <div className="col-span-3 p-1.5 min-h-6 font-mono text-center">{selectedPlan.checkInCalls[2]?.timeOfCall || ''}</div>
                  <div className="col-span-3 p-1.5 min-h-6"></div>
                  <div className="col-span-3 p-1.5 min-h-6 font-mono text-center"></div>
                </div>

                {/* Mission description header bar */}
                <div className="bg-neutral-950 text-white font-bold p-1 px-2 uppercase text-[9px] tracking-wider">
                  Mission description (Outline of itinerary, hotel details – use additional pages if necessary)
                </div>

                {/* Mission description content */}
                <div className="p-3 min-h-16 text-neutral-800 leading-relaxed text-[10px] whitespace-pre-line bg-neutral-50/10">
                  {selectedPlan.missionDescription || 'N/A'}
                </div>

                {/* Approvals and Signatures layout exactly as template */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-6 p-2.5 space-y-4">
                    <span className="block font-bold text-neutral-800 bg-neutral-100/50 p-1 -m-2.5 border-b border-neutral-900 uppercase text-[9px]">Name and Signature Driver/Journey Leader</span>
                    <div className="pt-3 font-semibold text-neutral-700 italic border-t border-dashed border-neutral-300 w-11/12 mt-4 text-center">
                      Digitally signed: {selectedPlan.signatureDriverLeader || 'Pending'}
                    </div>
                  </div>
                  <div className="col-span-6 p-2.5 space-y-4">
                    <span className="block font-bold text-neutral-800 bg-neutral-100/50 p-1 -m-2.5 border-b border-neutral-900 uppercase text-[9px]">HOD Journey Approval: (Name and Signature)</span>
                    <div className="pt-3 font-semibold text-neutral-700 italic border-t border-dashed border-neutral-300 w-11/12 mt-4 text-center">
                      Approved by: {selectedPlan.hodApprovalName || 'Pending / Under Review'}
                    </div>
                  </div>
                </div>

                {/* Route clearance approval row */}
                <div className="grid grid-cols-12 divide-x divide-neutral-900">
                  <div className="col-span-6 p-2.5 space-y-4">
                    <span className="block font-bold text-neutral-800 bg-neutral-100/50 p-1 -m-2.5 border-b border-neutral-900 uppercase text-[9px]">Security Route Clearance Check & Approval</span>
                    <div className="text-[10px] space-y-1 mt-1">
                      <p><strong>Cleared By:</strong> {selectedPlan.routeClearanceApprovalName || 'Pending Security Check'}</p>
                      <p><strong>Egress Status:</strong> <span className={selectedPlan.status === 'Approved' ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>{selectedPlan.status}</span></p>
                    </div>
                    <div className="pt-2 font-mono text-[9px] text-neutral-400">
                      MSGP security clearance signature stamp
                    </div>
                  </div>
                  <div className="col-span-6 p-2.5 space-y-2">
                    <span className="block font-bold text-neutral-800 bg-neutral-100/50 p-1 -m-2.5 border-b border-neutral-900 uppercase text-[9px]">Any Special Security Travel Instructions</span>
                    <p className="text-[9.5px] leading-relaxed text-red-700 font-bold pt-2 italic">
                      {selectedPlan.specialSecurityInstructions || 'No custom instruction flags assigned. Default high-alert defensive road regulations apply.'}
                    </p>
                  </div>
                </div>

              </div>

              {/* Exact metadata footer from template */}
              <div className="mt-4 pt-1 border-t border-neutral-300 grid grid-cols-12 gap-1 text-[8.5px] font-mono text-neutral-500 uppercase">
                <div className="col-span-12 text-center font-bold tracking-wider mb-1 text-neutral-600 font-sans text-[9px]">
                  Document uncontrolled when printed
                </div>
                <div className="col-span-5 border-r border-neutral-300 pr-2">
                  Document Owner: <strong className="text-neutral-700">MSGP Security Manager</strong>
                </div>
                <div className="col-span-7 pl-2">
                  Authorised By: <strong className="text-neutral-700">Site Manager</strong>
                </div>
                <div className="col-span-4 border-r border-neutral-300 pr-2 mt-1">
                  Doc. ID: <span className="font-bold text-neutral-700">MSGP-SEC-FRM-031</span>
                </div>
                <div className="col-span-1 border-r border-neutral-300 text-center mt-1">
                  Ver: <span className="font-bold text-neutral-700">1</span>
                </div>
                <div className="col-span-3 border-r border-neutral-300 text-center mt-1">
                  Issued: <span className="font-bold text-neutral-700">24/11/2122</span>
                </div>
                <div className="col-span-4 pl-2 mt-1 flex justify-between">
                  <span>Printed: <span className="font-bold text-neutral-700">{formatPcTime(pcTime).split(' ')[0]}</span></span>
                  <span className="font-bold">Page 1 of 1</span>
                </div>
              </div>

            </div>

          </div>
          
          {/* Custom style injection for page print formatting */}
          <style dangerouslySetInnerHTML={{ __html: `
            @page {
              size: A4 portrait;
              margin: 10mm 12mm 10mm 12mm;
            }
            @media print {
              html, body {
                width: 210mm;
                background-color: #ffffff !important;
                margin: 0 !important;
                padding: 0 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              body * {
                visibility: hidden;
              }
              .no-print, .no-print * {
                display: none !important;
                visibility: hidden !important;
              }
              .print\\:border-0 {
                border: 0 !important;
              }
              .print\\:shadow-none {
                box-shadow: none !important;
              }
              .print\\:p-0 {
                padding: 0 !important;
              }
              .select-all {
                visibility: visible !important;
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 186mm !important; /* A4 width 210mm - 24mm margins */
                max-width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                border: none !important;
                box-shadow: none !important;
                background-color: #ffffff !important;
              }
              .select-all * {
                visibility: visible !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
            }
          `}} />

        </div>
      )}

    </div>
  );
}
