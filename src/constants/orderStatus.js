/**
 * 7-step order lifecycle strictly ordered from creation to completion.
 */

export const ORDER_STATUS_KEYS = [
  'PENDING_CONFIRM',
  'ORDERED_SELLER',
  'CN_WAREHOUSE',
  'CUSTOMS_CLEARANCE',
  'ARRIVED_VN_UNPAID_SHIP',
  'DELIVERING_VN',
  'COMPLETED',
];

export const ORDER_STATUS_META = {
  PENDING_CONFIRM: {
    step: 0,
    labelVi: 'Chờ xác nhận',
    labelZh: '待确认',
    descVi: 'Đơn hàng đã được tiếp nhận và đang chờ bộ phận đặt hàng xác nhận.',
    descZh: '订单已接收，正在等待采购团队确认。',
    badgeClass: 'bg-slate-100 text-slate-700 ring-slate-200',
    dotClass: 'bg-slate-500',
  },
  ORDERED_SELLER: {
    step: 1,
    labelVi: 'Đã đặt hàng với người bán',
    labelZh: '已向卖家下单',
    descVi: 'SMARTCROSS đã thanh toán và đặt mua với shop trên sàn Trung Quốc.',
    descZh: 'SMARTCROSS 已在中国平台向卖家完成下单。',
    badgeClass: 'bg-blue-50 text-blue-700 ring-blue-200',
    dotClass: 'bg-blue-600',
  },
  CN_WAREHOUSE: {
    step: 2,
    labelVi: 'Đã về kho Trung Quốc',
    labelZh: '已到达中国仓库',
    descVi: 'Kiện hàng đã đến kho Bằng Tường (miễn phí ship nội địa TQ) và được kiểm tra cân nặng.',
    descZh: '包裹已到达凭祥集运仓（国内免运费），已完成称重核验。',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    dotClass: 'bg-indigo-600',
  },
  CUSTOMS_CLEARANCE: {
    step: 3,
    labelVi: 'Đang thông quan',
    labelZh: '清关中',
    descVi: 'Hàng đang làm thủ tục thông quan xuất khẩu sang Việt Nam (phí 12 tệ/kg).',
    descZh: '包裹正在办理出口至越南的清关手续（清关费 12 元/kg）。',
    badgeClass: 'bg-violet-50 text-violet-700 ring-violet-200',
    dotClass: 'bg-violet-600',
  },
  ARRIVED_VN_UNPAID_SHIP: {
    step: 4,
    labelVi: 'Đã về Việt Nam, chờ thanh toán phí ship',
    labelZh: '已到达越南，待支付运费',
    descVi: 'Hàng đã về kho Việt Nam. Vui lòng thanh toán phí vận chuyển về VN để được giao hàng.',
    descZh: '包裹已到达越南仓库，请支付跨境运费以便安排派送。',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-300',
    dotClass: 'bg-amber-500',
  },
  DELIVERING_VN: {
    step: 5,
    labelVi: 'Đang giao',
    labelZh: '派送中',
    descVi: 'Phí ship VN đã được thanh toán. Đơn vị vận chuyển đang giao tới địa chỉ của bạn.',
    descZh: '越南段运费已支付，快递正在派送至您的收货地址。',
    badgeClass: 'bg-sky-50 text-sky-700 ring-sky-200',
    dotClass: 'bg-sky-600',
  },
  COMPLETED: {
    step: 6,
    labelVi: 'Hoàn tất',
    labelZh: '已完成',
    descVi: 'Bạn đã nhận hàng thành công. Cảm ơn đã sử dụng dịch vụ SMARTCROSS!',
    descZh: '您已成功收货，感谢使用 SMARTCROSS 服务！',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dotClass: 'bg-emerald-600',
  },
};

export function getNextOrderStatus(currentKey) {
  const idx = ORDER_STATUS_KEYS.indexOf(currentKey);
  if (idx === -1 || idx >= ORDER_STATUS_KEYS.length - 1) return null;
  return ORDER_STATUS_KEYS[idx + 1];
}

export function isValidOrderStatus(statusKey) {
  return ORDER_STATUS_KEYS.includes(statusKey);
}
