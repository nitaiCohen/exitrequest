import React, { useState, useRef } from 'react';
import { LeaveRequest, AttachedFile } from '../types';
import SignaturePad from './SignaturePad';
import { 
  FileText, Calendar, Clock, MapPin, AlignRight, 
  Upload, Trash2, Send, Info, File, AlertCircle, Loader2, CheckCircle2 
} from 'lucide-react';

interface BakshatzFormProps {
  onSubmit: (requestData: Omit<LeaveRequest, 'id' | 'createdAt' | 'status'>) => void;
  initialValues?: Partial<LeaveRequest>;
}

export default function BakshatzForm({ onSubmit, initialValues }: BakshatzFormProps) {
  // Set up initial state with safe fallbacks or initial values
  const [courseNumber, setCourseNumber] = useState(initialValues?.courseNumber || '1807');
  const [personalNumber, setPersonalNumber] = useState(initialValues?.personalNumber || '');
  const [lastName, setLastName] = useState(initialValues?.lastName || '');
  const [firstName, setFirstName] = useState(initialValues?.firstName || '');
  const [residence, setResidence] = useState(initialValues?.residence || '');
  
  // Dates and times
  const [departureDate, setDepartureDate] = useState('');
  const [departureHour, setDepartureHour] = useState('08:00');
  const [returnDate, setReturnDate] = useState('');
  const [returnHour, setReturnHour] = useState('18:00');
  
  const [location, setLocation] = useState(initialValues?.location || '');
  const [reason, setReason] = useState(initialValues?.reason || '');
  
  // File uploads
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Signature
  const [traineeSignature, setTraineeSignature] = useState('');
  
  // Errors & Validations
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate fields
    const newErrors: Record<string, string> = {};
    if (!personalNumber.trim()) newErrors.personalNumber = 'יש להזין מספר אישי';
    else if (!/^\d{7,8}$/.test(personalNumber.trim())) newErrors.personalNumber = 'מספר אישי לא תקין (חייב להכיל 7 או 8 ספרות)';
    
    if (!firstName.trim()) newErrors.firstName = 'שם פרטי הוא שדה חובה';
    if (!lastName.trim()) newErrors.lastName = 'שם משפחה הוא שדה חובה';
    if (!residence.trim()) newErrors.residence = 'יש למלא מקום מגורים קבוע';
    if (!departureDate) newErrors.departureDate = 'יש להזין תאריך יציאה';
    if (!returnDate) newErrors.returnDate = 'יש להזין תאריך חזרה';
    if (!location.trim()) newErrors.location = 'יש להזין יעד או מיקום יציאה';
    if (!reason.trim()) newErrors.reason = 'נא לפרט בהרחבה את סיבת היציאה';
    if (reason.trim().length < 10) newErrors.reason = 'פירוט הסיבה קצר מדי (לפחות 10 תווים)';
    
    // Require handwritten paper photo upload as specified
    if (attachedFiles.length === 0) {
      newErrors.attachedFiles = 'חובה לצלם ולהעלות את הבקש"צ שכתבת בכתב יד על גבי דף הנייר שסופק לך!';
    }

    // Date logical validations
    if (departureDate && returnDate) {
      const depTime = new Date(`${departureDate}T${departureHour}`);
      const retTime = new Date(`${returnDate}T${returnHour}`);
      if (retTime <= depTime) {
        newErrors.returnDate = 'תאריך ושעת החזרה חייבים להיות מאוחרים יותר משעת היציאה';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to first error
      const firstErrorKey = Object.keys(newErrors)[0];
      const element = document.getElementById(`field-${firstErrorKey === 'attachedFiles' ? 'file-drop-zone' : firstErrorKey}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);

    // Prepare data
    const finalDeparture = `${departureDate}T${departureHour}`;
    const finalReturn = `${returnDate}T${returnHour}`;
    const today = new Date().toISOString().split('T')[0];

    try {
      onSubmit({
        date: today,
        to: `קורס ${courseNumber}`,
        courseNumber,
        personalNumber: personalNumber.trim(),
        lastName: lastName.trim(),
        firstName: firstName.trim(),
        residence: residence.trim(),
        departureTime: finalDeparture,
        returnTime: finalReturn,
        location: location.trim(),
        reason: reason.trim(),
        attachedFiles,
        traineeSignature: '',
      });
    } finally {
      setTimeout(() => {
        setIsSubmitting(false);
      }, 800);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFiles = (files: FileList) => {
    const loadedFiles: Promise<AttachedFile>[] = Array.from(files).map((file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve({
            name: file.name,
            type: file.type,
            size: file.size,
            dataUrl: e.target?.result as string, // base64 representation
          });
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(loadedFiles).then((newFiles) => {
      setAttachedFiles((prev) => [...prev, ...newFiles]);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 font-sans text-right" id="bakshatz-request-form">
      {/* Intro info box */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-start gap-3 text-blue-900 text-sm leading-relaxed">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block mb-1">הגשת בקש"צ דיגיטלית</span>
          מלא את כל הפרטים הבאים בקפדנות. המערכת תייצר עבורך באופן אוטומטי את טופס בקשת החניך הרשמי ותשלח אותו לאישור המפקדים. תוכל לצרף אישורים נדרשים (כגון אישור רפואי, הזמנה לאירוע וכו') ישירות למערכת.
        </div>
      </div>

      {/* section 1: General Details */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-800">פרטי מגיש הבקשה</h3>
          <p className="text-xs text-slate-500">פרטים מזהים בהתאם למסמך השלישותי</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Course Number */}
          <div className="space-y-1.5" id="field-courseNumber">
            <label className="text-sm font-bold text-slate-700">מספר קורס:</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!!initialValues?.courseNumber}
                onClick={() => setCourseNumber('1807')}
                className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-all text-center ${
                  courseNumber === '1807'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-100'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                } ${initialValues?.courseNumber ? 'opacity-80 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                קורס 1807
              </button>
              <button
                type="button"
                disabled={!!initialValues?.courseNumber}
                onClick={() => setCourseNumber('1805')}
                className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-all text-center ${
                  courseNumber === '1805'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-100'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                } ${initialValues?.courseNumber ? 'opacity-80 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                קורס 1805
              </button>
            </div>
          </div>

          {/* Personal Number */}
          <div className="space-y-1.5" id="field-personalNumber">
            <label className="text-sm font-bold text-slate-700">מספר אישי (מ"א):</label>
            <input
              type="text"
              pattern="[0-9]*"
              inputMode="numeric"
              maxLength={8}
              value={personalNumber}
              disabled={!!initialValues?.personalNumber}
              onChange={(e) => setPersonalNumber(e.target.value.replace(/\D/g, ''))}
              placeholder="לדוגמה: 9876543"
              className={`w-full border ${errors.personalNumber ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 font-mono font-medium ${initialValues?.personalNumber ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white'}`}
            />
            {errors.personalNumber && (
              <p className="text-xs text-rose-600 flex items-center gap-1 font-medium mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.personalNumber}
              </p>
            )}
          </div>

          {/* First Name */}
          <div className="space-y-1.5" id="field-firstName">
            <label className="text-sm font-bold text-slate-700">שם פרטי:</label>
            <input
              type="text"
              value={firstName}
              disabled={!!initialValues?.firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="שם פרטי של החניך"
              className={`w-full border ${errors.firstName ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 font-medium ${initialValues?.firstName ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white'}`}
            />
            {errors.firstName && (
              <p className="text-xs text-rose-600 flex items-center gap-1 font-medium mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.firstName}
              </p>
            )}
          </div>

          {/* Last Name */}
          <div className="space-y-1.5" id="field-lastName">
            <label className="text-sm font-bold text-slate-700">שם משפחה:</label>
            <input
              type="text"
              value={lastName}
              disabled={!!initialValues?.lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="שם משפחה של החניך"
              className={`w-full border ${errors.lastName ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 font-medium ${initialValues?.lastName ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white'}`}
            />
            {errors.lastName && (
              <p className="text-xs text-rose-600 flex items-center gap-1 font-medium mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.lastName}
              </p>
            )}
          </div>

          {/* Residence */}
          <div className="space-y-1.5 md:col-span-2" id="field-residence">
            <label className="text-sm font-bold text-slate-700">מקום מגורים קבוע (עיר / יישוב):</label>
            <div className="relative">
              <MapPin className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={residence}
                onChange={(e) => setResidence(e.target.value)}
                placeholder="הזן עיר או יישוב (לדוגמה: ירושלים)"
                className={`w-full bg-white border ${errors.residence ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'} rounded-xl pr-10 pl-3 py-2.5 text-sm focus:outline-none focus:ring-2 font-medium`}
              />
            </div>
            {errors.residence && (
              <p className="text-xs text-rose-600 flex items-center gap-1 font-medium mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.residence}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* section 2: Departure details */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-800">פרטי היציאה והזמנים</h3>
          <p className="text-xs text-slate-500">מידע מפורט על שעות היציאה והחזרה של החניך</p>
        </div>

        {/* Departure Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5" id="field-departureDate">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-500" />
              תאריך יציאה:
            </label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className={`w-full bg-white border ${errors.departureDate ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 font-sans`}
            />
            {errors.departureDate && (
              <p className="text-xs text-rose-600 flex items-center gap-1 font-medium mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.departureDate}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-500" />
              שעת יציאה:
            </label>
            <input
              type="time"
              value={departureHour}
              onChange={(e) => setDepartureHour(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 font-sans"
            />
          </div>
        </div>

        {/* Return Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5" id="field-returnDate">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-500" />
              תאריך חזרה מתוכנן:
            </label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className={`w-full bg-white border ${errors.returnDate ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 font-sans`}
            />
            {errors.returnDate && (
              <p className="text-xs text-rose-600 flex items-center gap-1 font-medium mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.returnDate}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-500" />
              שעת חזרה מתוכננת:
            </label>
            <input
              type="time"
              value={returnHour}
              onChange={(e) => setReturnHour(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 font-sans"
            />
          </div>
        </div>

        {/* Destination Location */}
        <div className="space-y-1.5" id="field-location">
          <label className="text-sm font-bold text-slate-700">מיקום / יעד מבוקש ביציאה (איפה תשהה?):</label>
          <div className="relative">
            <MapPin className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="לדוגמה: אצל ההורים בירושלים / אולם שמחות בראשון לציון"
              className={`w-full bg-white border ${errors.location ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'} rounded-xl pr-10 pl-3 py-2.5 text-sm focus:outline-none focus:ring-2 font-medium`}
            />
          </div>
          {errors.location && (
            <p className="text-xs text-rose-600 flex items-center gap-1 font-medium mt-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.location}
            </p>
          )}
        </div>

        {/* Detailed Reason */}
        <div className="space-y-1.5" id="field-reason">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
            <AlignRight className="w-4 h-4 text-slate-500" />
            סיבה מפורטת ליציאה (נימוק לבקשה):
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={5}
            placeholder="פרט כאן בהרחבה את סיבת הבקשה. מומלץ לכתוב בצורה רהוטה וברורה למפקדים."
            className={`w-full bg-white border ${errors.reason ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 focus:ring-blue-500'} rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:ring-2 font-medium`}
          />
          <p className="text-[11px] text-slate-400">
            * סיבה מפורטת חיונית לקבלת החלטה מהירה על ידי סגל הפיקוד.
          </p>
          {errors.reason && (
            <p className="text-xs text-rose-600 flex items-center gap-1 font-medium mt-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.reason}
            </p>
          )}
        </div>
      </div>

      {/* section 3: Attachments / Files (Required Handwritten Photo) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
            צילום הבקש"צ בכתב יד <span className="text-rose-500 font-extrabold text-sm">*חובה*</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            עליך לרשום את כל פרטי הבקש"צ כפי שהזנת לעיל על גבי דף הנייר שסופק לך, לחתום עליו, לצלם אותו ולהעלות את התמונה כאן. המפקדים יאשרו את הבקשה רק לאחר בדיקת צילום הדף המקורי שכתבת.
          </p>
        </div>

        {/* Drag and Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerFileSelect}
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
            isDragging 
              ? 'border-blue-500 bg-blue-50/50 scale-[0.99]' 
              : 'border-slate-300 bg-slate-50 hover:bg-slate-100/80 hover:border-slate-400'
          }`}
          id="file-drop-zone"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            multiple
            className="hidden"
            accept="image/*,.pdf,.doc,.docx"
          />
          <div className="p-3 bg-white rounded-full shadow-xs text-blue-600 mb-3 border border-slate-100">
            <Upload className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-slate-800">גרור ושחרר את צילום הדף כאן או לחץ לבחירה</span>
          <span className="text-xs text-slate-400 mt-1">אנא העלה קובץ תמונה (JPG, PNG) של הדף הכתוב (עד 5MB)</span>
        </div>

        {errors.attachedFiles && (
          <p className="text-xs text-rose-600 flex items-center gap-1 font-bold mt-1.5" id="field-attachedFiles">
            <AlertCircle className="w-3.5 h-3.5" />
            {errors.attachedFiles}
          </p>
        )}

        {/* Attached Files List */}
        {attachedFiles.length > 0 && (
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 block">מסמכים וצילומים שצורפו ({attachedFiles.length}):</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {attachedFiles.map((file, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm shadow-2xs hover:bg-slate-100/50 transition-colors"
                >
                  <div className="flex items-center gap-2.5 truncate max-w-[80%]">
                    <div className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-500 shrink-0">
                      <File className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col text-right truncate">
                      <span className="font-medium text-xs text-slate-800 truncate">{file.name}</span>
                      <span className="text-[10px] text-slate-400">{(file.size / 1024).toFixed(1)} KB</span>
                    </div>
                  </div>
                  
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                    className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 transition-colors cursor-pointer"
                    title="מחק קובץ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-md hover:shadow-blue-100 cursor-pointer ${
            isSubmitting ? 'opacity-70 cursor-not-allowed pointer-events-none bg-blue-800' : ''
          }`}
          id="submit-bakshatz-btn"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              שולח בקשה במערכת... אנא המתן
            </>
          ) : (
            <>
              <Send className="w-5 h-5 rotate-180" />
              שלח בקשת בקש"צ לאישור המפקדים
            </>
          )}
        </button>
      </div>
    </form>
  );
}
