/**
 * Central business configuration for SMARTCROSS.
 * Update pricing rules, exchange rate, warehouse info, or limits in ONE place.
 */

export const STORAGE_KEY = 'smartcross_demo_state_v1';
export const SCHEMA_VERSION = 1;

export const DEFAULT_EXCHANGE_RATE_VND = 3550; // 1 CNY = 3,550 VND (demo reference rate)
export const CLEARANCE_FEE_PER_KG_CNY = 12; // Phí thông quan: 12 CNY / kg
export const DOMESTIC_CN_SHIPPING_CNY = 0; // Freeship nội địa Trung Quốc

// Công thức phí ship từ kho TQ về VN (mô phỏng, chỉ tính sau khi hàng về VN)
export const VN_SHIPPING_RATE_PER_KG_VND = 30000;
export const VN_SHIPPING_INSURANCE_PERCENT = 0.01; // 1% giá trị hàng hóa (VND)

export const MIN_QTY = 1;
export const MAX_QTY = 99;

export const MIN_EXCHANGE_RATE = 1000;
export const MAX_EXCHANGE_RATE = 10000;

export const CHECKOUT_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 60,
  ADDRESS_MIN: 10,
  ADDRESS_MAX: 200,
  NOTE_MAX: 250,
};

export const PAYMENT_METHODS = [
  {
    id: 'vietqr',
    nameVi: 'Chuyển khoản VietQR',
    nameZh: 'VietQR 银行扫码转账',
    descVi: 'Xác nhận nhanh, không mất phí (mô phỏng)',
    descZh: '快速确认，免手续费（演示）',
  },
  {
    id: 'bank',
    nameVi: 'Thẻ / Ngân hàng nội địa',
    nameZh: '本地银行转账',
    descVi: 'Hỗ trợ tất cả ngân hàng Việt Nam (mô phỏng)',
    descZh: '支持所有越南本地银行（演示）',
  },
  {
    id: 'momo',
    nameVi: 'Ví điện tử MoMo',
    nameZh: 'MoMo 电子钱包',
    descVi: 'Thanh toán một chạm trên điện thoại (mô phỏng)',
    descZh: '手机一键支付（演示）',
  },
];

export const CN_WAREHOUSE = {
  code: 'SC-GX-882',
  receiverVi: 'SMARTCROSS Kho Bằng Tường (Mã KH: DEMO01)',
  receiverZh: 'SMARTCROSS 凭祥集运仓（客户编号：DEMO01）',
  phone: '+86 138-0000-8820',
  addressVi: 'Lô B2, Khu logistics Bằng Tường, Sùng Tả, Quảng Tây, Trung Quốc',
  addressZh: '广西壮族自治区崇左市凭祥市物流园区B2栋882号',
  hoursVi: '08:30 – 20:00 (Thứ 2 – Chủ nhật)',
  hoursZh: '08:30 – 20:00（周一至周日）',
};

export const DEMO_USER = {
  id: 'DEMO01',
  name: 'Nguyễn Minh Anh',
  phone: '0912345678',
  email: 'minhanh.demo@smartcross.vn',
  defaultAddress: 'Số 18 Ngõ 102, Đường Cầu Giấy, Quận Cầu Giấy, Hà Nội',
};
