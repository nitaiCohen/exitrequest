import React, { useState } from 'react';
import { User, Users, ShieldAlert, Key, HelpCircle, CheckCircle } from 'lucide-react';

interface LoginGatewayProps {
  onTraineeLogin: (personalNumber: string, fullName: string, courseNumber: string) => void;
  onCommanderLogin: () => void;
}

export default function LoginGateway({ onTraineeLogin, onCommanderLogin }: LoginGatewayProps) {
  const [activeTab, setActiveTab] = useState<'trainee' | 'commander'>('trainee');
  
  // Trainee fields
  const [traineeName, setTraineeName] = useState('');
  const [traineeId, setTraineeId] = useState('');
  const [courseNumber, setCourseNumber] = useState<'1807' | '1805'>('1807');
  const [traineeError, setTraineeError] = useState('');

  // Commander fields
  const [passcode, setPasscode] = useState('');
  const [commanderError, setCommanderError] = useState('');

  const handleTraineeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTraineeError('');

    if (!traineeName.trim()) {
      setTraineeError('יש להזין שם מלא');
      return;
    }
    if (traineeName.trim().length < 3) {
      setTraineeError('השם שהוזן קצר מדי');
      return;
    }
    
    const idClean = traineeId.replace(/\D/g, '');
    if (!idClean) {
      setTraineeError('יש להזין מספר אישי');
      return;
    }
    if (idClean.length < 7 || idClean.length > 8) {
      setTraineeError('מספר אישי חייב להכיל בין 7 ל-8 ספרות');
      return;
    }

    onTraineeLogin(idClean, traineeName.trim(), courseNumber);
  };

  const handleCommanderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCommanderError('');

    const cleanPass = passcode.trim();
    if (!cleanPass) {
      setCommanderError('יש להזין קוד גישה');
      return;
    }

    if (cleanPass === '18051807') {
      onCommanderLogin();
    } else {
      setCommanderError('קוד גישה שגוי! נסה שנית.');
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 sm:my-16" id="login-gateway-container">
      {/* Decorative Badge */}
      <div className="text-center space-y-3 mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-slate-900 border border-slate-700 text-blue-400 rounded-2xl shadow-lg shadow-slate-200">
          <svg className="w-8 h-8" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8">
            <circle cx="50" cy="50" r="40" strokeDasharray="3 3" />
            <path d="M50 15 L50 85 M15 50 L85 50" />
            <circle cx="50" cy="50" r="10" fill="currentColor" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">התחברות</h2>
          <p className="text-xs text-slate-500 font-medium">מערכת בקש"צים דיגיטלית - קורס 1805 / 1807 ביסל"ט</p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden">
        {/* Tabs switcher */}
        <div className="flex border-b border-slate-100 bg-slate-50 p-1.5 gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('trainee');
              setTraineeError('');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTab === 'trainee'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            id="login-tab-trainee"
          >
            <User className="w-4 h-4 text-blue-500" />
            <span>פורטל חניכים</span>
          </button>
          
          <button
            type="button"
            onClick={() => {
              setActiveTab('commander');
              setCommanderError('');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTab === 'commander'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            id="login-tab-commander"
          >
            <Users className="w-4 h-4 text-emerald-600" />
            <span>סגל פיקוד</span>
          </button>
        </div>

        {/* Tab Forms body */}
        <div className="p-6 sm:p-8">
          {activeTab === 'trainee' ? (
            <form onSubmit={handleTraineeSubmit} className="space-y-5" id="trainee-login-form">
              <div className="text-right space-y-1">
                <h3 className="text-base font-extrabold text-slate-800">הזדהות חניך בקורס</h3>
                <p className="text-xs text-slate-400">הזן את פרטיך האישיים כדי להגיש בקש"צ או לעקוב אחר החלטות סגל</p>
              </div>

              {traineeError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{traineeError}</span>
                </div>
              )}

              {/* Trainee Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">שם מלא (פרטי ומשפחה):</label>
                <input
                  type="text"
                  value={traineeName}
                  onChange={(e) => setTraineeName(e.target.value)}
                  placeholder="לדוגמה: אביב לוי"
                  className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-850"
                  id="trainee-login-name-input"
                />
              </div>

              {/* Personal Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">מספר אישי (מ"א):</label>
                <input
                  type="text"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  maxLength={8}
                  value={traineeId}
                  onChange={(e) => setTraineeId(e.target.value.replace(/\D/g, ''))}
                  placeholder="לדוגמה: 8214356"
                  className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-mono font-medium text-slate-850 text-right"
                  id="trainee-login-id-input"
                />
              </div>

              {/* Course Selector Segmented Controller */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">מספר קורס</label>
                <div className="grid grid-cols-2 gap-3 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setCourseNumber('1807')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                      courseNumber === '1807'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                    id="login-course-1807-btn"
                  >
                    קורס 1807
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseNumber('1805')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                      courseNumber === '1805'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                    id="login-course-1805-btn"
                  >
                    קורס 1805
                  </button>
                </div>
              </div>

              {/* Submit Trainee */}
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-slate-200 cursor-pointer mt-4"
                id="trainee-login-submit-btn"
              >
                <CheckCircle className="w-4 h-4 text-blue-400" />
                <span>כניסה למערכת בקש"צים</span>
              </button>

              <div className="pt-2 flex items-start gap-1.5 text-[10px] text-slate-400 font-medium">
                <HelpCircle className="w-3.5 h-3.5 shrink-0 text-slate-300" />
                <span>שים לב: המידע מאובטח ושמור. חניכים אחרים אינם יכולים לצפות בפרטי הבקשות שלך.</span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCommanderSubmit} className="space-y-5" id="commander-login-form">
              <div className="text-right space-y-1">
                <h3 className="text-base font-extrabold text-slate-800">אימות סגל פיקוד ושלישות</h3>
                <p className="text-xs text-slate-400">הזן את קוד הגישה הסגור של סגל המפקדים ביסל"ט</p>
              </div>

              {commanderError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{commanderError}</span>
                </div>
              )}

              {/* Passcode input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">קוד גישה לסגל:</label>
                <div className="relative">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Key className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="הזן סיסמת סגל"
                    className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl pr-10 pl-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all font-mono font-semibold text-slate-800 text-right"
                    id="commander-login-pass-input"
                  />
                </div>
              </div>



              {/* Submit Commander */}
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-100 cursor-pointer mt-4"
                id="commander-login-submit-btn"
              >
                <Key className="w-4 h-4 text-emerald-200" />
                <span>התחבר כסגל פיקוד</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
