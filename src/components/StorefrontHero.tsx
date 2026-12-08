import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { Check, Copy, Minus, Plus, QrCode, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { copy } from '../i18n';
import { TXID_REGEX, type Language, type StoreConfig } from '../types';

interface StorefrontHeroProps {
  lang: Language;
  user: User | null;
  config: StoreConfig;
  onSignIn: () => void;
  onJumpToNotifications: () => void;
}

const SHOWCASE_IMAGE_PATH = '/src/assets/images/fasset_voucher_showcase_1796719458107.jpg';

export function StorefrontHero({
  lang,
  user,
  config,
  onSignIn,
  onJumpToNotifications,
}: StorefrontHeroProps) {
  const tHero = copy[lang].hero;
  const tPay = copy[lang].checkout;

  const [imgFailed, setImgFailed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [showQr, setShowQr] = useState(true);

  const [senderWallet, setSenderWallet] = useState('');
  const [txId, setTxId] = useState('');
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccessOrderId, setSubmitSuccessOrderId] = useState<string | null>(null);

  const totalDueUsdt = Number((config.salePriceUsd * quantity).toFixed(2));
  const totalCouponValue = Number((config.couponValueUsd * quantity).toFixed(2));
  const savingsPerCode = Number((config.couponValueUsd - config.salePriceUsd).toFixed(2));

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(config.trc20Address);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitSuccessOrderId(null);

    if (!user) {
      onSignIn();
      return;
    }

    const cleanSender = senderWallet.trim();
    const cleanTxId = txId.trim();
    const cleanNote = note.trim();

    if (cleanSender.length < 4 || cleanSender.length > 100) {
      setFormError(
        lang === 'bn'
          ? 'অনুগ্রহ করে সঠিক Sender Wallet অ্যাড্রেস বা যোগাযোগ লিখুন (কমপক্ষে ৪ অক্ষর)।'
          : 'Please enter a valid sender wallet or contact handle (4–100 characters).'
      );
      return;
    }

    if (!TXID_REGEX.test(cleanTxId)) {
      setFormError(
        lang === 'bn'
          ? 'অনুগ্রহ করে সঠিক Transaction Hash (TxID) দিন (শুধুমাত্র অক্ষর, সংখ্যা, - বা _, কমপক্ষে ৮ অক্ষর)।'
          : 'Please enter a valid Transaction Hash (TxID) using letters, numbers, - or _ (8–128 chars).'
      );
      return;
    }

    if (cleanNote.length > 300) {
      setFormError(
        lang === 'bn'
          ? 'নোট ৩০০ অক্ষরের মধ্যে রাখুন।'
          : 'Note must be 300 characters or fewer.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const orderRef = doc(collection(db, 'orders'));
      const notifRef = doc(collection(db, 'notifications'));

      const orderPayload: Record<string, unknown> = {
        buyerUid: user.uid,
        buyerEmail: (user.email || 'user@example.com').slice(0, 160),
        buyerName: (user.displayName || user.email || 'Customer').slice(0, 120),
        senderWallet: cleanSender,
        txId: cleanTxId,
        quantity,
        expectedAmountUsdt: totalDueUsdt,
        couponValueUsd: totalCouponValue,
        status: 'pending',
        deliveredCodes: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (cleanNote.length > 0) {
        orderPayload.note = cleanNote;
      }

      const notifTitle =
        lang === 'bn'
          ? `পেমেন্ট রিসিভ হয়েছে ($${totalDueUsdt.toFixed(2)} USDT)`
          : `Payment Submitted ($${totalDueUsdt.toFixed(2)} USDT)`;

      const notifMessage =
        lang === 'bn'
          ? `আপনার TxID (${cleanTxId.slice(0, 12)}...) যাচাইয়ের জন্য জমা হয়েছে। একটু পরই $${totalCouponValue.toFixed(2)} Fasset কুপন কোড এখানে পৌঁছে যাবে।`
          : `Your TxID (${cleanTxId.slice(0, 12)}...) is queued for TRC20 verification. Your $${totalCouponValue.toFixed(2)} Fasset coupon code will arrive here shortly.`;

      const batch = writeBatch(db);
      batch.set(orderRef, orderPayload);
      batch.set(notifRef, {
        recipientUid: user.uid,
        orderId: orderRef.id,
        type: 'order_submitted',
        title: notifTitle.slice(0, 160),
        message: notifMessage.slice(0, 500),
        couponCodes: [],
        isRead: false,
        createdAt: serverTimestamp(),
      });

      await batch.commit();

      setSubmitSuccessOrderId(orderRef.id);
      setTxId('');
      setNote('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'orders');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="offer" className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Offer Showcase & Pricing Value */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <p className="text-xs font-medium text-emerald-700 tracking-wide">
              {tHero.kicker}
            </p>

            <h1
              className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.18]"
              style={{ textWrap: 'balance' }}
            >
              {tHero.headlinePrefix}
              <span className="text-emerald-700">{tHero.headlineHighlight}</span>
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              {tHero.subheadline}
            </p>
          </div>

          {/* Commercial Showcase Visual */}
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-video">
            {!imgFailed ? (
              <img
                src={SHOWCASE_IMAGE_PATH}
                alt="Fasset $8.99 Digital Discount Voucher Card"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex flex-col items-center justify-center p-8 text-white">
                <ShieldCheck className="w-10 h-10 text-emerald-400 mb-3" aria-hidden="true" />
                <p className="text-lg font-semibold">Fasset $8.99 Discount Voucher</p>
                <p className="text-sm text-slate-300 mt-1">Pay $7.00 via USDT (TRC20)</p>
              </div>
            )}
          </div>

          {/* Pricing Breakdown Strip (No nested cards, hairline dividers) */}
          <div className="grid grid-cols-3 border-y border-slate-200 py-5 gap-4">
            <div>
              <p className="text-xs text-slate-500">{tHero.valueLabel}</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-400 line-through">
                ${config.couponValueUsd.toFixed(2)}
              </p>
            </div>
            <div className="border-l border-slate-200 pl-4">
              <p className="text-xs text-slate-500">{tHero.payLabel}</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700">
                ${config.salePriceUsd.toFixed(2)}
              </p>
            </div>
            <div className="border-l border-slate-200 pl-4">
              <p className="text-xs text-slate-500">{tHero.saveLabel}</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                ${savingsPerCode.toFixed(2)}{' '}
                <span className="text-xs font-sans font-normal text-slate-500">
                  {tHero.perCode}
                </span>
              </p>
            </div>
          </div>

          {/* 3-Step Guide */}
          <div id="how-it-works" className="pt-2">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              {tHero.howTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {tHero.steps.map((step) => (
                <div key={step.num} className="space-y-1.5">
                  <p className="text-xs font-mono font-semibold text-emerald-700">
                    {step.num}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous USDT (TRC20) Payment Checkout */}
        <div id="pay-usdt" className="lg:col-span-5 flex flex-col">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {tPay.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tPay.networkNote} · {config.estimatedDeliveryText}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                  TRC20
                </span>
              </div>

              {/* Quantity & Total Calculator */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-medium text-slate-600 block">
                    {tPay.quantityLabel}
                  </span>
                  <div className="mt-1.5 inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="p-2.5 text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 rounded-l-lg transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-mono font-semibold tabular-nums text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                      disabled={quantity >= 5}
                      className="p-2.5 text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 rounded-r-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-500 block">
                    {tPay.totalTransferLabel}
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
                    ${totalDueUsdt.toFixed(2)} USDT
                  </span>
                  <span className="text-xs text-slate-500 font-mono tabular-nums block">
                    {tPay.totalValueLabel}: ${totalCouponValue.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Official USDT TRC20 Wallet Address & QR */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700">
                    {tPay.walletLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowQr((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showQr ? 'Hide QR' : 'Show QR'}</span>
                  </button>
                </div>

                {showQr && (
                  <div className="flex items-center gap-4 py-1">
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 shrink-0">
                      <QRCodeSVG
                        value={config.trc20Address}
                        size={96}
                        level="M"
                        bgColor="#ffffff"
                        fgColor="#0f172a"
                      />
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {tPay.scanPrompt}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2.5">
                  <code className="text-xs font-mono text-slate-900 break-all select-all">
                    {config.trc20Address}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span className="text-emerald-700">{tPay.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{tPay.copyAddress}</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-amber-700 leading-snug">
                  {tPay.warningExact}
                </p>
              </div>
            </div>

            {/* Payment Submission Form */}
            <div className="border-t border-slate-200 pt-5">
              {!user ? (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {tPay.signInPrompt}
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="w-full py-3 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{tPay.signInBtn}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {tPay.formTitle}
                  </h3>

                  <div>
                    <label
                      htmlFor="senderWallet"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      {tPay.senderLabel}
                    </label>
                    <input
                      id="senderWallet"
                      type="text"
                      required
                      minLength={4}
                      maxLength={100}
                      value={senderWallet}
                      onChange={(e) => setSenderWallet(e.target.value)}
                      placeholder={tPay.senderPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="txId"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      {tPay.txIdLabel}
                    </label>
                    <input
                      id="txId"
                      type="text"
                      required
                      minLength={8}
                      maxLength={128}
                      value={txId}
                      onChange={(e) => setTxId(e.target.value)}
                      placeholder={tPay.txIdPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="orderNote"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      {tPay.noteLabel}
                    </label>
                    <input
                      id="orderNote"
                      type="text"
                      maxLength={300}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={tPay.notePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {submitSuccessOrderId && (
                    <div
                      role="status"
                      className="bg-emerald-50 border border-emerald-200 rounded-lg p-3.5 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{tPay.successTitle}</span>
                      </div>
                      <p className="text-xs text-emerald-700 leading-relaxed">
                        {tPay.successDesc}
                      </p>
                      <button
                        type="button"
                        onClick={onJumpToNotifications}
                        className="text-xs font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-950 cursor-pointer"
                      >
                        {tPay.viewNotificationsBtn}
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-4 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {submitting
                        ? tPay.submitting
                        : `${tPay.submitBtn} ($${totalDueUsdt.toFixed(2)} USDT)`}
                    </span>
                    {!submitting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
