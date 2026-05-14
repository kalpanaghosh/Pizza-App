import { toast } from 'react-toastify';

// Custom toast configurations
const toastConfig = {
  position: "top-right",
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
};

// Success Toast
export const showSuccessToast = (message, options = {}) => {
  toast.success(message, {
    ...toastConfig,
    ...options,
    icon: "🎉",
  });
};

// Error Toast
export const showErrorToast = (message, options = {}) => {
  toast.error(message, {
    ...toastConfig,
    ...options,
    icon: "❌",
  });
};

// Info Toast
export const showInfoToast = (message, options = {}) => {
  toast.info(message, {
    ...toastConfig,
    ...options,
    icon: "ℹ️",
  });
};

// Warning Toast
export const showWarningToast = (message, options = {}) => {
  toast.warning(message, {
    ...toastConfig,
    ...options,
    icon: "⚠️",
  });
};

// Custom Pizza Toast
export const showPizzaToast = (message, options = {}) => {
  toast.success(message, {
    ...toastConfig,
    ...options,
    icon: "🍕",
  });
};

// Cart Toast
export const showCartToast = (pizzaName, options = {}) => {
  toast.success(`${pizzaName} added to cart!`, {
    ...toastConfig,
    ...options,
    icon: "🛒",
  });
};

// Payment Success Toast
export const showPaymentSuccessToast = (options = {}) => {
  toast.success("Payment successful! Your order is confirmed.", {
    ...toastConfig,
    autoClose: 4000,
    ...options,
    icon: "💳",
  });
};

// Order Placed Toast
export const showOrderPlacedToast = (orderId, options = {}) => {
  toast.success(`Order #${orderId} placed successfully!`, {
    ...toastConfig,
    autoClose: 4000,
    ...options,
    icon: "📦",
  });
};

// Loading Toast (returns toast ID for updating)
export const showLoadingToast = (message = "Processing...", options = {}) => {
  return toast.loading(message, {
    ...toastConfig,
    autoClose: false,
    ...options,
  });
};

// Update Loading Toast
export const updateToast = (toastId, type, message, options = {}) => {
  const icons = {
    success: "✅",
    error: "❌",
    info: "ℹ️",
    warning: "⚠️",
  };

  toast.update(toastId, {
    render: message,
    type: type,
    isLoading: false,
    autoClose: 3000,
    icon: icons[type],
    ...options,
  });
};

// Dismiss all toasts
export const dismissAllToasts = () => {
  toast.dismiss();
};

export default {
  success: showSuccessToast,
  error: showErrorToast,
  info: showInfoToast,
  warning: showWarningToast,
  pizza: showPizzaToast,
  cart: showCartToast,
  paymentSuccess: showPaymentSuccessToast,
  orderPlaced: showOrderPlacedToast,
  loading: showLoadingToast,
  update: updateToast,
  dismissAll: dismissAllToasts,
};
