import { DEFAULT_EXCHANGE_RATE_VND, DEMO_USER } from '../constants/config';
import { calculateLineItem, calculateVnShippingVnd } from '../utils/pricing';
import { getProductById } from './products';

function buildSeedOrderItem(productId, qty, exchangeRate) {
  const product = getProductById(productId);
  const calc = calculateLineItem(product, qty, exchangeRate);
  return {
    productId: product.id,
    nameVi: product.nameVi,
    nameZh: product.nameZh,
    platform: product.platform,
    image: product.image,
    accent: product.accent,
    iconName: product.iconName,
    unitPriceCny: product.priceCny,
    unitWeightKg: product.weightKg,
    qty,
    goodsCny: calc.goodsCny,
    goodsVnd: calc.goodsVnd,
    weightKg: calc.weightKg,
    clearanceCny: calc.clearanceCny,
    clearanceVnd: calc.clearanceVnd,
  };
}

export function createSeedState() {
  const rate = DEFAULT_EXCHANGE_RATE_VND;

  const item1 = buildSeedOrderItem('sp-02', 1, rate);
  const item2 = buildSeedOrderItem('sp-03', 2, rate);
  const order1GoodsCny = item1.goodsCny + item2.goodsCny;
  const order1GoodsVnd = item1.goodsVnd + item2.goodsVnd;
  const order1Weight = Number((item1.weightKg + item2.weightKg).toFixed(2));
  const order1ClearanceCny = Number((item1.clearanceCny + item2.clearanceCny).toFixed(2));
  const order1ClearanceVnd = item1.clearanceVnd + item2.clearanceVnd;
  const order1VnShipVnd = calculateVnShippingVnd(order1Weight, order1GoodsVnd);

  const item3 = buildSeedOrderItem('sp-01', 1, rate);
  const order2VnShipVnd = calculateVnShippingVnd(item3.weightKg, item3.goodsVnd);

  const orders = [
    {
      id: 'SC2026001',
      status: 'ARRIVED_VN_UNPAID_SHIP',
      createdAt: '2026-12-19T09:15:00.000Z',
      updatedAt: '2026-12-23T10:30:00.000Z',
      exchangeRate: rate,
      paymentMethod: 'vietqr',
      receiver: {
        name: DEMO_USER.name,
        phone: DEMO_USER.phone,
        address: DEMO_USER.defaultAddress,
        note: 'Giao giờ hành chính giúp mình nhé.',
      },
      items: [item1, item2],
      totals: {
        goodsCny: order1GoodsCny,
        goodsVnd: order1GoodsVnd,
        domesticCnShipCny: 0,
        weightKg: order1Weight,
        clearanceCny: order1ClearanceCny,
        clearanceVnd: order1ClearanceVnd,
        upfrontCny: Number((order1GoodsCny + order1ClearanceCny).toFixed(2)),
        upfrontVnd: order1GoodsVnd + order1ClearanceVnd,
        vnShippingVnd: order1VnShipVnd,
        vnShippingPaid: false,
      },
    },
    {
      id: 'SC2026002',
      status: 'CUSTOMS_CLEARANCE',
      createdAt: '2026-12-21T14:20:00.000Z',
      updatedAt: '2026-12-23T08:00:00.000Z',
      exchangeRate: rate,
      paymentMethod: 'momo',
      receiver: {
        name: DEMO_USER.name,
        phone: DEMO_USER.phone,
        address: DEMO_USER.defaultAddress,
        note: '',
      },
      items: [item3],
      totals: {
        goodsCny: item3.goodsCny,
        goodsVnd: item3.goodsVnd,
        domesticCnShipCny: 0,
        weightKg: item3.weightKg,
        clearanceCny: item3.clearanceCny,
        clearanceVnd: item3.clearanceVnd,
        upfrontCny: Number((item3.goodsCny + item3.clearanceCny).toFixed(2)),
        upfrontVnd: item3.goodsVnd + item3.clearanceVnd,
        vnShippingVnd: order2VnShipVnd,
        vnShippingPaid: false,
      },
    },
  ];

  const notifications = [
    {
      id: 'ntf-seed-1',
      orderId: 'SC2026001',
      status: 'ARRIVED_VN_UNPAID_SHIP',
      titleVi: 'Đơn SC2026001 đã về Việt Nam',
      titleZh: '订单 SC2026001 已到达越南',
      messageVi:
        'Kiện hàng đã hoàn tất thông quan và về kho Việt Nam. Vui lòng thanh toán phí ship về VN để nhận hàng.',
      messageZh: '包裹已完成清关并到达越南仓库，请支付越南段运费以便安排派送。',
      createdAt: '2026-12-23T10:30:00.000Z',
      read: false,
    },
    {
      id: 'ntf-seed-2',
      orderId: 'SC2026002',
      status: 'CUSTOMS_CLEARANCE',
      titleVi: 'Đơn SC2026002 đang thông quan',
      titleZh: '订单 SC2026002 正在清关',
      messageVi:
        'Hàng đã rời kho Bằng Tường và đang làm thủ tục thông quan (phí 12 tệ/kg).',
      messageZh: '包裹已离开凭祥仓，正在办理清关手续（12 元/kg）。',
      createdAt: '2026-12-23T08:00:00.000Z',
      read: false,
    },
    {
      id: 'ntf-seed-3',
      orderId: 'SC2026001',
      status: 'CN_WAREHOUSE',
      titleVi: 'Đơn SC2026001 đã về kho Trung Quốc',
      titleZh: '订单 SC2026001 已到达中国仓',
      messageVi:
        'Kho Bằng Tường đã nhận hàng (freeship nội địa TQ), tổng cân nặng thực tế 1,2 kg.',
      messageZh: '凭祥仓已签收包裹（国内免运费），实测总重量 1.2 kg。',
      createdAt: '2026-12-20T16:45:00.000Z',
      read: true,
    },
  ];

  return {
    schemaVersion: 1,
    language: 'vi',
    exchangeRate: rate,
    cart: [
      { productId: 'sp-04', qty: 1, selected: true },
    ],
    orders,
    notifications,
    orderSequence: 3,
  };
}
