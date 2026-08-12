import React, { useState, useEffect } from 'react';
import { LeaveRequest, AppNotification, UserRole, RequestStatus, EditLog } from './types';
import BakshatzForm from './components/BakshatzForm';
import CommanderDashboard from './components/CommanderDashboard';
import AppendixAPrint from './components/AppendixAPrint';
import NotificationCenter from './components/NotificationCenter';
import LoginGateway from './components/LoginGateway';
import { 
  FileText, ShieldCheck, User, Users, Bell, 
  Clock, CheckCircle, XCircle, ChevronDown, Check,
  AlertTriangle, RefreshCw, Layers, CheckCircle2, Calendar, ExternalLink
} from 'lucide-react';
import { generateGoogleCalendarUrl } from './utils/googleCalendar';

// Seed data to make the app interactive on first load
const SEED_REQUESTS: LeaveRequest[] = [];

const SEED_NOTIFICATIONS: AppNotification[] = [];

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('he-IL');
};

const formatDateTime = (dateTimeStr: string) => {
  if (!dateTimeStr) return '';
  return new Date(dateTimeStr).toLocaleString('he-IL', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
};

export default function App() {
  // Authentication & Role State
  const [role, setRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem('bakshatz_role');
    return (saved as UserRole) || null;
  });
  const [activeTraineeId, setActiveTraineeId] = useState<string>(() => {
    return localStorage.getItem('bakshatz_active_trainee_id') || '';
  });
  const [currentTrainee, setCurrentTrainee] = useState<{
    personalNumber: string;
    fullName: string;
    courseNumber: string;
    firstName: string;
    lastName: string;
  } | null>(() => {
    const saved = localStorage.getItem('bakshatz_current_trainee');
    return saved ? JSON.parse(saved) : null;
  });
  
  // App Core States
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [deletedRequests, setDeletedRequests] = useState<LeaveRequest[]>([]);
  const [editLogs, setEditLogs] = useState<EditLog[]>([]);
  
  // Navigation & View States
  const [traineeTab, setTraineeTab] = useState<'submit' | 'history'>('submit');
  const [selectedPrintRequest, setSelectedPrintRequest] = useState<LeaveRequest | null>(null);
  const [submittedSuccessRequest, setSubmittedSuccessRequest] = useState<LeaveRequest | null>(null);
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);

  // Auth session helpers
  const loginAsTrainee = (personalNumber: string, fullName: string, courseNumber: string) => {
    const trimmedName = fullName.trim();
    const parts = trimmedName.split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || 'ישראלי';
    const traineeData = { personalNumber, fullName: trimmedName, courseNumber, firstName, lastName };
    
    setCurrentTrainee(traineeData);
    setActiveTraineeId(personalNumber);
    setRole('trainee');
    setTraineeTab('submit');

    localStorage.setItem('bakshatz_role', 'trainee');
    localStorage.setItem('bakshatz_active_trainee_id', personalNumber);
    localStorage.setItem('bakshatz_current_trainee', JSON.stringify(traineeData));
  };

  const loginAsCommander = () => {
    setRole('commander');
    localStorage.setItem('bakshatz_role', 'commander');
  };

  const handleLogout = () => {
    setRole(null);
    setCurrentTrainee(null);
    setActiveTraineeId('');
    localStorage.removeItem('bakshatz_role');
    localStorage.removeItem('bakshatz_active_trainee_id');
    localStorage.removeItem('bakshatz_current_trainee');
  };

  // Load data from localStorage or seed
  useEffect(() => {
    const localRequests = localStorage.getItem('bakshatz_requests');
    const localNotifs = localStorage.getItem('bakshatz_notifications');
    const localDeleted = localStorage.getItem('bakshatz_deleted_requests');
    const localEditLogs = localStorage.getItem('bakshatz_edit_logs');
    
    // To ensure the app is fully clean and ready for distribution,
    // if we detect any legacy seeded requests, we clear everything including login session.
    const hasLegacySeed = localRequests && JSON.parse(localRequests).some((r: any) => ['req-1', 'req-2', 'req-3'].includes(r.id));
    
    if (hasLegacySeed) {
      localStorage.clear(); // Complete fresh start for distribution
      setRequests([]);
      setNotifications([]);
      setDeletedRequests([]);
      setEditLogs([]);
      setRole(null);
      setCurrentTrainee(null);
      setActiveTraineeId('');
    } else {
      if (localRequests) {
        setRequests(JSON.parse(localRequests));
      } else {
        setRequests([]);
        localStorage.setItem('bakshatz_requests', JSON.stringify([]));
      }

      if (localNotifs) {
        setNotifications(JSON.parse(localNotifs));
      } else {
        setNotifications([]);
        localStorage.setItem('bakshatz_notifications', JSON.stringify([]));
      }

      if (localDeleted) {
        setDeletedRequests(JSON.parse(localDeleted));
      } else {
        setDeletedRequests([]);
        localStorage.setItem('bakshatz_deleted_requests', JSON.stringify([]));
      }

      if (localEditLogs) {
        setEditLogs(JSON.parse(localEditLogs));
      } else {
        setEditLogs([]);
        localStorage.setItem('bakshatz_edit_logs', JSON.stringify([]));
      }
    }
  }, []);

  // Sync state helpers
  const saveRequests = (newRequests: LeaveRequest[]) => {
    setRequests(newRequests);
    localStorage.setItem('bakshatz_requests', JSON.stringify(newRequests));
  };

  const saveNotifications = (newNotifs: AppNotification[]) => {
    setNotifications(newNotifs);
    localStorage.setItem('bakshatz_notifications', JSON.stringify(newNotifs));
  };

  const saveDeletedRequests = (newDeleted: LeaveRequest[]) => {
    setDeletedRequests(newDeleted);
    localStorage.setItem('bakshatz_deleted_requests', JSON.stringify(newDeleted));
  };

  const saveEditLogs = (newLogs: EditLog[]) => {
    setEditLogs(newLogs);
    localStorage.setItem('bakshatz_edit_logs', JSON.stringify(newLogs));
  };

  // 1. Submit request handler (Trainee)
  const handleRequestSubmit = (formData: Omit<LeaveRequest, 'id' | 'createdAt' | 'status'>) => {
    const newRequest: LeaveRequest = {
      ...formData,
      id: `req-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    const updatedRequests = [newRequest, ...requests];
    saveRequests(updatedRequests);

    // Add notification about new request submission
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      requestId: newRequest.id,
      title: 'הוגשה בקשת יציאה חדשה',
      message: `חניך ${newRequest.firstName} ${newRequest.lastName} (מ"א ${newRequest.personalNumber}) הגיש בקש"צ חדש ליעד ${newRequest.location}.`,
      type: 'info',
      createdAt: new Date().toISOString(),
      isRead: false
    };
    saveNotifications([newNotif, ...notifications]);

    // Update active view to history to see status and trigger prominent success modal
    setSubmittedSuccessRequest(newRequest);
    setTraineeTab('history');
    setActiveTraineeId(newRequest.personalNumber); // Auto filter view to this trainee
  };

  // 2. Commander Decision Handler
  const handleCommanderDecision = (
    requestId: string,
    decision: {
      status: RequestStatus;
      commanderComments: string;
      commanderSignature: string;
      conditions?: string;
      rejectionReason?: string;
      deputyComments?: string;
      deputySignature?: string;
    }
  ) => {
    const targetReq = requests.find(r => r.id === requestId);
    if (!targetReq) return;

    const updatedRequests = requests.map((req) => {
      if (req.id === requestId) {
        return {
          ...req,
          status: decision.status,
          commanderComments: decision.commanderComments,
          commanderSignature: decision.commanderSignature,
          commanderSignDate: new Date().toISOString(),
          conditions: decision.conditions,
          rejectionReason: decision.rejectionReason,
          deputyComments: decision.deputyComments,
          deputySignature: decision.deputySignature,
          deputySignDate: decision.deputyComments || decision.deputySignature ? new Date().toISOString() : undefined,
        };
      }
      return req;
    });

    saveRequests(updatedRequests);

    // Create Notification for the Trainee
    let statusText = decision.status === 'approved' ? 'אושר' : 'נדחה';
    let detailText = decision.status === 'approved' 
      ? (decision.conditions ? `אושר עם תנאי: ${decision.conditions}` : 'אושר באופן מלא!')
      : `נדחה. סיבה: ${decision.rejectionReason}`;

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      requestId,
      title: `עדכון סטטוס בקש"צ - ${statusText}`,
      message: `הבקש"צ של ${targetReq.firstName} ${targetReq.lastName} ל${targetReq.location} ${statusText} על ידי מפקד הקורס. ${detailText}`,
      type: decision.status === 'approved' ? 'success' : 'error',
      createdAt: new Date().toISOString(),
      isRead: false,
    };

    saveNotifications([newNotif, ...notifications]);
  };

  // 3. Delete Request Handler
  const handleDeleteRequest = (requestId: string) => {
    const target = requests.find(r => r.id === requestId);
    if (!target) return;

    // Remove from active list
    const updatedRequests = requests.filter(r => r.id !== requestId);
    saveRequests(updatedRequests);

    // Add to deleted list
    const updatedDeleted = [target, ...deletedRequests];
    saveDeletedRequests(updatedDeleted);

    // Create system notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      requestId: target.id,
      title: 'בקש"צ הועבר לארכיון',
      message: `הבקש"צ של ${target.firstName} ${target.lastName} נמחק והועבר לסל המחזור.`,
      type: 'info',
      createdAt: new Date().toISOString(),
      isRead: false
    };
    saveNotifications([newNotif, ...notifications]);
  };

  // 4. Restore Request Handler
  const handleRestoreRequest = (requestId: string) => {
    const target = deletedRequests.find(r => r.id === requestId);
    if (!target) return;

    // Remove from deleted list
    const updatedDeleted = deletedRequests.filter(r => r.id !== requestId);
    saveDeletedRequests(updatedDeleted);

    // Add back to active list
    const updatedRequests = [target, ...requests];
    saveRequests(updatedRequests);

    // Create system notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      requestId: target.id,
      title: 'בקש"צ שוחזר',
      message: `הבקש"צ של ${target.firstName} ${target.lastName} שוחזר בהצלחה.`,
      type: 'success',
      createdAt: new Date().toISOString(),
      isRead: false
    };
    saveNotifications([newNotif, ...notifications]);
  };

  // 5. Edit Request Handler with full auditing log
  const handleEditRequest = (requestId: string, updatedFields: Partial<LeaveRequest>) => {
    const target = requests.find(r => r.id === requestId);
    if (!target) return;

    const changes: { field: string; fieldLabel: string; oldValue: string; newValue: string }[] = [];
    const fieldLabels: Record<string, string> = {
      firstName: 'שם פרטי',
      lastName: 'שם משפחה',
      personalNumber: 'מספר אישי',
      residence: 'מקום מגורים',
      departureTime: 'זמן יציאה',
      returnTime: 'זמן חזרה',
      location: 'מיקום/יעד',
      reason: 'סיבת יציאה מפורטת',
    };

    Object.keys(updatedFields).forEach((key) => {
      const field = key as keyof LeaveRequest;
      const oldVal = String(target[field] || '');
      const newVal = String(updatedFields[field] || '');
      if (oldVal !== newVal) {
        changes.push({
          field: key,
          fieldLabel: fieldLabels[key] || key,
          oldValue: oldVal,
          newValue: newVal
        });
      }
    });

    if (changes.length === 0) return;

    const newLog: EditLog = {
      id: `log-${Date.now()}`,
      requestId,
      traineeName: `${target.firstName} ${target.lastName}`,
      personalNumber: target.personalNumber,
      editedAt: new Date().toISOString(),
      changes
    };

    saveEditLogs([newLog, ...editLogs]);

    const updatedRequests = requests.map((req) => {
      if (req.id === requestId) {
        return { ...req, ...updatedFields };
      }
      return req;
    });
    saveRequests(updatedRequests);

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      requestId: target.id,
      title: 'בקש"צ עודכן על ידי מפקד',
      message: `עודכנו ${changes.length} שדות בבקש"צ של ${target.firstName} ${target.lastName}.`,
      type: 'info',
      createdAt: new Date().toISOString(),
      isRead: false
    };
    saveNotifications([newNotif, ...notifications]);
  };

  // Notification methods
  const handleMarkAsRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
    saveNotifications(updated);
  };

  const handleClearAllNotifs = () => {
    saveNotifications([]);
  };

  const handleNotificationClick = (requestId: string) => {
    const req = requests.find(r => r.id === requestId);
    if (req) {
      if (role === 'commander') {
        // Just let them view in dashboard
      } else {
        setTraineeTab('history');
        setActiveTraineeId(req.personalNumber);
      }
    }
    setIsNotifDropdownOpen(false);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Filter requests for the trainee view (either default Aviv Levy or current newly submitted)
  const traineeRequests = requests.filter(r => r.personalNumber === activeTraineeId);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-right relative pb-16 antialiased">
      {/* Navigation Top Bar (no-print) */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-40 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="w-10 h-10 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center p-1.5 shadow-inner">
              <svg className="w-full h-full text-blue-400" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8">
                <circle cx="50" cy="50" r="40" strokeDasharray="3 3" />
                <path d="M50 15 L50 85 M15 50 L85 50" />
                <polygon points="50,10 55,30 45,30" fill="currentColor" />
                <circle cx="50" cy="50" r="10" fill="currentColor" />
              </svg>
            </div>
            
            {/* Titles */}
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-blue-400 underline decoration-2 underline-offset-4">מערכת בקש"צ</h1>
              <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-widest font-semibold">ניהול יציאות חניכים</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {role && (
              <>
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    onClick={() => setIsNotifDropdownOpen(!isNotifDropdownOpen)}
                    className="p-2 bg-slate-800 hover:bg-slate-750 hover:text-white rounded-xl text-slate-300 transition-all cursor-pointer relative border border-slate-700"
                    title="התראות"
                    id="header-notif-bell"
                  >
                    <Bell className="w-4.5 h-4.5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 bg-red-500 text-white text-[8px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown Panel */}
                  {isNotifDropdownOpen && (
                    <div className="absolute left-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 text-right">
                      <NotificationCenter
                        notifications={notifications}
                        onMarkAsRead={handleMarkAsRead}
                        onClearAll={handleClearAllNotifs}
                        onNotificationClick={handleNotificationClick}
                      />
                    </div>
                  )}
                </div>

                {/* Session status & Logout */}
                <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 px-3.5 py-1.5 rounded-xl">
                  {role === 'trainee' ? (
                    <div className="text-right hidden sm:block">
                      <span className="text-xs font-extrabold block text-blue-400">{currentTrainee?.fullName}</span>
                      <span className="text-[10px] text-slate-400 block font-bold">חניך קורס {currentTrainee?.courseNumber} | מ"א {currentTrainee?.personalNumber}</span>
                    </div>
                  ) : (
                    <div className="text-right hidden sm:block">
                      <span className="text-[10px] text-slate-400 block font-bold">מפקד קורס ביסל"ט</span>
                    </div>
                  )}

                  <button
                    onClick={handleLogout}
                    className="bg-slate-700 hover:bg-rose-600 hover:text-white transition-all text-slate-300 p-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer border border-transparent hover:border-rose-500/30"
                    title="התנתק מהמערכת"
                    id="header-logout-btn"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                    </svg>
                    <span className="text-[11px] font-bold hidden xs:inline">התנתק</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full relative">
        {selectedPrintRequest ? (
          /* Render Printable full paper view */
          <AppendixAPrint 
            request={selectedPrintRequest} 
            onBack={() => setSelectedPrintRequest(null)} 
          />
        ) : !role ? (
          /* Render beautiful authentic Login Gateway */
          <LoginGateway onTraineeLogin={loginAsTrainee} onCommanderLogin={loginAsCommander} />
        ) : (
          /* Main Tab Views depending on role */
          <div className="space-y-6">
            
            {/* Trainee Mode Layout */}
            {role === 'trainee' && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                
                {/* Trainee Navigation / Status sidebar */}
                <div className="lg:col-span-1 space-y-4 no-print">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                      <div className="p-2 bg-blue-600/10 rounded-lg text-blue-600">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 font-bold block">מצב חיבור</span>
                        <span className="font-extrabold text-sm text-slate-800">פורטל חניכים - ביסל"ט</span>
                      </div>
                    </div>

                    {/* Active Trainee Details Display */}
                    <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-xs space-y-1">
                      <div className="text-slate-400 font-bold">חניך מחובר:</div>
                      <div className="font-extrabold text-slate-800 text-sm">{currentTrainee?.fullName}</div>
                      <div className="text-slate-500 font-mono font-semibold">מ"א: {currentTrainee?.personalNumber}</div>
                      <div className="text-slate-500 font-semibold">מחזור: קורס {currentTrainee?.courseNumber}</div>
                    </div>

                    {/* Navigation Buttons inside sidebar */}
                    <div className="flex flex-col gap-1.5 pt-2">
                      <button
                        onClick={() => setTraineeTab('submit')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-right cursor-pointer border ${traineeTab === 'submit' ? 'bg-blue-600/10 text-blue-700 border-blue-500/20' : 'text-slate-600 hover:bg-slate-50 border-transparent'}`}
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        הגשת בקש"צ חדש
                      </button>
                      <button
                        onClick={() => setTraineeTab('history')}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-right cursor-pointer border ${traineeTab === 'history' ? 'bg-blue-600/10 text-blue-700 border-blue-500/20' : 'text-slate-600 hover:bg-slate-50 border-transparent'}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Clock className="w-4 h-4 shrink-0" />
                          <span>בקשות היציאה שלי</span>
                        </div>
                        <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-md">
                          {traineeRequests.length}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Help Center Card */}
                  <div className="bg-slate-900 text-slate-200 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <h5 className="font-bold text-xs flex items-center gap-1.5 text-blue-400">
                      <ShieldCheck className="w-4 h-4" />
                      נוהלי הגשת בקש"צ
                    </h5>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      כל בקשת חניך צריכה להיות מוגשת מראש. עליך לרשום בכתב יד את כל פרטי הבקש"צ על גבי דף הנייר שסופק לך, לחתום עליו ולצלם אותו להעלאה. המפקדים יבדקו בקשות מנומקות ותקניות בלבד.
                    </p>
                  </div>
                </div>

                {/* Trainee Content view column */}
                <div className="lg:col-span-3">
                  {traineeTab === 'submit' ? (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-xl font-extrabold text-slate-800">הגשת בקשת חופשה / יציאה (בקש"צ)</h2>
                        <p className="text-xs text-slate-500">מילוי פרטי הבקשה והעלאת צילום הדף המקורי לאישור המפקדים</p>
                      </div>
                      
                      <BakshatzForm onSubmit={handleRequestSubmit} initialValues={currentTrainee || undefined} />
                    </div>
                  ) : (
                    /* History View */
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-xl font-extrabold text-slate-800">בקשות היציאה שלי (מעקב וסטטוס)</h2>
                        <p className="text-xs text-slate-500">עקוב אחר עדכונים, תנאים או סיבות דחייה של מפקדי הקורס</p>
                      </div>

                      {traineeRequests.length === 0 ? (
                        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
                          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                          <span className="font-bold text-sm block mb-1">לא נמצאו בקש"צים עבורך</span>
                          <span className="text-xs block mb-4">טרם הגשת בקשות חופשה באמצעות המערכת.</span>
                          <button
                            onClick={() => setTraineeTab('submit')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md shadow-blue-100 cursor-pointer"
                          >
                            מלא טופס בקשה ראשון
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {traineeRequests.map((req) => (
                            <div 
                              key={req.id} 
                              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-xs transition-shadow"
                            >
                              {/* Request header with status badge */}
                              <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                                <div className="space-y-1">
                                  <span className="text-xs text-slate-400 font-bold block">תאריך הגשה: {formatDate(req.createdAt)}</span>
                                  <span className="font-extrabold text-slate-800 text-sm">אל: {req.to}</span>
                                </div>

                                <div className="flex items-center gap-2">
                                  {req.status === 'pending' && (
                                    <span className="bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" /> ממתין להחלטה
                                    </span>
                                  )}
                                  {req.status === 'approved' && (
                                    <div className="flex items-center gap-2">
                                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                        <Check className="w-3.5 h-3.5" /> אושר על ידי המפקד
                                      </span>
                                      <a
                                        href={generateGoogleCalendarUrl(req)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                                        title="סנכרן ל-Google Calendar עם תזכורות"
                                      >
                                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                                        סנכרן ליומן גוגל
                                      </a>
                                    </div>
                                  )}
                                  {req.status === 'rejected' && (
                                    <span className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                      <XCircle className="w-3.5 h-3.5" /> נדחה על ידי המפקד
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Request Body Info */}
                              <div className="p-5 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold bg-slate-50 p-3 rounded-xl border border-slate-100">
                                  <div>
                                    <span className="text-slate-400 block mb-0.5">מועד יציאה:</span>
                                    <span className="text-slate-800 font-bold font-mono">{formatDateTime(req.departureTime)}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-400 block mb-0.5">מועד חזרה:</span>
                                    <span className="text-slate-800 font-bold font-mono">{formatDateTime(req.returnTime)}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-400 block mb-0.5">מיקום / יעד:</span>
                                    <span className="text-slate-800 font-bold">{req.location}</span>
                                  </div>
                                </div>

                                <div className="space-y-1 text-sm">
                                  <span className="text-xs font-bold text-slate-500 block">סיבה לבקשה:</span>
                                  <div className="text-slate-700 whitespace-pre-wrap leading-relaxed font-medium bg-slate-50/30 p-3 rounded-xl border border-slate-100">
                                    {req.reason}
                                  </div>
                                </div>

                                {/* Commander feedback / conditions / rejection reason */}
                                {req.status === 'approved' && req.conditions && (
                                  <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl space-y-1.5">
                                    <div className="flex items-center gap-1.5 font-bold text-xs">
                                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                                      <span>התניות ותנאים לאישור הבקש"צ:</span>
                                    </div>
                                    <p className="text-xs font-semibold leading-relaxed pr-5">{req.conditions}</p>
                                  </div>
                                )}

                                {req.status === 'rejected' && req.rejectionReason && (
                                  <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl space-y-1.5">
                                    <div className="flex items-center gap-1.5 font-bold text-xs">
                                      <XCircle className="w-4 h-4 text-rose-500" />
                                      <span>סיבת הדחייה הרשמית:</span>
                                    </div>
                                    <p className="text-xs font-semibold leading-relaxed pr-5">{req.rejectionReason}</p>
                                  </div>
                                )}

                                {req.commanderComments && (
                                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 space-y-1.5">
                                    <span className="font-bold text-xs text-slate-600 block">הערות מפקד הקורס (סגן ניתאי):</span>
                                    <p className="text-xs leading-relaxed font-medium">{req.commanderComments}</p>
                                  </div>
                                )}

                                {/* Attached Files preview */}
                                {req.attachedFiles && req.attachedFiles.length > 0 && (
                                  <div className="space-y-1.5">
                                    <span className="text-[11px] font-bold text-slate-400 block">קבצים שצורפו לבקשה:</span>
                                    <div className="flex flex-wrap gap-2">
                                      {req.attachedFiles.map((f, idx) => (
                                        <div key={idx} className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1 text-xs">
                                          <FileText className="w-3.5 h-3.5 text-slate-500" />
                                          <span className="font-semibold text-slate-700 text-[10px]">{f.name}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Footer Action */}
                              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-left">
                                <span className="text-[10px] text-slate-400 font-semibold font-mono">מזהה בקש"צ: {req.id}</span>
                                <span className="text-[10px] text-slate-400 font-bold">ביסל"ט קורס {req.courseNumber || '1807/1805'}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Commander Mode Layout */}
            {role === 'commander' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-800">לוח בקרה ניהולי - מפקד ביסל"ט</h2>
                    <p className="text-xs text-slate-500">טיפול בבקשות יציאה, מילוי הערות מפקד וקבלת החלטות</p>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-100 px-4 py-2.5 rounded-xl flex items-center gap-2.5 self-start text-xs text-blue-900 font-bold">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>מחובר בתפקיד: מפקד הקורס</span>
                  </div>
                </div>

                <CommanderDashboard 
                  requests={requests} 
                  deletedRequests={deletedRequests}
                  editLogs={editLogs}
                  onDecision={handleCommanderDecision}
                  onDeleteRequest={handleDeleteRequest}
                  onRestoreRequest={handleRestoreRequest}
                  onEditRequest={handleEditRequest}
                  onViewAppendix={(req) => setSelectedPrintRequest(req)}
                />
              </div>
            )}
          </div>
        )}

        {/* Trainee Request Submission Success Modal */}
        {submittedSuccessRequest && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-emerald-100 text-center font-sans space-y-6 relative overflow-hidden">
              {/* Decorative background glow */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Large Success Badge Icon */}
              <div className="relative">
                <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-xl shadow-emerald-200 ring-8 ring-emerald-100 transform transition-transform">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
              </div>

              {/* Prominent Success Text */}
              <div className="space-y-2">
                <span className="inline-block px-3.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-full">
                  אישור נקלט במערכת
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  הבקשה הוגשה בהצלחה!
                </h2>
                <p className="text-sm font-bold text-slate-600 leading-relaxed max-w-md mx-auto">
                  טופס הבקש"צ נקלט במאגר המערכת ונשלח באופן מידי לבדיקת מפקדי הקורס.
                </p>
              </div>

              {/* Anti-Duplicate Warning Box */}
              <div className="bg-amber-50 border-2 border-amber-300 p-4 rounded-2xl text-right flex items-start gap-3 shadow-2xs">
                <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-amber-900 text-sm">
                    אין צורך להגיש את הבקשה שוב!
                  </div>
                  <div className="text-xs text-amber-800 font-medium mt-1 leading-normal">
                    הבקשה כבר נרשמה ונשמרה במערכת. שליחה חוזרת אינה נדרשת. תוכל לעקוב אחר הסטטוס בלשונית <strong className="font-extrabold underline">"בקשות היציאה שלי"</strong>.
                  </div>
                </div>
              </div>

              {/* Submitted Summary Details */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-right text-xs space-y-2">
                <div className="font-extrabold text-slate-700 border-b border-slate-200 pb-2 flex justify-between items-center">
                  <span>פרטי הבקשה שהוגשה</span>
                  <span className="font-mono text-[11px] text-slate-400">#{submittedSuccessRequest.id.slice(-6)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-slate-600 font-medium">
                  <div>
                    <span className="text-slate-400 block">מגיש הבקשה:</span>
                    <strong className="text-slate-900">{submittedSuccessRequest.firstName} {submittedSuccessRequest.lastName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">יעד יציאה:</span>
                    <strong className="text-slate-900">{submittedSuccessRequest.location}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">זמן יציאה:</span>
                    <strong className="text-slate-900 font-mono">{formatDateTime(submittedSuccessRequest.departureTime)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">זמן חזרה:</span>
                    <strong className="text-slate-900 font-mono">{formatDateTime(submittedSuccessRequest.returnTime)}</strong>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedSuccessRequest(null);
                    setTraineeTab('history');
                  }}
                  className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl shadow-lg shadow-emerald-200 text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  הבנתי, עבור לצפייה בסטטוס הבקשות שלי
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedSuccessRequest(null);
                    setTraineeTab('submit');
                  }}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  סגור חלונית והגש בקשה נוספת
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer Branding (no-print) */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400 font-sans fixed bottom-0 left-0 right-0 z-30 no-print">
        <span>מערכת בקש"צים - ביסל"ט © 2026.</span>
      </footer>
    </div>
  );
}
