import type { Language } from './types';

export const copy: Record<Language, {
  nav: {
    offer: string;
    howItWorks: string;
    payUsdt: string;
    notifications: string;
    signIn: string;
    signOut: string;
    notificationBoxBtn: string;
  };
  toolbar: {
    storefrontView: string;
    adminView: string;
  };
  hero: {
    kicker: string;
    headlinePrefix: string;
    headlineHighlight: string;
    subheadline: string;
    valueLabel: string;
    payLabel: string;
    saveLabel: string;
    perCode: string;
    howTitle: string;
    steps: { num: string; title: string; desc: string }[];
  };
  checkout: {
    title: string;
    networkNote: string;
    quantityLabel: string;
    totalTransferLabel: string;
    totalValueLabel: string;
    walletLabel: string;
    copyAddress: string;
    copied: string;
    scanPrompt: string;
    warningExact: string;
    formTitle: string;
    senderLabel: string;
    senderPlaceholder: string;
    txIdLabel: string;
    txIdPlaceholder: string;
    noteLabel: string;
    notePlaceholder: string;
    submitBtn: string;
    submitting: string;
    signInPrompt: string;
    signInBtn: string;
    successTitle: string;
    successDesc: string;
    viewNotificationsBtn: string;
  };
  notifications: {
    sectionTitle: string;
    sectionSubtitle: string;
    tabs: { all: string; unread: string; delivered: string };
    markAllRead: string;
    emptySignedOutTitle: string;
    emptySignedOutDesc: string;
    emptyTitle: string;
    emptyDesc: string;
    copyCode: string;
    copiedCode: string;
    orderRef: string;
    markRead: string;
    deleteItem: string;
    statusSubmitted: string;
    statusDelivered: string;
    statusRejected: string;
    recentOrdersTitle: string;
    txLabel: string;
    qtyLabel: string;
  };
  admin: {
    title: string;
    subtitle: string;
    tabs: { orders: string; inventory: string; settings: string };
    pendingCount: string;
    availableCodesCount: string;
    verifyTron: string;
    verifyingTron: string;
    approveDeliver: string;
    rejectOrder: string;
    customCodePlaceholder: string;
    rejectReasonPlaceholder: string;
    confirmReject: string;
    cancel: string;
    addCodesTitle: string;
    addCodesPlaceholder: string;
    addCodesBtn: string;
    generateSampleBtn: string;
    settingsTitle: string;
    trc20InputLabel: string;
    valueUsdLabel: string;
    salePriceLabel: string;
    deliveryTimeLabel: string;
    saveSettingsBtn: string;
    settingsSaved: string;
  };
  footer: {
    rights: string;
    note: string;
  };
}> = {
  bn: {
    nav: {
      offer: 'অফার',
      howItWorks: 'নিয়মাবলি',
      payUsdt: 'USDT পেমেন্ট',
      notifications: 'নোটিফিকেশন বক্স',
      signIn: 'সাইন ইন করুন',
      signOut: 'সাইন আউট',
      notificationBoxBtn: 'Notification Box',
    },
    toolbar: {
      storefrontView: 'স্টোরফ্রন্ট',
      adminView: 'অ্যাডমিন কনসোল',
    },
    hero: {
      kicker: 'Fasset ডিজিটাল কুপন · USDT (TRC20) ইনস্ট্যান্ট সিস্টেম',
      headlinePrefix: 'Fasset এর প্রোমো কোড কিনুন — ',
      headlineHighlight: '$8.99 ডিসকাউন্ট কুপন কোড মাত্র $7.00-এ পেমেন্ট করুন',
      subheadline:
        'নিচের USDT (TRC20) ওয়ালেটে ডলার ট্রান্সফার করে আপনার Transaction ID (TxID) সাবমিট দিন। ভেরিফিকেশনের একটু পরই আপনার কুপন কোড সরাসরি Notification Box-এ পেয়ে যাবেন।',
      valueLabel: 'কুপন ভ্যালু',
      payLabel: 'আপনার পেমেন্ট',
      saveLabel: 'সরাসরি সাশ্রয়',
      perCode: 'প্রতি কোডে',
      howTitle: 'কুপন কোড পাওয়ার সহজ ৩টি ধাপ',
      steps: [
        {
          num: '01.',
          title: 'USDT (TRC20) অ্যাড্রেস কপি করুন',
          desc: 'ডানদিকের পেমেন্ট বক্স থেকে অফিসিয়াল TRC20 অ্যাড্রেস কপি করুন বা QR কোড স্ক্যান করুন।',
        },
        {
          num: '02.',
          title: 'ডলার ট্রান্সফার করে TxID সাবমিট দিন',
          desc: 'সঠিক পরিমাণ USDT (TRC20) সেন্ড করে আপনার Sender Wallet ও Transaction ID সাবমিট করুন।',
        },
        {
          num: '03.',
          title: 'Notification Box-এ কোড বুঝে নিন',
          desc: 'অল্প সময়ের মধ্যেই ভেরিফিকেশন সম্পন্ন হয়ে আপনার Fasset প্রোমো কোড Notification Box-এ চলে আসবে।',
        },
      ],
    },
    checkout: {
      title: 'USDT (TRC20) পেমেন্ট সিস্টেম',
      networkNote: 'শুধুমাত্র TRON (TRC20) নেটওয়ার্ক ব্যবহার করুন',
      quantityLabel: 'কুপনের সংখ্যা',
      totalTransferLabel: 'মোট পেমেন্ট (USDT)',
      totalValueLabel: 'মোট ডিসকাউন্ট ভ্যালু',
      walletLabel: 'অফিসিয়াল USDT (TRC20) ওয়ালেট অ্যাড্রেস',
      copyAddress: 'অ্যাড্রেস কপি করুন',
      copied: 'কপি হয়েছে',
      scanPrompt: 'যেকোনো TRON ওয়ালেট (Binance, Trust Wallet, OKX) দিয়ে স্ক্যান করুন',
      warningExact: 'সতর্কতা: ভুল নেটওয়ার্কে (ERC20/BEP20) পাঠালে পেমেন্ট শনাক্ত হবে না।',
      formTitle: 'ট্রান্সফার সম্পন্ন হলে তথ্য সাবমিট দিন',
      senderLabel: 'আপনার ওয়ালেট অ্যাড্রেস অথবা টেলিগ্রাম/যোগাযোগ',
      senderPlaceholder: 'যেমন: T... অথবা @username',
      txIdLabel: 'Transaction Hash (TxID)',
      txIdPlaceholder: '৬৪ অক্ষরের TRC20 TxID পেস্ট করুন',
      noteLabel: 'অতিরিক্ত নোট (ঐচ্ছিক)',
      notePlaceholder: 'যেমন: Binance থেকে সেন্ড করা হয়েছে',
      submitBtn: 'পেমেন্ট সাবমিট করুন',
      submitting: 'সাবমিট হচ্ছে...',
      signInPrompt: 'পেমেন্ট সাবমিট করতে এবং আপনার ব্যক্তিগত Notification Box-এ কুপন কোড পেতে Google দিয়ে সাইন ইন করুন।',
      signInBtn: 'Google দিয়ে সাইন ইন করুন',
      successTitle: 'পেমেন্ট তথ্য সফলভাবে জমা হয়েছে!',
      successDesc: 'TRC20 নেটওয়ার্ক যাচাইয়ের পর একটু পরই আপনার কুপন কোড নিচের Notification Box-এ পৌঁছে যাবে।',
      viewNotificationsBtn: 'Notification Box দেখুন',
    },
    notifications: {
      sectionTitle: 'Notification Box ও অর্ডার স্ট্যাটাস',
      sectionSubtitle: 'পেমেন্ট ভেরিফিকেশন এবং ডেলিভারি হওয়া Fasset প্রোমো কোড এখানে রিয়েল-টাইমে দেখতে পাবেন।',
      tabs: { all: 'সবগুলো', unread: 'অপঠিত', delivered: 'প্রাপ্ত কোড' },
      markAllRead: 'সব পঠিত চিহ্নিত করুন',
      emptySignedOutTitle: 'আপনার Notification Box দেখতে সাইন ইন করুন',
      emptySignedOutDesc: 'সাইন ইন করলে আপনার সকল অর্ডার আপডেট এবং ডেলিভারি হওয়া কুপন কোড এখানে নিরাপদ থাকবে।',
      emptyTitle: 'এখনো কোনো নোটিফিকেশন নেই',
      emptyDesc: 'উপরের পেমেন্ট ফর্ম থেকে USDT (TRC20) ট্রান্সফার সাবমিট করলে এখানে স্ট্যাটাস ও কুপন কোড পাবেন।',
      copyCode: 'কোড কপি করুন',
      copiedCode: 'কপি হয়েছে',
      orderRef: 'অর্ডার আইডি',
      markRead: 'পঠিত',
      deleteItem: 'মুছুন',
      statusSubmitted: 'যাচাই চলছে',
      statusDelivered: 'কুপন ডেলিভারি হয়েছে',
      statusRejected: 'বাতিল হয়েছে',
      recentOrdersTitle: 'সাম্প্রতিক পেমেন্ট হিস্ট্রি',
      txLabel: 'TxID',
      qtyLabel: 'পরিমাণ',
    },
    admin: {
      title: 'অ্যাডমিন ফুলফিলমেন্ট কনসোল',
      subtitle: 'ইনকামিং USDT TRC20 পেমেন্ট যাচাই করুন, কুপন কোড পাঠান এবং ওয়ালেট সেটিংস নিয়ন্ত্রণ করুন।',
      tabs: { orders: 'অর্ডার কিউ', inventory: 'কুপন স্টক', settings: 'স্টোর সেটিংস' },
      pendingCount: 'অপেক্ষমাণ অর্ডার',
      availableCodesCount: 'উপলব্ধ কুপন কোড',
      verifyTron: 'TRON-এ যাচাই করুন',
      verifyingTron: 'যাচাই হচ্ছে...',
      approveDeliver: 'অ্যাপ্রুভ করে কোড পাঠান',
      rejectOrder: 'রিজেক্ট করুন',
      customCodePlaceholder: 'কুপন কোড লিখুন (যেমন: FASSET-899-AB12)',
      rejectReasonPlaceholder: 'বাতিলের কারণ লিখুন (যেমন: TxID পাওয়া যায়নি)',
      confirmReject: 'বাতিল নিশ্চিত করুন',
      cancel: 'বাতিল',
      addCodesTitle: 'নতুন Fasset প্রোমো কোড যুক্ত করুন',
      addCodesPlaceholder: 'প্রতি লাইনে একটি করে প্রোমো কোড লিখুন (যেমন: FASSET-899-X101)',
      addCodesBtn: 'স্টকে যুক্ত করুন',
      generateSampleBtn: 'ডেমো কোড তৈরি করুন',
      settingsTitle: 'পেমেন্ট ও কুপন সেটিংস',
      trc20InputLabel: 'অফিসিয়াল USDT (TRC20) রিসিভিং অ্যাড্রেস',
      valueUsdLabel: 'কুপন ভ্যালু ($ USD)',
      salePriceLabel: 'বিক্রয় মূল্য ($ USDT)',
      deliveryTimeLabel: 'ডেলিভারি সময় বার্তা',
      saveSettingsBtn: 'সেটিংস সেভ করুন',
      settingsSaved: 'সেটিংস সফলভাবে আপডেট হয়েছে।',
    },
    footer: {
      rights: '© 2026 FassetVoucher. সর্বস্বত্ব সংরক্ষিত।',
      note: 'সকল লেনদেন শুধুমাত্র USDT (TRC20) নেটওয়ার্কের মাধ্যমে সম্পন্ন হয়।',
    },
  },
  en: {
    nav: {
      offer: 'Offer',
      howItWorks: 'How It Works',
      payUsdt: 'Pay USDT',
      notifications: 'Notification Box',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      notificationBoxBtn: 'Notification Box',
    },
    toolbar: {
      storefrontView: 'Storefront',
      adminView: 'Admin Console',
    },
    hero: {
      kicker: 'Fasset Digital Voucher · USDT (TRC20) Delivery System',
      headlinePrefix: 'Buy Fasset Promo Code — ',
      headlineHighlight: '$8.99 Discount Coupon Code for just $7.00',
      subheadline:
        'Transfer USDT (TRC20) to the verified wallet address below and submit your Transaction ID (TxID). Your Fasset promo code will arrive in your Notification Box shortly after verification.',
      valueLabel: 'Coupon Value',
      payLabel: 'You Pay',
      saveLabel: 'Instant Savings',
      perCode: 'per code',
      howTitle: '3 Simple Steps to Get Your Code',
      steps: [
        {
          num: '01.',
          title: 'Copy the USDT (TRC20) Address',
          desc: 'Copy our official TRON TRC20 wallet address or scan the QR code in the checkout panel.',
        },
        {
          num: '02.',
          title: 'Transfer & Submit Your TxID',
          desc: 'Send the exact USDT amount on the TRC20 network and submit your transaction hash.',
        },
        {
          num: '03.',
          title: 'Receive Code in Notification Box',
          desc: 'Once confirmed, your Fasset $8.99 discount coupon appears directly in your Notification Box.',
        },
      ],
    },
    checkout: {
      title: 'USDT (TRC20) Payment System',
      networkNote: 'TRON (TRC20) Network Only',
      quantityLabel: 'Coupon Quantity',
      totalTransferLabel: 'Total Due (USDT)',
      totalValueLabel: 'Total Coupon Value',
      walletLabel: 'Official USDT (TRC20) Deposit Address',
      copyAddress: 'Copy Address',
      copied: 'Copied',
      scanPrompt: 'Scan from Binance, Trust Wallet, OKX, or any TRON wallet',
      warningExact: 'Important: Transfers sent on ERC20 or BEP20 cannot be credited.',
      formTitle: 'Submit Payment Confirmation',
      senderLabel: 'Your Sender Wallet or Contact',
      senderPlaceholder: 'e.g. T... or @telegram',
      txIdLabel: 'Transaction Hash (TxID)',
      txIdPlaceholder: 'Paste your 64-character TRC20 TxID',
      noteLabel: 'Note (Optional)',
      notePlaceholder: 'e.g. Sent from Binance Spot',
      submitBtn: 'Submit Payment',
      submitting: 'Submitting...',
      signInPrompt: 'Sign in with Google to submit your payment and receive coupon codes privately in your Notification Box.',
      signInBtn: 'Sign In with Google',
      successTitle: 'Payment Submitted Successfully',
      successDesc: 'Your TRC20 transfer is being verified. Your promo code will appear in the Notification Box shortly.',
      viewNotificationsBtn: 'Open Notification Box',
    },
    notifications: {
      sectionTitle: 'Notification Box & Order Status',
      sectionSubtitle: 'Live payment verification updates and delivered Fasset promo codes appear here automatically.',
      tabs: { all: 'All', unread: 'Unread', delivered: 'Delivered Codes' },
      markAllRead: 'Mark all read',
      emptySignedOutTitle: 'Sign in to view your Notification Box',
      emptySignedOutDesc: 'Your submitted orders and delivered Fasset discount codes are securely tied to your account.',
      emptyTitle: 'No notifications yet',
      emptyDesc: 'Submit a USDT (TRC20) transfer above to track verification and receive your coupon code here.',
      copyCode: 'Copy Code',
      copiedCode: 'Copied',
      orderRef: 'Order',
      markRead: 'Mark read',
      deleteItem: 'Delete',
      statusSubmitted: 'Verifying',
      statusDelivered: 'Code Delivered',
      statusRejected: 'Rejected',
      recentOrdersTitle: 'Recent Submissions',
      txLabel: 'TxID',
      qtyLabel: 'Qty',
    },
    admin: {
      title: 'Admin Fulfillment Console',
      subtitle: 'Verify incoming USDT TRC20 payments, dispatch coupon codes, and configure wallet settings.',
      tabs: { orders: 'Orders Queue', inventory: 'Coupon Stock', settings: 'Store Settings' },
      pendingCount: 'Pending Orders',
      availableCodesCount: 'Available Codes',
      verifyTron: 'Verify on TRON',
      verifyingTron: 'Checking TRON...',
      approveDeliver: 'Approve & Send Code',
      rejectOrder: 'Reject',
      customCodePlaceholder: 'Enter coupon code (e.g. FASSET-899-AB12)',
      rejectReasonPlaceholder: 'Reason for rejection (e.g. TxID not found)',
      confirmReject: 'Confirm Reject',
      cancel: 'Cancel',
      addCodesTitle: 'Add Fasset Promo Codes to Pool',
      addCodesPlaceholder: 'One coupon code per line (e.g. FASSET-899-X101)',
      addCodesBtn: 'Add to Inventory',
      generateSampleBtn: 'Add 3 Sample Codes',
      settingsTitle: 'Payment & Pricing Configuration',
      trc20InputLabel: 'Official USDT (TRC20) Receiving Address',
      valueUsdLabel: 'Coupon Value ($ USD)',
      salePriceLabel: 'Sale Price ($ USDT)',
      deliveryTimeLabel: 'Estimated Delivery Text',
      saveSettingsBtn: 'Save Configuration',
      settingsSaved: 'Configuration saved.',
    },
    footer: {
      rights: '© 2026 FassetVoucher. All rights reserved.',
      note: 'Payments processed exclusively via USDT (TRC20) on the TRON network.',
    },
  },
};
