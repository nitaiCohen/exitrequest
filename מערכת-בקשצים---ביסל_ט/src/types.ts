export interface AttachedFile {
  name: string;
  type: string;
  size: number;
  dataUrl?: string; // Simulated file content
}

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  createdAt: string; // ISO String
  date: string; // Form date (YYYY-MM-DD)
  to?: string; // Recipient (optional now)
  courseNumber?: string; // Course Number (e.g., "1805" or "1807")
  
  // Trainee details (from paper Appendix A)
  personalNumber: string; // מספר אישי
  lastName: string; // שם משפחה
  firstName: string; // שם פרטי
  residence: string; // מקום מגורים
  
  // Request details
  departureTime: string; // שעת ותאריך יציאה
  returnTime: string; // שעת ותאריך חזרה
  location: string; // מיקום
  reason: string; // סיבה מפורטת ליציאה
  
  // Attachments
  attachedFiles: AttachedFile[];
  
  // Signatures & Status (Trainee)
  traineeSignature: string; // Base64 data-url or text signature
  status: RequestStatus;
  
  // Commander fields (from paper Appendix A)
  commanderComments?: string; // הערות מפקד הקורס / מפקד מקצועי
  commanderSignature?: string; // חתימת מפקד הקורס
  commanderSignDate?: string;
  
  // Deputy / Authorized Officer fields (מ"ע)
  deputyComments?: string; // הערות מ"ע
  deputySignature?: string; // חתימת מ"ע
  deputySignDate?: string;

  // Additional conditions or dependencies
  conditions?: string; // תנאים מסוימים או תלות בגורם אחר (e.g., מותנה בשמירה)
  rejectionReason?: string; // סיבת דחייה
}

export interface AppNotification {
  id: string;
  requestId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
  createdAt: string;
  isRead: boolean;
}

export type UserRole = 'trainee' | 'commander';

export interface EditLog {
  id: string;
  requestId: string;
  traineeName: string;
  personalNumber: string;
  editedAt: string; // ISO String
  changes: {
    field: string;
    fieldLabel: string;
    oldValue: string;
    newValue: string;
  }[];
}

