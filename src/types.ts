import type { Timestamp } from 'firebase/firestore';

export type Language = 'bn' | 'en';
export type ViewMode = 'storefront' | 'admin';

export const TRC20_REGEX = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;
export const TXID_REGEX = /^[a-zA-Z0-9_-]{8,128}$/;
export const COUPON_CODE_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

export interface StoreConfig {
  trc20Address: string;
  couponValueUsd: number;
  salePriceUsd: number;
  productTitle: string;
  estimatedDeliveryText: string;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  trc20Address: 'T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb',
  couponValueUsd: 8.99,
  salePriceUsd: 7.0,
  productTitle: 'Fasset $8.99 Discount Promo Code',
  estimatedDeliveryText: '1–5 minutes after TRC20 confirmation',
};

export type OrderStatus = 'pending' | 'delivered' | 'rejected';

export interface OrderRecord {
  id: string;
  buyerUid: string;
  buyerEmail: string;
  buyerName: string;
  senderWallet: string;
  txId: string;
  quantity: number;
  expectedAmountUsdt: number;
  couponValueUsd: number;
  note?: string;
  status: OrderStatus;
  deliveredCodes: string[];
  rejectionReason?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type NotificationType = 'order_submitted' | 'coupon_delivered' | 'order_rejected';

export interface NotificationRecord {
  id: string;
  recipientUid: string;
  orderId: string;
  type: NotificationType;
  title: string;
  message: string;
  couponCodes: string[];
  isRead: boolean;
  createdAt?: Timestamp;
}

export type CouponStatus = 'available' | 'assigned';

export interface CouponRecord {
  id: string;
  code: string;
  valueUsd: number;
  status: CouponStatus;
  assignedOrderId?: string;
  assignedToUid?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TronVerifyResponse {
  verified: boolean;
  found?: boolean;
  confirmed?: boolean;
  contractRet?: string;
  timestamp?: number | null;
  reason?: string;
  usdtTransfer?: {
    amountUsdt: number | null;
    fromAddress: string | null;
    toAddress: string | null;
    symbol: string;
  } | null;
}
