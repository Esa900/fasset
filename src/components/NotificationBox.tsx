import { useState } from 'react';
import type { User } from 'firebase/auth';
import { deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { Bell, Check, CheckCircle2, Clock, Copy, Trash2, XCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { copy } from '../i18n';
import type { Language, NotificationRecord, OrderRecord } from '../types';

interface NotificationBoxProps {
  lang: Language;
  user: User | null;
  notifications: NotificationRecord[];
  orders: OrderRecord[];
  loading: boolean;
  onSignIn: () => void;
}

type FilterTab = 'all' | 'unread' | 'delivered';

export function NotificationBox({
  lang,
  user,
  notifications,
  orders,
  loading,
  onSignIn,
}: NotificationBoxProps) {
  const t = copy[lang].notifications;
  const [filter, setFilter] = useState<FilterTab>('all');
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);

  const filteredNotifications = notifications.filter((item) => {
    if (filter === 'unread') return !item.isRead;
    if (filter === 'delivered') return item.type === 'coupon_delivered';
    return true;
  });

  const unreadItems = notifications.filter((n) => !n.isRead);

  const handleCopyCode = async (code: string, key: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeKey(key);
      window.setTimeout(() => setCopiedCodeKey(null), 2000);
    } catch {
      setCopiedCodeKey(null);
    }
  };

  const handleMarkRead = async (notifId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notifId), { isRead: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `notifications/${notifId}`);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadItems.length === 0) return;
    try {
      const batch = writeBatch(db);
      for (const item of unreadItems.slice(0, 25)) {
        batch.update(doc(db, 'notifications', item.id), { isRead: true });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'notifications');
    }
  };

  const handleDeleteNotification = async (notifId: string) => {
    try {
      await deleteDoc(doc(db, 'notifications', notifId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `notifications/${notifId}`);
    }
  };

  const formatTimestamp = (ts?: { toDate: () => Date }) => {
    if (!ts) return '';
    return ts.toDate().toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <section
      id="notifications"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-200"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.sectionTitle}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{t.sectionSubtitle}</p>
        </div>

        {user && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {(['all', 'unread', 'delivered'] as FilterTab[]).map((tabKey) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setFilter(tabKey)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tabKey
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.tabs[tabKey]}
                </button>
              ))}
            </div>

            {unreadItems.length > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.markAllRead}
              </button>
            )}
          </div>
        )}
      </div>

      {!user ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <Bell className="w-8 h-8 text-slate-400 mx-auto mb-3" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900">
            {t.emptySignedOutTitle}
          </h3>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            {t.emptySignedOutDesc}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-5 px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            {copy[lang].checkout.signInBtn}
          </button>
        </div>
      ) : loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
          Loading notifications...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 columns: Live Notification Box */}
          <div className="lg:col-span-7 space-y-4">
            {filteredNotifications.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" aria-hidden="true" />
                <h3 className="text-base font-semibold text-slate-900">
                  {t.emptyTitle}
                </h3>
                <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                  {t.emptyDesc}
                </p>
              </div>
            ) : (
              filteredNotifications.map((item) => {
                const isDelivered = item.type === 'coupon_delivered';
                const isRejected = item.type === 'order_rejected';

                return (
                  <article
                    key={item.id}
                    className={`bg-white border rounded-xl p-5 transition-colors ${
                      !item.isRead ? 'border-emerald-300' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          {isDelivered ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.statusDelivered}
                            </span>
                          ) : isRejected ? (
                            <span className="inline-flex items-center gap-1 font-medium text-rose-700">
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.statusRejected}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.statusSubmitted}
                            </span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{t.orderRef} #{item.orderId.slice(0, 6)}</span>
                          {item.createdAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{formatTimestamp(item.createdAt)}</span>
                            </>
                          )}
                        </div>

                        <h3 className="text-base font-semibold text-slate-900">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {item.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!item.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(item.id)}
                            className="text-xs font-medium text-emerald-700 hover:underline whitespace-nowrap cursor-pointer"
                          >
                            {t.markRead}
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={t.deleteItem}
                          onClick={() => handleDeleteNotification(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Delivered Fasset Coupon Codes */}
                    {item.couponCodes && item.couponCodes.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                        {item.couponCodes.map((code, idx) => {
                          const codeKey = `${item.id}-${idx}`;
                          const isCopied = copiedCodeKey === codeKey;
                          return (
                            <div
                              key={codeKey}
                              className="flex items-center justify-between gap-3 bg-emerald-50/70 border border-emerald-200 rounded-lg px-4 py-3"
                            >
                              <code className="text-base font-mono font-semibold text-emerald-900 tracking-wide select-all">
                                {code}
                              </code>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(code, codeKey)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.copiedCode}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.copyCode}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {/* Right 5 columns: Recent Payment Submissions Summary */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 pb-3 border-b border-slate-200">
              {t.recentOrdersTitle}
            </h3>

            {orders.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                {t.emptyTitle}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <li key={order.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        ${order.expectedAmountUsdt.toFixed(2)} USDT
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          order.status === 'delivered'
                            ? 'text-emerald-700'
                            : order.status === 'rejected'
                            ? 'text-rose-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {order.status === 'delivered'
                          ? t.statusDelivered
                          : order.status === 'rejected'
                          ? t.statusRejected
                          : t.statusSubmitted}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono truncate max-w-[200px]">
                        {t.txLabel}: {order.txId}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {t.qtyLabel}: {order.quantity}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
