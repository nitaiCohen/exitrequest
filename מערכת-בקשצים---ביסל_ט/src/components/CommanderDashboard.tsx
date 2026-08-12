import React, { useState } from 'react';
import { LeaveRequest, RequestStatus, EditLog } from '../types';
import SignaturePad from './SignaturePad';
import { 
  FileText, CheckCircle2, XCircle, Clock, ShieldAlert,
  Search, Eye, Calendar, MapPin, Download, ChevronDown, 
  ChevronUp, ArrowLeftRight, Check, AlertTriangle, File,
  Trash2, RotateCcw, Edit2, Save, X, History,
  ExternalLink, BellRing, Copy, Share2
} from 'lucide-react';
import { generateGoogleCalendarUrl, downloadIcsFile } from '../utils/googleCalendar';

interface CommanderDashboardProps {
  requests: LeaveRequest[];
  deletedRequests: LeaveRequest[];
  editLogs: EditLog[];
  onDecision: (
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
  ) => void;
  onViewAppendix: (request: LeaveRequest) => void;
  onDeleteRequest: (requestId: string) => void;
  onRestoreRequest: (requestId: string) => void;
  onEditRequest: (requestId: string, updatedFields: Partial<LeaveRequest>) => void;
}

export default function CommanderDashboard({ 
  requests, 
  deletedRequests,
  editLogs,
  onDecision, 
  onViewAppendix,
  onDeleteRequest,
  onRestoreRequest,
  onEditRequest
}: CommanderDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'all' | 'archive'>('all');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  
  // Commander review state
  const [status, setStatus] = useState<RequestStatus>('approved');
  const [commanderComments, setCommanderComments] = useState('');
  const [commanderSignature, setCommanderSignature] = useState('');
  const [conditions, setConditions] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  
  // Deputy review state
  const [deputyComments, setDeputyComments] = useState('');
  const [deputySignature, setDeputySignature] = useState('');
  
  // UI Errors
  const [reviewError, setReviewError] = useState('');

  // Confirmation dialog & Modal states
  const [requestToDelete, setRequestToDelete] = useState<LeaveRequest | null>(null);
  const [requestToRestore, setRequestToRestore] = useState<LeaveRequest | null>(null);
  const [requestToSyncCalendar, setRequestToSyncCalendar] = useState<LeaveRequest | null>(null);
  const [copiedCalendarDetails, setCopiedCalendarDetails] = useState(false);

  // Edit request state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    personalNumber: '',
    residence: '',
    departureTime: '',
    returnTime: '',
    location: '',
    reason: '',
  });

  // Select request for review
  const handleSelectRequest = (req: LeaveRequest) => {
    setSelectedRequest(req);
    setIsEditing(false);
    setStatus(req.status === 'pending' ? 'approved' : req.status);
    setCommanderComments(req.commanderComments || '');
    setCommanderSignature(req.commanderSignature || '');
    setConditions(req.conditions || '');
    setRejectionReason(req.rejectionReason || '');
    setDeputyComments(req.deputyComments || '');
    setDeputySignature(req.deputySignature || '');
    setReviewError('');
  };

  const startEditing = () => {
    if (!selectedRequest) return;
    setEditForm({
      firstName: selectedRequest.firstName || '',
      lastName: selectedRequest.lastName || '',
      personalNumber: selectedRequest.personalNumber || '',
      residence: selectedRequest.residence || '',
      departureTime: selectedRequest.departureTime || '',
      returnTime: selectedRequest.returnTime || '',
      location: selectedRequest.location || '',
      reason: selectedRequest.reason || '',
    });
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!selectedRequest) return;
    onEditRequest(selectedRequest.id, editForm);
    setSelectedRequest({
      ...selectedRequest,
      ...editForm,
    });
    setIsEditing(false);
  };

  const handleDecisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    if (status === 'rejected' && !rejectionReason.trim()) {
      setReviewError('חובה לציין את סיבת הדחייה עבור החניך');
      return;
    }

    const updatedReq: LeaveRequest = {
      ...selectedRequest,
      status,
      commanderComments: '',
      commanderSignature: 'אושר סגל',
      conditions: status === 'approved' ? conditions : undefined,
      rejectionReason: status === 'rejected' ? rejectionReason : undefined,
    };

    onDecision(selectedRequest.id, {
      status,
      commanderComments: '',
      commanderSignature: 'אושר סגל',
      conditions: status === 'approved' ? conditions : undefined,
      rejectionReason: status === 'rejected' ? rejectionReason : undefined,
      deputyComments: '',
      deputySignature: 'אושר סגל',
    });

    if (status === 'approved') {
      // Trigger Google Calendar sync modal for approved request
      setRequestToSyncCalendar(updatedReq);
    }

    // Refresh selected request
    setSelectedRequest(null);
  };

  // Helper formatting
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

  // Statistics
  const stats = {
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
    total: requests.length,
    deleted: deletedRequests.length,
  };

  // Filter and search
  const filteredRequests = requests.filter((req) => {
    const matchesSearch = 
      req.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.personalNumber.includes(searchTerm) ||
      req.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 font-sans text-right" id="commander-dashboard">
      {/* Stats Counter Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between shadow-2xs">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 block">סה"כ בקש"צים</span>
            <span className="text-2xl font-extrabold text-slate-800">{stats.total}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl text-slate-600 border border-slate-100">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        {/* Pending */}
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 flex items-center justify-between shadow-2xs">
          <div className="space-y-1">
            <span className="text-xs font-bold text-amber-600 block">ממתינים לאישור</span>
            <span className="text-2xl font-extrabold text-amber-700">{stats.pending}</span>
          </div>
          <div className="p-3 bg-white rounded-xl text-amber-500 border border-amber-200 shadow-3xs">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Approved */}
        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 flex items-center justify-between shadow-2xs">
          <div className="space-y-1">
            <span className="text-xs font-bold text-emerald-600 block">בקשות שאושרו</span>
            <span className="text-2xl font-extrabold text-emerald-700">{stats.approved}</span>
          </div>
          <div className="p-3 bg-white rounded-xl text-emerald-500 border border-emerald-200 shadow-3xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Rejected */}
        <div className="bg-rose-50 p-4 rounded-xl border border-rose-200 flex items-center justify-between shadow-2xs">
          <div className="space-y-1">
            <span className="text-xs font-bold text-rose-600 block">בקשות שנדחו</span>
            <span className="text-2xl font-extrabold text-rose-700">{stats.rejected}</span>
          </div>
          <div className="p-3 bg-white rounded-xl text-rose-500 border border-rose-200 shadow-3xs">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Left/Middle Column: Requests list */}
        <div className={`${statusFilter === 'archive' ? 'xl:col-span-3' : 'xl:col-span-2'} space-y-4`}>
          {/* Filters card */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="חפש לפי שם חניך, מ''א או מיקום..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
              />
            </div>

            {/* Status Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-lg self-start sm:self-center flex-wrap gap-1">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${statusFilter === 'all' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                הכל
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${statusFilter === 'pending' ? 'bg-amber-50 text-amber-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                ממתין ({stats.pending})
              </button>
              <button
                onClick={() => setStatusFilter('approved')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${statusFilter === 'approved' ? 'bg-emerald-50 text-emerald-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                אושר ({stats.approved})
              </button>
              <button
                onClick={() => setStatusFilter('rejected')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${statusFilter === 'rejected' ? 'bg-rose-50 text-rose-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                נדחה ({stats.rejected})
              </button>
              <button
                onClick={() => setStatusFilter('archive')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${statusFilter === 'archive' ? 'bg-slate-800 text-white shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <History className="w-3.5 h-3.5" />
                ארכיון ושינויים ({stats.deleted})
              </button>
            </div>
          </div>

          {statusFilter === 'archive' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recycle Bin Section */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-5 py-4 bg-rose-50 border-b border-rose-100 flex items-center justify-between">
                  <h4 className="font-extrabold text-rose-800 text-sm flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-rose-600" />
                    סל מחזור (בקש"צים שנמחקו)
                  </h4>
                  <span className="text-[11px] font-bold text-rose-600 bg-rose-100 px-2.5 py-0.5 rounded-md">
                    {deletedRequests.length} בקשות
                  </span>
                </div>

                {deletedRequests.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">
                    <Trash2 className="w-12 h-12 mx-auto mb-3 opacity-30 text-rose-400" />
                    <span className="font-bold text-sm block mb-1">סל המחזור ריק</span>
                    <span className="text-xs">אין בקשות שנמחקו לאחרונה.</span>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                    {deletedRequests.map((req) => (
                      <div key={req.id} className="p-4 hover:bg-slate-50 transition-colors space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-800 text-sm">{req.firstName} {req.lastName}</span>
                            <span className="text-[10px] text-slate-500 block font-mono">מ"א: {req.personalNumber}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setRequestToRestore(req);
                            }}
                            className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            שחזר
                          </button>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-xs space-y-1">
                          <div><span className="text-slate-400">יעד:</span> <span className="font-medium text-slate-700">{req.location}</span></div>
                          <div><span className="text-slate-400">זמנים:</span> <span className="font-medium text-slate-700">{formatDateTime(req.departureTime)} - {formatDateTime(req.returnTime)}</span></div>
                          <div><span className="text-slate-400">סיבה:</span> <p className="text-slate-600 inline italic">"{req.reason}"</p></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Edit Logs Section */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-5 py-4 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
                  <h4 className="font-extrabold text-blue-800 text-sm flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-600" />
                    יומן שינויים ועריכות סגל
                  </h4>
                  <span className="text-[11px] font-bold text-blue-600 bg-blue-100 px-2.5 py-0.5 rounded-md">
                    {editLogs.length} תיעודים
                  </span>
                </div>

                {editLogs.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">
                    <History className="w-12 h-12 mx-auto mb-3 opacity-30 text-blue-400" />
                    <span className="font-bold text-sm block mb-1">אין היסטוריית שינויים</span>
                    <span className="text-xs">לא בוצעו עריכות של מפקדים בבקש"צים.</span>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                    {editLogs.map((log) => (
                      <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-800">עודכן בקש"צ: {log.traineeName}</span>
                            <span className="text-[10px] text-slate-500 font-mono block">מ"א {log.personalNumber}</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">{formatDateTime(log.editedAt)}</span>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px] space-y-2">
                          {log.changes.map((change, idx) => (
                            <div key={idx} className="border-b border-slate-200/55 pb-1.5 last:border-0 last:pb-0">
                              <span className="font-bold text-slate-600 block mb-0.5">{change.fieldLabel}:</span>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded border border-rose-100 line-through truncate max-w-[150px]" title={change.oldValue}>
                                  {change.oldValue || 'ריק'}
                                </span>
                                <span className="text-slate-400">←</span>
                                <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-100 font-bold truncate max-w-[200px]" title={change.newValue}>
                                  {change.newValue || 'ריק'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h4 className="font-extrabold text-slate-800 text-sm">ניהול בקשות חניך</h4>
                <span className="text-[11px] font-bold text-slate-500 bg-slate-200/65 px-2 py-0.5 rounded-md">
                  מציג {filteredRequests.length} בקשות
                </span>
              </div>

              {filteredRequests.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <span className="font-bold text-sm block mb-1">לא נמצאו בקשות התואמות לסינון</span>
                  <span className="text-xs">החניכים טרם הגישו בקש"צים או שהחיפוש אינו תואם.</span>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredRequests.map((req) => {
                    const isSelected = selectedRequest?.id === req.id;
                    return (
                      <div
                        key={req.id}
                        className={`p-5 transition-all cursor-pointer hover:bg-slate-50/50 ${isSelected ? 'bg-blue-50/70 border-r-4 border-blue-600' : ''}`}
                        onClick={() => handleSelectRequest(req)}
                        id={`request-row-${req.id}`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          {/* Trainee primary info */}
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-800">{req.firstName} {req.lastName}</span>
                              <span className="text-xs text-slate-500 font-mono">({req.personalNumber})</span>
                              
                              {/* Badges */}
                              {req.status === 'pending' && (
                                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                  <Clock className="w-3 h-3" /> ממתין
                                </span>
                              )}
                              {req.status === 'approved' && (
                                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                  <Check className="w-3 h-3" /> אושר
                                </span>
                              )}
                              {req.status === 'rejected' && (
                                <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                  <XCircle className="w-3 h-3" /> נדחה
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                יציאה: {formatDateTime(req.departureTime)}
                              </span>
                              <span className="flex items-center gap-1">
                                <ArrowLeftRight className="w-3.5 h-3.5 text-slate-400" />
                                חזרה: {formatDateTime(req.returnTime)}
                              </span>
                              <span className="flex items-center gap-1 truncate max-w-[200px]">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                יעד: {req.location}
                              </span>
                            </div>
                          </div>

                          {/* Action shortcuts */}
                          <div className="flex items-center gap-2 self-end sm:self-center flex-wrap">
                            {req.status === 'approved' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRequestToSyncCalendar(req);
                                }}
                                className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                title="סנכרן ל-Google Calendar"
                                id={`sync-calendar-btn-${req.id}`}
                              >
                                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                                <span>סנכרן ליומן</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewAppendix(req);
                              }}
                              className="p-2 hover:bg-white hover:border-slate-300 border border-transparent text-slate-500 hover:text-slate-800 rounded-lg text-xs font-bold transition-all flex items-center gap-1 bg-slate-50 cursor-pointer shadow-3xs"
                              title="צפה בטופס נספח א'"
                              id={`view-appendix-btn-${req.id}`}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              נספח א'
                            </button>
                            
                            <button
                              type="button"
                              onClick={() => handleSelectRequest(req)}
                              className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border border-blue-100"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              פרטים וטיפול
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRequestToDelete(req);
                              }}
                              className="p-2 hover:bg-rose-50 border border-transparent text-rose-500 hover:text-rose-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1 bg-slate-50 cursor-pointer shadow-3xs"
                              title="מחק בקשצ"
                              id={`delete-request-btn-${req.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Display warning conditions if any exist */}
                        {req.status === 'approved' && req.conditions && (
                          <div className="mt-3 bg-amber-50 text-amber-800 border border-amber-100 rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>מותנה ב: {req.conditions}</span>
                          </div>
                        )}
                        {req.status === 'rejected' && req.rejectionReason && (
                          <div className="mt-3 bg-rose-50 text-rose-800 border border-rose-100 rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5">
                            <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span>סיבת הדחייה: {req.rejectionReason}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Detailed review and decision station */}
        {statusFilter !== 'archive' && (
          <div className="xl:col-span-1">
            {selectedRequest ? (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden sticky top-6 font-sans">
                <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
                  <div>
                    <h4 className="font-extrabold text-sm text-blue-400">עמדת אישור וסגירת בקש"צ</h4>
                    <p className="text-[10px] text-slate-400">טיפול בבקשתו של {selectedRequest.firstName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          setIsEditing(false);
                        } else {
                          startEditing();
                        }
                      }}
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-2.5 py-1 rounded-md font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      {isEditing ? <X className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5" />}
                      {isEditing ? 'ביטול' : 'ערוך פרטים'}
                    </button>
                    <button
                      onClick={() => setSelectedRequest(null)}
                      className="text-slate-400 hover:text-white text-xs font-bold"
                    >
                      סגור
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                    <h5 className="font-extrabold text-xs text-blue-700">עריכת פרטי בקש"צ חניך</h5>
                    
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 block">שם פרטי:</label>
                        <input 
                          type="text" 
                          value={editForm.firstName} 
                          onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-medium text-right"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 block">שם משפחה:</label>
                        <input 
                          type="text" 
                          value={editForm.lastName} 
                          onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-medium text-right"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 block">מספר אישי:</label>
                        <input 
                          type="text" 
                          value={editForm.personalNumber} 
                          onChange={(e) => setEditForm({ ...editForm, personalNumber: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-mono font-medium text-right"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 block">מקום מגורים:</label>
                        <input 
                          type="text" 
                          value={editForm.residence} 
                          onChange={(e) => setEditForm({ ...editForm, residence: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-medium text-right"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 block">זמן יציאה:</label>
                        <input 
                          type="datetime-local" 
                          value={editForm.departureTime} 
                          onChange={(e) => setEditForm({ ...editForm, departureTime: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 focus:ring-1 focus:ring-blue-500 font-mono font-semibold text-right"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 block">זמן חזרה:</label>
                        <input 
                          type="datetime-local" 
                          value={editForm.returnTime} 
                          onChange={(e) => setEditForm({ ...editForm, returnTime: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 focus:ring-1 focus:ring-blue-500 font-mono font-semibold text-right"
                        />
                      </div>
                    </div>

                    <div className="space-y-1 text-xs">
                      <label className="font-bold text-slate-600 block">מיקום / יעד:</label>
                      <input 
                        type="text" 
                        value={editForm.location} 
                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-medium text-xs text-right"
                      />
                    </div>

                    <div className="space-y-1 text-xs">
                      <label className="font-bold text-slate-600 block">סיבת יציאה מפורטת:</label>
                      <textarea 
                        value={editForm.reason} 
                        onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-medium text-xs font-sans text-right"
                        rows={4}
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleSaveEdit}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Save className="w-4 h-4" />
                        שמור שינויים
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                        ביטול
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
                    {/* Trainee mini metadata */}
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-bold">חניך:</span>
                        <span className="text-slate-800 font-extrabold">{selectedRequest.firstName} {selectedRequest.lastName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-bold">מספר אישי:</span>
                        <span className="text-slate-800 font-mono font-medium">{selectedRequest.personalNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-bold">מקום מגורים:</span>
                        <span className="text-slate-800 font-medium">{selectedRequest.residence}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-1.5 mt-1">
                        <span className="text-slate-500 font-bold">זמנים:</span>
                        <span className="text-slate-800 font-semibold text-left">
                          {formatDateTime(selectedRequest.departureTime)} <br />עד {formatDateTime(selectedRequest.returnTime)}
                        </span>
                      </div>
                    </div>

                    {/* Reason text */}
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 block">סיבת יציאה מפורטת:</span>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                        {selectedRequest.reason}
                      </div>
                    </div>

                    {/* Attached Files inside review with automatic image rendering */}
                    {selectedRequest.attachedFiles && selectedRequest.attachedFiles.length > 0 && (
                      <div className="space-y-3">
                        <span className="text-xs font-extrabold text-slate-700 block">צילום בקש"צ ידני ואישורים מצורפים:</span>
                        <div className="space-y-2.5">
                          {selectedRequest.attachedFiles.map((file, idx) => {
                            const isImage = file.type?.startsWith('image/') || file.dataUrl?.startsWith('data:image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name);
                            return (
                              <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                                <div className="flex items-center justify-between text-xs font-medium">
                                  <div className="flex items-center gap-2 truncate">
                                    <File className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                    <span className="truncate font-semibold text-slate-700">{file.name}</span>
                                  </div>
                                  {file.dataUrl && (
                                    <a 
                                      href={file.dataUrl} 
                                      download={file.name}
                                      className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-0.5 text-[11px] cursor-pointer"
                                    >
                                      <Download className="w-3 h-3" />
                                      הורד
                                    </a>
                                  )}
                                </div>

                                {/* Show image preview directly so commander can inspect the handwritten paper */}
                                {isImage && file.dataUrl && (
                                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-white max-h-72 flex justify-center items-center shadow-3xs">
                                    <img 
                                      src={file.dataUrl} 
                                      alt="צילום בקשצ בכתב יד" 
                                      className="object-contain max-h-64 max-w-full hover:scale-105 transition-transform cursor-zoom-in"
                                      referrerPolicy="no-referrer"
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Decision Form Block */}
                    <form onSubmit={handleDecisionSubmit} className="space-y-5 pt-4 border-t border-slate-200" id="commander-review-action-form">
                      <div className="space-y-2">
                        <label className="text-xs font-extrabold text-slate-700 block">קבלת החלטה סופית:</label>
                        
                        {/* Status Toggles */}
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setStatus('approved');
                              setReviewError('');
                            }}
                            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition-all border cursor-pointer ${
                              status === 'approved' 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-500 ring-2 ring-emerald-500/20 shadow-2xs' 
                                : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                            }`}
                            id="review-approve-btn"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            מאשר את הבקשה
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setStatus('rejected');
                              setReviewError('');
                            }}
                            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition-all border cursor-pointer ${
                              status === 'rejected' 
                                ? 'bg-rose-50 text-rose-800 border-rose-500 ring-2 ring-rose-500/20 shadow-2xs' 
                                : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                            }`}
                            id="review-reject-btn"
                          >
                            <XCircle className="w-4 h-4" />
                            דוחה את הבקשה
                          </button>
                        </div>
                      </div>

                      {/* Dynamic Rejection Reason or Conditions */}
                      {status === 'rejected' ? (
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">סיבת דחיית הבקשה (חובה, יוצג לחניך):</label>
                          <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="הסבר כאן מדוע הבקשה נדחתה..."
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-rose-500 font-medium font-sans text-right"
                            rows={3}
                          />
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">התניות או תנאים לאישור הבקש"צ (אופציונלי):</label>
                          <input
                            type="text"
                            value={conditions}
                            onChange={(e) => setConditions(e.target.value)}
                            placeholder="לדוגמה: מותנה בהשלמת שמירה ביום ראשון"
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 font-medium font-sans text-right"
                          />
                        </div>
                      )}

                      {reviewError && (
                        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl font-bold flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                          <span>{reviewError}</span>
                        </div>
                      )}

                      {/* Action submission buttons */}
                      <button
                        type="submit"
                        className={`w-full py-3 px-4 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          status === 'approved' 
                            ? 'bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-100' 
                            : 'bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-100'
                        }`}
                        id="submit-commander-review-btn"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        הזן החלטה וסגור בקשה
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-400 sticky top-6">
                <ShieldAlert className="w-12 h-12 mx-auto mb-3 opacity-35 text-blue-600" />
                <span className="font-bold text-sm block text-slate-700 mb-1">מפקד, המערכת מוכנה לטיפול</span>
                <span className="text-xs leading-relaxed block">בחר בקש"צ כלשהו מרשימת הבקשות משמאל על מנת לבדוק את הסיבה, לצפות בצילום הבקש"צ הידני שכתב ולעדכן החלטה.</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {requestToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 text-right font-sans" dir="rtl">
            <div className="flex items-center gap-3 text-rose-600 mb-4">
              <div className="p-3 bg-rose-50 rounded-full">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg">מחיקת בקש"צ</h3>
            </div>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              האם אתה בטוח שברצונך למחוק ולהעביר לארכיון את בקשת היציאה של <strong className="text-slate-900 font-semibold">{requestToDelete.firstName} {requestToDelete.lastName}</strong>?
            </p>
            <div className="flex items-center justify-start gap-3 flex-row-reverse">
              <button
                type="button"
                onClick={() => {
                  onDeleteRequest(requestToDelete.id);
                  if (selectedRequest?.id === requestToDelete.id) {
                    setSelectedRequest(null);
                  }
                  setRequestToDelete(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-100 transition-all cursor-pointer"
              >
                כן, מחק והעבר לארכיון
              </button>
              <button
                type="button"
                onClick={() => setRequestToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {requestToRestore && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 text-right font-sans" dir="rtl">
            <div className="flex items-center gap-3 text-emerald-600 mb-4">
              <div className="p-3 bg-emerald-50 rounded-full">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg">שחזור בקש"צ</h3>
            </div>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              האם אתה בטוח שברצונך לשחזר את בקשת היציאה של <strong className="text-slate-900 font-semibold">{requestToRestore.firstName} {requestToRestore.lastName}</strong> ולהחזיר אותה לתור הפעיל?
            </p>
            <div className="flex items-center justify-start gap-3 flex-row-reverse">
              <button
                type="button"
                onClick={() => {
                  onRestoreRequest(requestToRestore.id);
                  setRequestToRestore(null);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-100 transition-all cursor-pointer"
              >
                כן, שחזר בקשה
              </button>
              <button
                type="button"
                onClick={() => setRequestToRestore(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Google Calendar Sync Modal */}
      {requestToSyncCalendar && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-blue-100 text-right font-sans space-y-6 relative overflow-hidden">
            {/* Header branding */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl ring-4 ring-blue-50/50">
                  <Calendar className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md">Google Calendar</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> אושר
                    </span>
                  </div>
                  <h3 className="font-black text-xl text-slate-900 mt-1">סנכרון יציאה ליומן גוגל</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRequestToSyncCalendar(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Request Details Preview */}
            <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-2.5 text-xs">
              <div className="font-extrabold text-slate-800 border-b border-slate-200/70 pb-2 flex justify-between items-center text-sm">
                <span>{requestToSyncCalendar.firstName} {requestToSyncCalendar.lastName}</span>
                <span className="font-mono text-xs text-slate-500 font-normal">מ"א: {requestToSyncCalendar.personalNumber}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-slate-500 font-semibold block">מועד יציאה:</span>
                  <strong className="text-blue-700 font-mono text-xs">{formatDateTime(requestToSyncCalendar.departureTime)}</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">מועד חזרה:</span>
                  <strong className="text-blue-700 font-mono text-xs">{formatDateTime(requestToSyncCalendar.returnTime)}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 font-semibold block">יעד / מיקום:</span>
                  <strong className="text-slate-800">{requestToSyncCalendar.location}</strong>
                </div>
                {requestToSyncCalendar.conditions && (
                  <div className="col-span-2 bg-amber-50 border border-amber-200 p-2 rounded-xl text-amber-900 font-medium">
                    ⚠️ תנאי אישור: {requestToSyncCalendar.conditions}
                  </div>
                )}
              </div>
            </div>

            {/* Configured Reminders Section */}
            <div className="bg-blue-50/70 border border-blue-200/80 p-4 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-blue-900 font-extrabold text-xs">
                <BellRing className="w-4 h-4 text-blue-600 shrink-0" />
                <span>תזכורות אוטומטיות שיוגדרו ביומן:</span>
              </div>
              <ul className="text-xs text-blue-800 space-y-1.5 pr-6 list-disc font-medium">
                <li>
                  <strong className="font-bold">יום אחד לפני היציאה</strong> (24 שעות מראש)
                </li>
                <li>
                  <strong className="font-bold">שעה אחת לפני היציאה</strong> (60 דקות מראש)
                </li>
              </ul>
            </div>

            {/* Sync actions */}
            <div className="space-y-2.5 pt-1">
              <a
                href={generateGoogleCalendarUrl(requestToSyncCalendar)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setRequestToSyncCalendar(null)}
                className="w-full py-3.5 px-5 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-black rounded-2xl shadow-lg shadow-blue-200 text-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-center"
                id="open-google-calendar-btn"
              >
                <ExternalLink className="w-4 h-4" />
                פתח וסנכרן ב-Google Calendar
              </a>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => downloadIcsFile(requestToSyncCalendar)}
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  id="download-ics-calendar-btn"
                >
                  <Download className="w-3.5 h-3.5 text-slate-600" />
                  הורד קובץ יומן (.ics)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const text = `יציאת בקש"צ - ${requestToSyncCalendar.firstName} ${requestToSyncCalendar.lastName}\nיציאה: ${formatDateTime(requestToSyncCalendar.departureTime)}\nחזרה: ${formatDateTime(requestToSyncCalendar.returnTime)}\nיעד: ${requestToSyncCalendar.location}\nתזכורת: יום לפני ושעה לפני`;
                    navigator.clipboard.writeText(text);
                    setCopiedCalendarDetails(true);
                    setTimeout(() => setCopiedCalendarDetails(false), 2000);
                  }}
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-600" />
                  {copiedCalendarDetails ? 'הועתק ללוח!' : 'העתק פרטים'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setRequestToSyncCalendar(null)}
                className="w-full py-2 bg-white hover:bg-slate-50 text-slate-500 font-semibold rounded-xl text-xs transition-all cursor-pointer text-center"
              >
                סגור
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
