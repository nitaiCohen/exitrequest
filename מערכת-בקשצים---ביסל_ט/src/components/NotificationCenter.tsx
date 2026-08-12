import React from 'react';
import { AppNotification } from '../types';
import { Bell, BellOff, Check, Trash2, Calendar, Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface NotificationCenterProps {
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
  onNotificationClick?: (requestId: string) => void;
}

export default function NotificationCenter({ 
  notifications, 
  onMarkAsRead, 
  onClearAll,
  onNotificationClick 
}: NotificationCenterProps) {
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('he-IL', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' ' + new Date(dateStr).toLocaleDateString('he-IL', {
      day: 'numeric',
      month: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden font-sans text-right" id="notification-center-panel">
      {/* Header */}
      <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-5 h-5 text-blue-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[9px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </div>
          <span className="font-extrabold text-sm text-slate-800">התראות ועדכוני סטטוס</span>
        </div>

        {notifications.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-[10px] text-slate-400 hover:text-rose-600 font-bold transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            נקה הכל
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="max-h-[350px] overflow-y-auto divide-y divide-slate-100">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-slate-400 flex flex-col items-center">
            <BellOff className="w-8 h-8 opacity-25 mb-2 text-slate-500" />
            <span className="text-xs font-bold block">אין התראות חדשות</span>
            <span className="text-[10px] text-slate-400 mt-0.5">כל הבקש"צים מעודכנים בלוח הבקרה.</span>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => {
                onMarkAsRead(notif.id);
                if (onNotificationClick) {
                  onNotificationClick(notif.requestId);
                }
              }}
              className={`p-3.5 transition-all hover:bg-slate-50/70 cursor-pointer relative flex gap-3 ${!notif.isRead ? 'bg-blue-50/40' : ''}`}
            >
              {/* Unread dot */}
              {!notif.isRead && (
                <span className="absolute right-2 top-4 w-1.5 h-1.5 bg-blue-600 rounded-full" />
              )}

              {/* Status Icons */}
              <div className="shrink-0 mt-0.5">
                {notif.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                {notif.type === 'error' && <XCircle className="w-5 h-5 text-rose-600" />}
                {notif.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-500" />}
                {notif.type === 'info' && <Bell className="w-5 h-5 text-blue-500" />}
              </div>

              {/* Message Details */}
              <div className="flex-1 space-y-0.5 pr-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-xs text-slate-800">{notif.title}</span>
                  <span className="text-[9px] text-slate-400 font-medium whitespace-nowrap">{formatDate(notif.createdAt)}</span>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">{notif.message}</p>
              </div>

              {/* Individual read button */}
              {!notif.isRead && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkAsRead(notif.id);
                  }}
                  className="p-1 hover:bg-white border border-slate-200 rounded-md text-slate-400 hover:text-blue-600 transition-colors cursor-pointer self-center"
                  title="סמן כנקרא"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
