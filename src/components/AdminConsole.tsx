import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { Check, CheckCircle2, ExternalLink, Plus, Search, Trash2, XCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { copy } from '../i18n';
import {
  COUPON_CODE_REGEX,
  TRC20_REGEX,
  type CouponRecord,
  type Language,
  type OrderRecord,
  type StoreConfig,
  type TronVerifyResponse,
} from '../types';

interface AdminConsoleProps {
  lang: Language;
  user: User;
  config: StoreConfig;
}

type AdminTab = 'orders' | 'inventory' | 'settings';

export function AdminConsole({ lang, user, config }: AdminConsoleProps) {
  const t = copy[lang].admin;
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);

  const [customCodesByOrder, setCustomCodesByOrder] = useState<Record<string, string>>({});
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);

  const [tronStatusByOrder, setTronStatusByOrder] = useState<Record<string, TronVerifyResponse>>({});
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);

  const [bulkCodesText, setBulkCodesText] = useState('');
  const [addingCodes, setAddingCodes] = useState(false);

  const [trc20Input, setTrc20Input] = useState(config.trc20Address);
  const [couponValueInput, setCouponValueInput] = useState(String(config.couponValueUsd));
  const [salePriceInput, setSalePriceInput] = useState(String(config.salePriceUsd));
  const [deliveryTextInput, setDeliveryTextInput] = useState(config.estimatedDeliveryText);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setTrc20Input(config.trc20Address);
    setCouponValueInput(String(config.couponValueUsd));
    setSalePriceInput(String(config.salePriceUsd));
    setDeliveryTextInput(config.estimatedDeliveryText);
  }, [config]);

  useEffect(() => {
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        setOrders(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'orders')
    );

    const couponsQuery = query(
      collection(db, 'coupons'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubCoupons = onSnapshot(
      couponsQuery,
      (snap) => {
        setCoupons(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CouponRecord, 'id'>) }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'coupons')
    );

    return () => {
      unsubOrders();
      unsubCoupons();
    };
  }, []);

  const availableCoupons = coupons.filter((c) => c.status === 'available');
  const pendingOrders = orders.filter((o) => o.status === 'pending');

  const handleVerifyOnTron = async (order: OrderRecord) => {
    setActionError(null);
    setVerifyingOrderId(order.id);
    try {
      const res = await fetch(`/api/tron/verify/${encodeURIComponent(order.txId)}`);
      const data = (await res.json()) as TronVerifyResponse;
      setTronStatusByOrder((prev) => ({ ...prev, [order.id]: data }));
    } catch (error) {
      setTronStatusByOrder((prev) => ({
        ...prev,
        [order.id]: {
          verified: false,
          reason: error instanceof Error ? error.message : 'Network error',
        },
      }));
    } finally {
      setVerifyingOrderId(null);
    }
  };

  const handleApproveOrder = async (order: OrderRecord) => {
    setActionError(null);
    const manualRaw = (customCodesByOrder[order.id] || '').trim();
    let codesToSend: string[] = [];
    const poolCouponsToClaim: CouponRecord[] = [];

    if (manualRaw.length > 0) {
      codesToSend = manualRaw
        .split(/[\s,]+/)
        .map((c) => c.trim())
        .filter(Boolean);
    } else if (availableCoupons.length >= order.quantity) {
      const selected = availableCoupons.slice(0, order.quantity);
      codesToSend = selected.map((c) => c.code);
      poolCouponsToClaim.push(...selected);
    } else {
      setActionError(
        lang === 'bn'
          ? `স্টকে পর্যাপ্ত কুপন কোড নেই (${order.quantity}টি প্রয়োজন)। অনুগ্রহ করে কোড লিখুন অথবা Coupon Stock থেকে কোড যোগ করুন।`
          : `Not enough available codes in pool (need ${order.quantity}). Enter codes manually or add stock in Coupon Stock.`
      );
      return;
    }

    if (codesToSend.length !== order.quantity) {
      setActionError(
        lang === 'bn'
          ? `এই অর্ডারে ঠিক ${order.quantity}টি কুপন কোড প্রয়োজন।`
          : `Please provide exactly ${order.quantity} coupon code(s) for this order.`
      );
      return;
    }

    for (const code of codesToSend) {
      if (!COUPON_CODE_REGEX.test(code)) {
        setActionError(
          `Invalid coupon code "${code}". Use 4–64 characters (letters, numbers, - or _).`
        );
        return;
      }
    }

    setProcessingOrderId(order.id);
    try {
      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', order.id);
      batch.update(orderRef, {
        status: 'delivered',
        deliveredCodes: codesToSend,
        updatedAt: serverTimestamp(),
      });

      for (const couponDoc of poolCouponsToClaim) {
        batch.update(doc(db, 'coupons', couponDoc.id), {
          status: 'assigned',
          assignedOrderId: order.id,
          assignedToUid: order.buyerUid,
          updatedAt: serverTimestamp(),
        });
      }

      const notifRef = doc(collection(db, 'notifications'));
      const title =
        lang === 'bn'
          ? `আপনার Fasset কুপন কোড প্রস্তুত! ($${order.couponValueUsd.toFixed(2)} ডিসকাউন্ট)`
          : `Your Fasset Promo Code is Ready! ($${order.couponValueUsd.toFixed(2)} Value)`;
      const message =
        lang === 'bn'
          ? `আপনার $${order.expectedAmountUsdt.toFixed(2)} USDT (TRC20) পেমেন্ট নিশ্চিত হয়েছে। নিচের কোডটি কপি করে Fasset-এ ব্যবহার করুন।`
          : `Your $${order.expectedAmountUsdt.toFixed(2)} USDT (TRC20) payment is verified. Copy your Fasset promo code below.`;

      batch.set(notifRef, {
        recipientUid: order.buyerUid,
        orderId: order.id,
        type: 'coupon_delivered',
        title: title.slice(0, 160),
        message: message.slice(0, 500),
        couponCodes: codesToSend,
        isRead: false,
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setCustomCodesByOrder((prev) => ({ ...prev, [order.id]: '' }));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${order.id}`);
    } finally {
      setProcessingOrderId(null);
    }
  };

  const handleRejectOrder = async (order: OrderRecord) => {
    setActionError(null);
    const reason = rejectReason.trim() || 'TRC20 payment could not be verified.';
    setProcessingOrderId(order.id);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), {
        status: 'rejected',
        rejectionReason: reason.slice(0, 240),
        updatedAt: serverTimestamp(),
      });

      const notifRef = doc(collection(db, 'notifications'));
      batch.set(notifRef, {
        recipientUid: order.buyerUid,
        orderId: order.id,
        type: 'order_rejected',
        title:
          lang === 'bn'
            ? 'পেমেন্ট যাচাই সম্পন্ন হয়নি'
            : 'Payment Verification Declined',
        message: reason.slice(0, 500),
        couponCodes: [],
        isRead: false,
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setRejectingOrderId(null);
      setRejectReason('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${order.id}`);
    } finally {
      setProcessingOrderId(null);
    }
  };

  const handleAddCodes = async (codes: string[]) => {
    setActionError(null);
    const validCodes = codes
      .map((c) => c.trim())
      .filter((c) => COUPON_CODE_REGEX.test(c));

    if (validCodes.length === 0) {
      setActionError('Enter valid coupon codes (4–64 chars, letters, numbers, - or _).');
      return;
    }

    setAddingCodes(true);
    try {
      const batch = writeBatch(db);
      for (const code of validCodes.slice(0, 30)) {
        const ref = doc(collection(db, 'coupons'));
        batch.set(ref, {
          code,
          valueUsd: config.couponValueUsd,
          status: 'available',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setBulkCodesText('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'coupons');
    } finally {
      setAddingCodes(false);
    }
  };

  const handleAddSampleCodes = () => {
    const samples = Array.from({ length: 3 }, () => {
      const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      return `FASSET-899-${suffix}`;
    });
    void handleAddCodes(samples);
  };

  const handleDeleteCoupon = async (couponId: string) => {
    try {
      await deleteDoc(doc(db, 'coupons', couponId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `coupons/${couponId}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setSettingsMessage(null);

    const trimmedAddr = trc20Input.trim();
    const valUsd = Number(couponValueInput);
    const saleUsd = Number(salePriceInput);

    if (!TRC20_REGEX.test(trimmedAddr)) {
      setActionError(
        'Invalid TRC20 wallet address. Must start with T and be 34 base58 characters.'
      );
      return;
    }

    if (!Number.isFinite(valUsd) || valUsd <= 0 || !Number.isFinite(saleUsd) || saleUsd <= 0) {
      setActionError('Prices must be positive numbers.');
      return;
    }

    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'store_config', 'main'), {
        trc20Address: trimmedAddr,
        couponValueUsd: valUsd,
        salePriceUsd: saleUsd,
        productTitle: config.productTitle,
        estimatedDeliveryText: deliveryTextInput.trim() || config.estimatedDeliveryText,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      setSettingsMessage(t.settingsSaved);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'store_config/main');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.title}</h1>
          <p className="text-sm text-slate-600 mt-1">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <span className="text-xs text-slate-500 block">{t.pendingCount}</span>
            <span className="font-mono font-bold tabular-nums text-amber-700 text-lg">
              {pendingOrders.length}
            </span>
          </div>
          <div className="border-l border-slate-200 pl-6">
            <span className="text-xs text-slate-500 block">{t.availableCodesCount}</span>
            <span className="font-mono font-bold tabular-nums text-emerald-700 text-lg">
              {availableCoupons.length}
            </span>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg w-fit my-6">
        {(['orders', 'inventory', 'settings'] as AdminTab[]).map((tabKey) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => {
              setActiveTab(tabKey);
              setActionError(null);
            }}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tabKey
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.tabs[tabKey]}
          </button>
        ))}
      </div>

      {actionError && (
        <div
          role="alert"
          className="mb-6 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg p-3.5"
        >
          {actionError}
        </div>
      )}

      {/* TAB 1: ORDERS QUEUE */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No payment submissions yet.
            </div>
          ) : (
            orders.map((order) => {
              const tronInfo = tronStatusByOrder[order.id];
              const isPending = order.status === 'pending';

              return (
                <div
                  key={order.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span
                          className={`font-semibold ${
                            order.status === 'delivered'
                              ? 'text-emerald-700'
                              : order.status === 'rejected'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {order.status.toUpperCase()}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">#{order.id.slice(0, 8)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{order.buyerEmail}</span>
                      </div>
                      <p className="text-base font-semibold text-slate-900 font-mono tabular-nums">
                        ${order.expectedAmountUsdt.toFixed(2)} USDT ({order.quantity}× ${config.couponValueUsd.toFixed(2)} Coupon)
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerifyOnTron(order)}
                        disabled={verifyingOrderId === order.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {verifyingOrderId === order.id ? t.verifyingTron : t.verifyTron}
                        </span>
                      </button>
                      <a
                        href={`https://tronscan.org/#/transaction/${encodeURIComponent(order.txId)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
                      >
                        <span>Tronscan</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                    <div>
                      <span className="text-slate-500 block">Sender / Contact</span>
                      <span className="font-mono text-slate-900 break-all">{order.senderWallet}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-500 block">Transaction Hash (TxID)</span>
                      <span className="font-mono text-slate-900 break-all">{order.txId}</span>
                    </div>
                    {order.note && (
                      <div className="sm:col-span-3 pt-1 border-t border-slate-200">
                        <span className="text-slate-500">Note: </span>
                        <span className="text-slate-800">{order.note}</span>
                      </div>
                    )}
                  </div>

                  {tronInfo && (
                    <div
                      className={`text-xs rounded-lg p-3 border ${
                        tronInfo.verified
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      {tronInfo.verified ? (
                        <span className="font-medium">
                          TRON Confirmed: {tronInfo.usdtTransfer?.amountUsdt ?? '?'} {tronInfo.usdtTransfer?.symbol ?? 'USDT'} → {tronInfo.usdtTransfer?.toAddress ?? 'N/A'}
                        </span>
                      ) : (
                        <span>TRON Check: {tronInfo.reason || 'Not confirmed on mainnet.'}</span>
                      )}
                    </div>
                  )}

                  {isPending && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-slate-100">
                      <input
                        type="text"
                        value={customCodesByOrder[order.id] || ''}
                        onChange={(e) =>
                          setCustomCodesByOrder((prev) => ({ ...prev, [order.id]: e.target.value }))
                        }
                        placeholder={
                          availableCoupons.length >= order.quantity
                            ? `Optional override (auto-picks ${order.quantity} from stock)`
                            : t.customCodePlaceholder
                        }
                        className="flex-1 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                      <button
                        type="button"
                        disabled={processingOrderId === order.id}
                        onClick={() => handleApproveOrder(order)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>{t.approveDeliver}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectingOrderId(order.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-700 border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>{t.rejectOrder}</span>
                      </button>
                    </div>
                  )}

                  {rejectingOrderId === order.id && (
                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder={t.rejectReasonPlaceholder}
                        className="flex-1 px-3 py-2 text-xs border border-rose-300 rounded-lg text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => handleRejectOrder(order)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                      >
                        {t.confirmReject}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectingOrderId(null)}
                        className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  )}

                  {order.status === 'delivered' && order.deliveredCodes.length > 0 && (
                    <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 font-mono">
                      Delivered: {order.deliveredCodes.join(', ')}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: COUPON INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">{t.addCodesTitle}</h2>
            <textarea
              rows={5}
              value={bulkCodesText}
              onChange={(e) => setBulkCodesText(e.target.value)}
              placeholder={t.addCodesPlaceholder}
              className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={addingCodes}
                onClick={() => handleAddCodes(bulkCodesText.split(/\r?\n/))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.addCodesBtn}</span>
              </button>
              <button
                type="button"
                disabled={addingCodes}
                onClick={handleAddSampleCodes}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                {t.generateSampleBtn}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
              Coupon Codes ({coupons.length})
            </h2>
            {coupons.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No coupon codes in inventory yet. Add codes or generate sample codes on the left.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {coupons.map((c) => (
                  <li key={c.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3">
                      <code className="font-mono font-semibold text-slate-900">{c.code}</code>
                      <span className="font-mono tabular-nums text-slate-500">
                        ${c.valueUsd.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-medium ${
                          c.status === 'available' ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {c.status === 'available' ? 'Available' : 'Assigned'}
                      </span>
                      {c.status === 'available' && (
                        <button
                          type="button"
                          aria-label="Delete coupon"
                          onClick={() => handleDeleteCoupon(c.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: STORE SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <h2 className="text-base font-semibold text-slate-900">{t.settingsTitle}</h2>

          <div>
            <label htmlFor="trc20Addr" className="block text-xs font-medium text-slate-700 mb-1">
              {t.trc20InputLabel}
            </label>
            <input
              id="trc20Addr"
              type="text"
              required
              value={trc20Input}
              onChange={(e) => setTrc20Input(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="valUsd" className="block text-xs font-medium text-slate-700 mb-1">
                {t.valueUsdLabel}
              </label>
              <input
                id="valUsd"
                type="number"
                step="0.01"
                required
                value={couponValueInput}
                onChange={(e) => setCouponValueInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="saleUsd" className="block text-xs font-medium text-slate-700 mb-1">
                {t.salePriceLabel}
              </label>
              <input
                id="saleUsd"
                type="number"
                step="0.01"
                required
                value={salePriceInput}
                onChange={(e) => setSalePriceInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg text-slate-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="deliveryText" className="block text-xs font-medium text-slate-700 mb-1">
              {t.deliveryTimeLabel}
            </label>
            <input
              id="deliveryText"
              type="text"
              required
              value={deliveryTextInput}
              onChange={(e) => setDeliveryTextInput(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900"
            />
          </div>

          {settingsMessage && (
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{settingsMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            {savingSettings ? 'Saving...' : t.saveSettingsBtn}
          </button>
        </form>
      )}
    </section>
  );
}
