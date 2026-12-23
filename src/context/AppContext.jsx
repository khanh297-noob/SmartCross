import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { MAX_QTY, MIN_QTY } from '../constants/config';
import { getNextOrderStatus, ORDER_STATUS_META } from '../constants/orderStatus';
import { getProductById } from '../data/products';
import { createSeedState } from '../data/seedData';
import { translate } from '../i18n/translations';
import { clearState, loadState, saveState } from '../services/storageService';
import {
  calculateLineItem,
  calculateOrderTotals,
  calculateVnShippingVnd,
  round2,
} from '../utils/pricing';
import { parseStrictQty } from '../utils/validators';

const AppContext = createContext(null);

function makeNotification(orderId, statusKey, custom = {}) {
  const meta = ORDER_STATUS_META[statusKey];
  const now = new Date().toISOString();
  return {
    id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    orderId,
    status: statusKey,
    titleVi: custom.titleVi || `Đơn ${orderId}: ${meta.labelVi}`,
    titleZh: custom.titleZh || `订单 ${orderId}：${meta.labelZh}`,
    messageVi: custom.messageVi || meta.descVi,
    messageZh: custom.messageZh || meta.descZh,
    createdAt: now,
    read: false,
  };
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LANGUAGE': {
      const nextLang = action.payload === 'zh' ? 'zh' : 'vi';
      if (state.language === nextLang) return state;
      return { ...state, language: nextLang };
    }

    case 'SET_EXCHANGE_RATE': {
      return { ...state, exchangeRate: action.payload };
    }

    case 'ADD_TO_CART': {
      const { productId, qty } = action.payload;
      const product = getProductById(productId);
      const validQty = parseStrictQty(qty);
      if (!product || validQty === null) return state;

      const existing = state.cart.find((item) => item.productId === productId);
      const nextCart = existing
        ? state.cart.map((item) =>
            item.productId === productId
              ? {
                  ...item,
                  qty: Math.min(MAX_QTY, item.qty + validQty),
                  selected: true,
                }
              : item
          )
        : [...state.cart, { productId, qty: validQty, selected: true }];

      return { ...state, cart: nextCart };
    }

    case 'UPDATE_CART_QTY': {
      const { productId, qty } = action.payload;
      const validQty = parseStrictQty(qty);
      if (validQty === null) return state;
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.productId === productId ? { ...item, qty: validQty } : item
        ),
      };
    }

    case 'TOGGLE_CART_ITEM': {
      const { productId } = action.payload;
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.productId === productId ? { ...item, selected: !item.selected } : item
        ),
      };
    }

    case 'TOGGLE_ALL_CART': {
      const selectAll = Boolean(action.payload);
      return {
        ...state,
        cart: state.cart.map((item) => ({ ...item, selected: selectAll })),
      };
    }

    case 'REMOVE_CART_ITEM': {
      return {
        ...state,
        cart: state.cart.filter((item) => item.productId !== action.payload),
      };
    }

    case 'REMOVE_SELECTED_CART': {
      return {
        ...state,
        cart: state.cart.filter((item) => !item.selected),
      };
    }

    case 'CREATE_ORDER': {
      const { order, clearProductIds } = action.payload;
      const nextCart =
        clearProductIds && clearProductIds.length > 0
          ? state.cart.filter((item) => !clearProductIds.includes(item.productId))
          : state.cart;

      const notification = makeNotification(order.id, order.status, {
        titleVi: `Đặt đơn thành công: ${order.id}`,
        titleZh: `下单成功：${order.id}`,
        messageVi:
          'Đơn hàng đã được tạo và ghi nhận tiền hàng + phí thông quan. Đang chờ xác nhận đặt hàng với người bán.',
        messageZh: '订单已创建并记录商品费与清关费，正在等待向卖家下单确认。',
      });

      return {
        ...state,
        cart: nextCart,
        orders: [order, ...state.orders],
        notifications: [notification, ...state.notifications],
        orderSequence: state.orderSequence + 1,
      };
    }

    case 'ADVANCE_ORDER_STATUS': {
      const { orderId, nextStatus } = action.payload;
      const now = new Date().toISOString();
      const targetOrder = state.orders.find((o) => o.id === orderId);
      if (!targetOrder) return state;

      const updatedOrders = state.orders.map((order) => {
        if (order.id !== orderId) return order;
        const nextTotals = { ...order.totals };
        if (nextStatus === 'ARRIVED_VN_UNPAID_SHIP') {
          nextTotals.vnShippingVnd = calculateVnShippingVnd(
            order.totals.weightKg,
            order.totals.goodsVnd
          );
          nextTotals.vnShippingPaid = false;
        }
        return {
          ...order,
          status: nextStatus,
          updatedAt: now,
          totals: nextTotals,
        };
      });

      const notification = makeNotification(orderId, nextStatus);
      return {
        ...state,
        orders: updatedOrders,
        notifications: [notification, ...state.notifications],
      };
    }

    case 'PAY_VN_SHIPPING': {
      const { orderId } = action.payload;
      const now = new Date().toISOString();
      const targetOrder = state.orders.find((o) => o.id === orderId);
      if (!targetOrder || targetOrder.status !== 'ARRIVED_VN_UNPAID_SHIP') {
        return state;
      }

      const updatedOrders = state.orders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: 'DELIVERING_VN',
              updatedAt: now,
              totals: {
                ...order.totals,
                vnShippingPaid: true,
              },
            }
          : order
      );

      const notification = makeNotification(orderId, 'DELIVERING_VN', {
        titleVi: `Đã thanh toán phí ship VN (${orderId})`,
        titleZh: `已支付越南段运费（${orderId}）`,
        messageVi:
          'Thanh toán phí vận chuyển về Việt Nam thành công. Đơn hàng đang được giao đến địa chỉ của bạn.',
        messageZh: '越南段运费支付成功，包裹正在派送至您的收货地址。',
      });

      return {
        ...state,
        orders: updatedOrders,
        notifications: [notification, ...state.notifications],
      };
    }

    case 'MARK_NOTIFICATION_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };
    }

    case 'MARK_ALL_NOTIFICATIONS_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    }

    case 'RESET_DEMO': {
      return createSeedState();
    }

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, null, () => loadState());
  const [toasts, setToasts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const orderSeqRef = useRef(state.orderSequence);

  useEffect(() => {
    orderSeqRef.current = state.orderSequence;
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language === 'zh' ? 'zh-CN' : 'vi';
    document.title =
      state.language === 'zh'
        ? 'SMARTCROSS — 中越代购与跨境物流'
        : 'SMARTCROSS — Đặt hàng & Vận chuyển Trung – Việt';
  }, [state.language]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const t = useCallback(
    (path, params) => translate(state.language, path, params),
    [state.language]
  );

  const toggleLanguage = useCallback(() => {
    dispatch({
      type: 'SET_LANGUAGE',
      payload: state.language === 'vi' ? 'zh' : 'vi',
    });
  }, [state.language]);

  const setExchangeRate = useCallback((rate) => {
    dispatch({ type: 'SET_EXCHANGE_RATE', payload: rate });
  }, []);

  const addToCart = useCallback(
    (productId, qty = 1, silent = false) => {
      const product = getProductById(productId);
      if (!product) return false;
      const validQty = parseStrictQty(qty);
      if (validQty === null) {
        showToast(t('validation.qtyInvalid', { min: MIN_QTY, max: MAX_QTY }), 'error');
        return false;
      }
      dispatch({ type: 'ADD_TO_CART', payload: { productId, qty: validQty } });
      if (!silent) {
        const name = state.language === 'zh' ? product.nameZh : product.nameVi;
        showToast(t('cart.addedToast', { name }), 'success');
      }
      return true;
    },
    [showToast, state.language, t]
  );

  const updateCartQty = useCallback(
    (productId, qty) => {
      const validQty = parseStrictQty(qty);
      if (validQty === null) {
        showToast(t('cart.updatedQtyError'), 'error');
        return false;
      }
      dispatch({ type: 'UPDATE_CART_QTY', payload: { productId, qty: validQty } });
      return true;
    },
    [showToast, t]
  );

  const toggleCartItem = useCallback((productId) => {
    dispatch({ type: 'TOGGLE_CART_ITEM', payload: { productId } });
  }, []);

  const toggleAllCart = useCallback((selected) => {
    dispatch({ type: 'TOGGLE_ALL_CART', payload: selected });
  }, []);

  const removeCartItem = useCallback(
    (productId) => {
      dispatch({ type: 'REMOVE_CART_ITEM', payload: productId });
      showToast(t('cart.removedToast'), 'info');
    },
    [showToast, t]
  );

  const removeSelectedCart = useCallback(() => {
    dispatch({ type: 'REMOVE_SELECTED_CART' });
    showToast(t('cart.removedToast'), 'info');
  }, [showToast, t]);

  /**
   * Creates an order with snapshotted unit prices, weight, and exchange rate.
   * Recomputes all totals from catalog data so UI values can never be tampered with.
   */
  const createOrder = useCallback(
    ({ entries, receiver, paymentMethod, fromCart = false }) => {
      const validEntries = (entries || [])
        .map((entry) => {
          const product = getProductById(entry.productId);
          const qty = parseStrictQty(entry.qty);
          if (!product || qty === null) return null;
          return { product, qty };
        })
        .filter(Boolean);

      if (validEntries.length === 0) return null;

      const rate = state.exchangeRate;
      const totals = calculateOrderTotals(validEntries, rate);
      const seq = String(orderSeqRef.current).padStart(3, '0');
      const orderId = `SC2026${seq}`;
      const now = new Date().toISOString();

      const snapshotItems = validEntries.map(({ product, qty }) => {
        const line = calculateLineItem(product, qty, rate);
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
          goodsCny: line.goodsCny,
          goodsVnd: line.goodsVnd,
          weightKg: line.weightKg,
          clearanceCny: line.clearanceCny,
          clearanceVnd: line.clearanceVnd,
        };
      });

      const order = {
        id: orderId,
        status: 'PENDING_CONFIRM',
        createdAt: now,
        updatedAt: now,
        exchangeRate: rate,
        paymentMethod,
        receiver: {
          name: receiver.name,
          phone: receiver.phone,
          address: receiver.address,
          note: receiver.note || '',
        },
        items: snapshotItems,
        totals: {
          goodsCny: round2(totals.goodsCny),
          goodsVnd: totals.goodsVnd,
          domesticCnShipCny: 0,
          weightKg: round2(totals.weightKg),
          clearanceCny: round2(totals.clearanceCny),
          clearanceVnd: totals.clearanceVnd,
          upfrontCny: round2(totals.upfrontCny),
          upfrontVnd: totals.upfrontVnd,
          vnShippingVnd: totals.estimatedVnShippingVnd,
          vnShippingPaid: false,
        },
      };

      dispatch({
        type: 'CREATE_ORDER',
        payload: {
          order,
          clearProductIds: fromCart ? validEntries.map((e) => e.product.id) : [],
        },
      });

      return order;
    },
    [state.exchangeRate]
  );

  const advanceOrderStatus = useCallback(
    (orderId) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return false;
      if (order.status === 'ARRIVED_VN_UNPAID_SHIP') return false;
      const nextStatus = getNextOrderStatus(order.status);
      if (!nextStatus) return false;

      dispatch({ type: 'ADVANCE_ORDER_STATUS', payload: { orderId, nextStatus } });
      const meta = ORDER_STATUS_META[nextStatus];
      showToast(
        t('order.advancedToast', {
          id: orderId,
          status: state.language === 'zh' ? meta.labelZh : meta.labelVi,
        }),
        'success'
      );
      return true;
    },
    [showToast, state.language, state.orders, t]
  );

  const payVnShipping = useCallback(
    (orderId) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order || order.status !== 'ARRIVED_VN_UNPAID_SHIP') return false;
      dispatch({ type: 'PAY_VN_SHIPPING', payload: { orderId } });
      showToast(t('order.payVnShipSuccess', { id: orderId }), 'success');
      return true;
    },
    [showToast, state.orders, t]
  );

  const markNotificationRead = useCallback((id) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' });
    showToast(t('notifications.markedAllToast'), 'info');
  }, [showToast, t]);

  const resetDemoData = useCallback(() => {
    clearState();
    setSearchQuery('');
    dispatch({ type: 'RESET_DEMO' });
    showToast(t('account.resetSuccessToast'), 'success');
  }, [showToast, t]);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.qty, 0),
    [state.cart]
  );

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const value = useMemo(
    () => ({
      language: state.language,
      exchangeRate: state.exchangeRate,
      cart: state.cart,
      cartCount,
      orders: state.orders,
      notifications: state.notifications,
      unreadCount,
      searchQuery,
      setSearchQuery,
      toasts,
      dismissToast,
      showToast,
      t,
      toggleLanguage,
      setExchangeRate,
      addToCart,
      updateCartQty,
      toggleCartItem,
      toggleAllCart,
      removeCartItem,
      removeSelectedCart,
      createOrder,
      advanceOrderStatus,
      payVnShipping,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    }),
    [
      state.language,
      state.exchangeRate,
      state.cart,
      state.orders,
      state.notifications,
      cartCount,
      unreadCount,
      searchQuery,
      toasts,
      dismissToast,
      showToast,
      t,
      toggleLanguage,
      setExchangeRate,
      addToCart,
      updateCartQty,
      toggleCartItem,
      toggleAllCart,
      removeCartItem,
      removeSelectedCart,
      createOrder,
      advanceOrderStatus,
      payVnShipping,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
