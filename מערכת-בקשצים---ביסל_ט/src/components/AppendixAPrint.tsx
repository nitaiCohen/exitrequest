import React, { useRef } from 'react';
import { LeaveRequest } from '../types';
import { Printer, ArrowRight, ShieldCheck, FileText } from 'lucide-react';

interface AppendixAPrintProps {
  request: LeaveRequest;
  onBack?: () => void;
}

export default function AppendixAPrint({ request, onBack }: AppendixAPrintProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('he-IL');
  };

  const formatDateTime = (dateTimeStr: string) => {
    if (!dateTimeStr) return '';
    const date = new Date(dateTimeStr);
    return date.toLocaleString('he-IL', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  return (
    <div className="space-y-6">
      {/* Action Bar (Hidden in Print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 no-print shadow-xs">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-slate-500 hover:text-slate-800"
              title="חזרה"
              id="back-btn"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-lg font-bold font-sans text-slate-800">תצוגת הדפסה - נספח א'</h2>
            <p className="text-xs text-slate-500">טופס הבקש"צ כפי שיוגש ויתועד רשמית</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2.5 rounded-lg transition-all shadow-xs cursor-pointer text-sm"
            id="print-action-btn"
          >
            <Printer className="w-4 h-4" />
            הדפס / שמור כ-PDF
          </button>
        </div>
      </div>

      {/* The Printable Paper Container */}
      <div className="flex justify-center p-2 sm:p-6 bg-slate-100 rounded-2xl border border-slate-200 shadow-inner overflow-x-auto no-print">
        {/* Fixed Width Paper Container to mimic actual paper size */}
        <div 
          ref={printAreaRef}
          className="paper-form w-[210mm] min-h-[297mm] bg-white text-black p-[15mm] flex flex-col font-serif relative shrink-0"
          style={{ boxSizing: 'border-box' }}
        >
          {/* Header Section */}
          <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-4">
            {/* Left Header Info */}
            <div className="text-[10px] text-right leading-relaxed font-sans text-slate-600">
              <div>421.09.09.1.102(5)</div>
              <div>ת. מקור: 21/9/05</div>
              <div>ת. עדכון: 13/09/10</div>
            </div>

            {/* Center Logo Placeholder & Document Title */}
            <div className="text-center flex-1 mx-4">
              <h1 className="text-xl font-bold font-sans tracking-tight">נוהלי עבודה - ביסל"ט</h1>
              <p className="text-[11px] font-sans text-slate-700 mt-0.5">
                (נוהלי עבודה מטעם מ. בית ספר למקצועות המודיעין והסיור הטקטי)
              </p>
              <div className="text-[11px] font-semibold border border-black px-2 py-0.5 inline-block mt-2 font-sans rounded-xs bg-slate-50">
                פרק 1: בקרת תהליך ההדרכה \ הוראה
              </div>
            </div>

            {/* Right Header Logo Area */}
            <div className="flex flex-col items-center">
              {/* Circular Emblem SVG imitating IDF/Intelligence Symbol */}
              <div className="w-12 h-12 border-2 border-black rounded-full flex items-center justify-center p-1 bg-white">
                <svg className="w-full h-full text-black" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                  <circle cx="50" cy="50" r="40" strokeDasharray="4 2" />
                  <path d="M50 15 L50 85 M15 50 L85 50" strokeWidth="4" />
                  <polygon points="50,10 55,30 45,30" fill="currentColor" />
                  <polygon points="50,90 55,70 45,70" fill="currentColor" />
                  <polygon points="90,50 70,55 70,45" fill="currentColor" />
                  <polygon points="10,50 30,55 30,45" fill="currentColor" />
                  <circle cx="50" cy="50" r="10" fill="currentColor" />
                </svg>
              </div>
              <span className="text-[9px] font-sans font-bold mt-1">ביסל"ט 1.102</span>
            </div>
          </div>

          {/* Subheader Metadata */}
          <div className="text-center mb-6 font-sans">
            <div className="text-xs font-semibold">
              מס' הנוהל: <span className="underline">1.102</span> &nbsp;&nbsp;&nbsp;&nbsp; שם הנוהל: <span className="underline">רשימת תיוג למק"ס ותהליך מוכנות סגל למחזור קורס</span>
            </div>
            <div className="text-sm font-bold mt-3 tracking-widest text-slate-800">נספח - א'</div>
            <h2 className="text-lg font-bold underline mt-1 text-slate-900 tracking-wide">טופס בקשת חניך</h2>
          </div>

          {/* Form Date and Recipient */}
          <div className="flex justify-between items-center mb-4 font-sans text-sm">
            <div>
              <span className="font-bold">אל:</span> <span className="underline pr-2 pl-8 font-medium">{request.to || 'מפקד הקורס / סגל הפיקוד'}</span>
            </div>
            <div>
              <span className="font-bold">תאריך:</span> <span className="underline pr-2 pl-6 font-medium">{formatDate(request.createdAt)}</span>
            </div>
          </div>

          {/* Trainee Details (פרטי החניך) */}
          <div className="border border-black p-4 rounded-xs mb-6 bg-slate-50/40 relative font-sans">
            <h3 className="text-sm font-bold mb-3 border-b border-black pb-1 inline-block">פרטי החניך:</h3>
            <div className="grid grid-cols-2 gap-y-3.5 gap-x-6 text-sm">
              <div className="flex items-baseline">
                <span className="font-bold shrink-0">מספר אישי:</span>
                <span className="border-b border-dashed border-slate-600 flex-1 mr-2 px-1 font-mono font-medium text-slate-800">{request.personalNumber}</span>
              </div>
              <div className="flex items-baseline">
                <span className="font-bold shrink-0">מקום מגורים:</span>
                <span className="border-b border-dashed border-slate-600 flex-1 mr-2 px-1 font-medium text-slate-800">{request.residence}</span>
              </div>
              <div className="flex items-baseline">
                <span className="font-bold shrink-0">שם משפחה:</span>
                <span className="border-b border-dashed border-slate-600 flex-1 mr-2 px-1 font-medium text-slate-800">{request.lastName}</span>
              </div>
              <div className="flex items-baseline">
                <span className="font-bold shrink-0">שם פרטי:</span>
                <span className="border-b border-dashed border-slate-600 flex-1 mr-2 px-1 font-medium text-slate-800">{request.firstName}</span>
              </div>
            </div>
          </div>

          {/* Request Details (פירוט הבקשה) */}
          <div className="border border-black p-4 rounded-xs mb-6 relative flex-1 flex flex-col font-sans">
            <h3 className="text-sm font-bold mb-2 border-b border-black pb-1 inline-block">פירוט הבקשה והיציאה:</h3>
            
            {/* Times and Location info row */}
            <div className="grid grid-cols-3 gap-4 text-xs font-semibold mb-4 bg-slate-100 p-2.5 rounded-xs border border-slate-200">
              <div>
                <span className="text-slate-600 block">זמן יציאה:</span>
                <span className="text-slate-900 font-bold font-mono text-sm">{formatDateTime(request.departureTime)}</span>
              </div>
              <div>
                <span className="text-slate-600 block">זמן חזרה:</span>
                <span className="text-slate-900 font-bold font-mono text-sm">{formatDateTime(request.returnTime)}</span>
              </div>
              <div>
                <span className="text-slate-600 block">מיקום / יעד:</span>
                <span className="text-slate-900 font-bold text-sm">{request.location}</span>
              </div>
            </div>

            {/* Detailed Reason Layout with lined spacing */}
            <div className="flex-1 mt-1">
              <span className="font-bold text-sm block mb-1">סיבה מפורטת לבקשה:</span>
              <div className="text-sm leading-[26px] text-justify text-slate-800 font-medium whitespace-pre-wrap px-1 min-h-[120px] relative border border-slate-200/60 p-3 rounded-xs bg-white">
                {request.reason}
              </div>
            </div>

            {/* Trainee Signature Area */}
            <div className="flex justify-end mt-6 pt-4 border-t border-dashed border-slate-300">
              <div className="text-left min-w-[200px] flex flex-col items-center">
                <span className="text-xs font-bold text-slate-600 mb-1">חתימת החניך:</span>
                {request.traineeSignature ? (
                  <div className="h-14 flex items-center justify-center">
                    {request.traineeSignature.startsWith('data:image') ? (
                      <img 
                        src={request.traineeSignature} 
                        alt="חתימת חניך" 
                        className="max-h-full max-w-[150px] object-contain select-none" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="font-mono text-base italic font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-sm border border-blue-200 select-none">
                        {request.traineeSignature}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="h-14 w-32 border border-dashed border-slate-300 rounded-sm flex items-center justify-center text-slate-400 text-[10px]">
                    טרם נחתם
                  </div>
                )}
                <span className="text-[10px] text-slate-400 mt-1">{request.firstName} {request.lastName}</span>
              </div>
            </div>
          </div>

          {/* Commander Decision (החלטת מפקדים / הבקשה: אושרה \ נדחתה) */}
          <div className="border-t-4 border-double border-black pt-4 mt-auto font-sans">
            {/* Status Indicator Bar */}
            <div className="flex items-center justify-between mb-4 bg-slate-50 p-2 border border-slate-300">
              <div className="flex items-center gap-4">
                <span className="font-bold text-sm">החלטה:</span>
                <div className="flex gap-6 text-sm">
                  <label className="flex items-center gap-1.5 font-bold">
                    <input 
                      type="checkbox" 
                      checked={request.status === 'approved'} 
                      readOnly 
                      className="accent-emerald-600 h-4.5 w-4.5 pointer-events-none"
                    />
                    <span className={request.status === 'approved' ? 'text-emerald-700 font-extrabold' : 'text-slate-400'}>אושרה</span>
                  </label>
                  <label className="flex items-center gap-1.5 font-bold">
                    <input 
                      type="checkbox" 
                      checked={request.status === 'rejected'} 
                      readOnly 
                      className="accent-rose-600 h-4.5 w-4.5 pointer-events-none"
                    />
                    <span className={request.status === 'rejected' ? 'text-rose-700 font-extrabold' : 'text-slate-400'}>נדחתה</span>
                  </label>
                  <label className="flex items-center gap-1.5 font-bold">
                    <input 
                      type="checkbox" 
                      checked={request.status === 'pending'} 
                      readOnly 
                      className="accent-amber-500 h-4.5 w-4.5 pointer-events-none"
                    />
                    <span className={request.status === 'pending' ? 'text-amber-600 font-extrabold' : 'text-slate-400'}>ממתינה להחלטה</span>
                  </label>
                </div>
              </div>
              
              {request.conditions && (
                <div className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-sm flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>בקשה מותנית בתנאים</span>
                </div>
              )}
            </div>

            {/* Course Commander Section */}
            <div className="border border-black p-4 rounded-xs mb-4 bg-slate-50/30">
              <span className="font-bold text-xs text-slate-600 block mb-1">הערות מפקד הקורס/מפקד מקצועי:</span>
              <div className="min-h-[44px] text-sm text-slate-800 bg-white p-2 rounded-sm border border-slate-200 whitespace-pre-wrap mb-3 font-medium">
                {request.commanderComments || 'אין הערות.'}
                {request.conditions && (
                  <div className="mt-2 pt-1 border-t border-amber-200/60 text-amber-800 font-semibold text-xs">
                    ⚠️ תנאים לאישור: {request.conditions}
                  </div>
                )}
                {request.rejectionReason && request.status === 'rejected' && (
                  <div className="mt-2 pt-1 border-t border-rose-200/60 text-rose-800 font-semibold text-xs">
                    ❌ סיבת הדחייה: {request.rejectionReason}
                  </div>
                )}
              </div>
              
              <div className="flex justify-between items-center text-xs text-slate-600">
                <div>
                  <span className="font-bold">תאריך החלטה:</span> {request.commanderSignDate ? formatDate(request.commanderSignDate) : '____/____/____'}
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-bold">חתימת המפקד:</span>
                  {request.commanderSignature ? (
                    <div className="h-10 flex items-center justify-center mt-1">
                      {request.commanderSignature.startsWith('data:image') ? (
                        <img 
                          src={request.commanderSignature} 
                          alt="חתימת מפקד" 
                          className="max-h-full max-w-[120px] object-contain select-none" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="font-mono text-sm italic font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-sm border border-emerald-200 select-none">
                          {request.commanderSignature}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400 mt-2">טרם נחתם</span>
                  )}
                </div>
              </div>
            </div>

            {/* Deputy Commander Section (מ"ע) */}
            <div className="border border-black p-4 rounded-xs bg-slate-50/10">
              <span className="font-bold text-xs text-slate-600 block mb-1">הערות מ"ע (מפקד עליון / מנהל עבודה / גורם מאשר נוסף):</span>
              <div className="min-h-[30px] text-sm text-slate-800 bg-white p-2 rounded-sm border border-slate-200 whitespace-pre-wrap mb-3 font-medium">
                {request.deputyComments || 'אין הערות נוספות.'}
              </div>
              
              <div className="flex justify-between items-center text-xs text-slate-600">
                <div>
                  <span className="font-bold">תאריך:</span> {request.deputySignDate ? formatDate(request.deputySignDate) : '____/____/____'}
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-bold">חתימת מ"ע:</span>
                  {request.deputySignature ? (
                    <div className="h-10 flex items-center justify-center mt-1">
                      {request.deputySignature.startsWith('data:image') ? (
                        <img 
                          src={request.deputySignature} 
                          alt="חתימת מע" 
                          className="max-h-full max-w-[120px] object-contain select-none" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="font-mono text-sm italic font-extrabold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-sm border border-slate-300 select-none">
                          {request.deputySignature}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400 mt-2">טרם נחתם</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded print-only block that will be shown during normal ctrl+P/window.print() */}
      <div className="print-only hidden">
        <div className="w-[100%] bg-white text-black p-8 flex flex-col font-serif relative">
          {/* Duplicate of the paper structure but without any absolute/scroll/screen restrictions */}
          <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-4">
            <div className="text-[9px] text-right leading-tight">
              <div>421.09.09.1.102(5)</div>
              <div>ת. מקור: 21/9/05</div>
              <div>ת. עדכון: 13/09/10</div>
            </div>
            <div className="text-center flex-1 mx-4">
              <h1 className="text-lg font-bold">נוהלי עבודה - ביסל"ט</h1>
              <p className="text-[10px] mt-0.5">
                (נוהלי עבודה מטעם מ. בית ספר למקצועות המודיעין והסיור הטקטי)
              </p>
              <div className="text-[10px] font-semibold border border-black px-2 py-0.5 inline-block mt-2">
                פרק 1: בקרת תהליך ההדרכה \ הוראה
              </div>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 border border-black rounded-full flex items-center justify-center p-1 bg-white">
                <svg className="w-full h-full text-black" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                  <circle cx="50" cy="50" r="40" strokeDasharray="4 2" />
                  <path d="M50 15 L50 85 M15 50 L85 50" />
                  <polygon points="50,10 55,30 45,30" fill="currentColor" />
                  <polygon points="50,90 55,70 45,70" fill="currentColor" />
                  <circle cx="50" cy="50" r="10" fill="currentColor" />
                </svg>
              </div>
              <span className="text-[8px] font-bold mt-1">ביסל"ט 1.102</span>
            </div>
          </div>

          <div className="text-center mb-4">
            <div className="text-[11px] font-semibold">
              מס' הנוהל: 1.102 &nbsp;&nbsp;&nbsp;&nbsp; שם הנוהל: רשימת תיוג למק"ס ותהליך מוכנות סגל למחזור קורס
            </div>
            <div className="text-sm font-bold mt-2 tracking-widest">נספח - א'</div>
            <h2 className="text-base font-bold underline mt-0.5">טופס בקשת חניך</h2>
          </div>

          <div className="flex justify-between items-center mb-3 text-xs">
            <div>
              <span className="font-bold">אל:</span> <span className="underline pr-2 pl-8">{request.to || 'מפקד הקורס / סגל הפיקוד'}</span>
            </div>
            <div>
              <span className="font-bold">תאריך:</span> <span className="underline pr-2 pl-6">{formatDate(request.createdAt)}</span>
            </div>
          </div>

          <div className="border border-black p-3 rounded-xs mb-4">
            <h3 className="text-xs font-bold mb-2 inline-block border-b border-black">פרטי החניך:</h3>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
              <div className="flex items-baseline">
                <span className="font-bold shrink-0">מספר אישי:</span>
                <span className="border-b border-dashed border-black flex-1 mr-2 px-1">{request.personalNumber}</span>
              </div>
              <div className="flex items-baseline">
                <span className="font-bold shrink-0">מקום מגורים:</span>
                <span className="border-b border-dashed border-black flex-1 mr-2 px-1">{request.residence}</span>
              </div>
              <div className="flex items-baseline">
                <span className="font-bold shrink-0">שם משפחה:</span>
                <span className="border-b border-dashed border-black flex-1 mr-2 px-1">{request.lastName}</span>
              </div>
              <div className="flex items-baseline">
                <span className="font-bold shrink-0">שם פרטי:</span>
                <span className="border-b border-dashed border-black flex-1 mr-2 px-1">{request.firstName}</span>
              </div>
            </div>
          </div>

          <div className="border border-black p-3 rounded-xs mb-4 flex-1 flex flex-col">
            <h3 className="text-xs font-bold mb-2 inline-block border-b border-black">פירוט הבקשה והיציאה:</h3>
            
            <div className="grid grid-cols-3 gap-2 text-[10px] font-semibold mb-3 border p-1.5 bg-slate-100">
              <div>
                <span>זמן יציאה:</span>
                <span className="font-bold block">{formatDateTime(request.departureTime)}</span>
              </div>
              <div>
                <span>זמן חזרה:</span>
                <span className="font-bold block">{formatDateTime(request.returnTime)}</span>
              </div>
              <div>
                <span>מיקום / יעד:</span>
                <span className="font-bold block">{request.location}</span>
              </div>
            </div>

            <div className="flex-1 mt-1 text-xs">
              <span className="font-bold block mb-1">סיבה מפורטת לבקשה:</span>
              <div className="border p-2 min-h-[140px] whitespace-pre-wrap">{request.reason}</div>
            </div>

            <div className="flex justify-end mt-4">
              <div className="text-left min-w-[150px] flex flex-col items-center text-xs">
                <span className="font-bold mb-1">חתימת החניך:</span>
                {request.traineeSignature && request.traineeSignature.startsWith('data:image') ? (
                  <img src={request.traineeSignature} className="max-h-10 object-contain" referrerPolicy="no-referrer" />
                ) : (
                  <span className="font-mono italic font-bold">{request.traineeSignature}</span>
                )}
                <span className="text-[9px] text-slate-500 mt-1">{request.firstName} {request.lastName}</span>
              </div>
            </div>
          </div>

          <div className="border-t-2 border-black pt-3">
            <div className="flex items-center gap-6 mb-3 text-xs">
              <span className="font-bold">החלטה:</span>
              <div className="flex gap-4">
                <span>[ {request.status === 'approved' ? 'X' : ' ' } ] אושרה</span>
                <span>[ {request.status === 'rejected' ? 'X' : ' ' } ] נדחתה</span>
              </div>
            </div>

            <div className="border border-black p-2 mb-2 text-xs">
              <span className="font-bold block mb-1">הערות מפקד הקורס/מפקד מקצועי:</span>
              <div className="min-h-[40px] border p-1 bg-white whitespace-pre-wrap">
                {request.commanderComments || 'אין הערות.'}
                {request.conditions && `\n⚠️ תנאים לאישור: ${request.conditions}`}
                {request.rejectionReason && `\n❌ סיבת הדחייה: ${request.rejectionReason}`}
              </div>
              <div className="flex justify-between items-center mt-2 text-[10px]">
                <span>תאריך החלטה: {request.commanderSignDate ? formatDate(request.commanderSignDate) : '____/____/____'}</span>
                <div className="flex flex-col items-center">
                  <span>חתימת המפקד:</span>
                  {request.commanderSignature && request.commanderSignature.startsWith('data:image') ? (
                    <img src={request.commanderSignature} className="max-h-8 object-contain" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="font-mono italic font-bold">{request.commanderSignature || '_______'}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="border border-black p-2 text-xs">
              <span className="font-bold block mb-1">הערות מ"ע:</span>
              <div className="min-h-[30px] border p-1 bg-white whitespace-pre-wrap">{request.deputyComments || 'אין.'}</div>
              <div className="flex justify-between items-center mt-2 text-[10px]">
                <span>תאריך: {request.deputySignDate ? formatDate(request.deputySignDate) : '____/____/____'}</span>
                <div className="flex flex-col items-center">
                  <span>חתימת מ"ע:</span>
                  {request.deputySignature && request.deputySignature.startsWith('data:image') ? (
                    <img src={request.deputySignature} className="max-h-8 object-contain" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="font-mono italic font-bold">{request.deputySignature || '_______'}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
