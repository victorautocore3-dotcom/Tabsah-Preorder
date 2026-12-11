import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Clock, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCustomerOrderStatus, formatNaira, Order } from '../data/storeData';
import { BackButton } from '../components/BackButton';
import {
  cleanupFlutterwaveDom,
  loadFlutterwaveScript,
  openFlutterwaveCheckout,
  verifyFlutterwavePayment,
} from '../services/flutterwave';

type CheckoutPaymentState = 'verified' | 'pending' | 'awaiting_payment';

interface CheckoutReceiptState {
  order: Order;
  paymentState: CheckoutPaymentState;
  paymentRef: string;
  expectedPayNowNaira: number;
  notice?: string;
}

export const CheckoutPage: React.FC = () => {
  const {
    cartDetailedItems,
    cartSubtotal,
    cartSection,
    cartHasMixedSections,
    currentCustomer,
    authLoading,
    settings,
    placeOrder,
    initiateOrderPayment,
    refreshOrderById,
    refreshOrdersAndPayments,
    navigate,
  } = useStore();

  const [name, setName] = useState(currentCustomer?.name ?? '');
  const [whatsApp, setWhatsApp] = useState(currentCustomer?.whatsApp ?? '');
  const [email, setEmail] = useState(currentCustomer?.email ?? '');
  const [deliveryZoneId, setDeliveryZoneId] = useState(
    settings.deliveryFees[0]?.id ?? 'lagos-island'
  );
  const [deliveryAddress, setDeliveryAddress] = useState(currentCustomer?.deliveryAddress ?? '');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [deliveryState, setDeliveryState] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittingLabel, setSubmittingLabel] = useState('');
  const [checkoutReceipt, setCheckoutReceipt] = useState<CheckoutReceiptState | null>(null);

  useEffect(() => {
    void loadFlutterwaveScript().catch(() => {
      // Preload is best-effort; errors are surfaced when the customer clicks Pay
    });
  }, []);

  useEffect(() => {
    if (currentCustomer) {
      setName((prev) => prev || currentCustomer.name);
      setWhatsApp((prev) => prev || currentCustomer.whatsApp);
      setEmail((prev) => prev || currentCustomer.email);
      setDeliveryAddress((prev) => prev || currentCustomer.deliveryAddress);
    }
  }, [currentCustomer]);

  const isAvailableOrder = cartSection === 'available';
  const selectedZone =
    settings.deliveryFees.find((z) => z.id === deliveryZoneId) ?? settings.deliveryFees[0];
  const deliveryFee = isAvailableOrder ? (selectedZone ? selectedZone.feeNaira : 0) : 0;
  const totalToPayNow = cartSubtotal + deliveryFee;

  const payButtonLabel = `Pay with Flutterwave (${formatNaira(totalToPayNow)})`;

  const launchFlutterwaveForOrder = async (
    order: Order,
    paymentRef: string,
    amountNaira: number
  ) => {
    setSubmittingLabel('Opening Flutterwave...');
    const description =
      order.orderType === 'available'
        ? `Available Goods order ${order.orderNumber}`
        : `Goods payment for pre-order ${order.orderNumber}`;

    const modalOutcome = await openFlutterwaveCheckout({
      tx_ref: paymentRef,
      amount: amountNaira,
      customer: {
        email: order.customerEmail || currentCustomer?.email || '',
        name: order.customerName || currentCustomer?.name || 'Customer',
        phone: order.customerWhatsApp || currentCustomer?.whatsApp || '',
      },
      description,
    });

    if (modalOutcome.status === 'load_error') {
      setCheckoutReceipt({
        order,
        paymentState: 'awaiting_payment',
        paymentRef,
        expectedPayNowNaira: amountNaira,
        notice: modalOutcome.error,
      });
      return;
    }

    if (modalOutcome.status === 'closed') {
      await refreshOrdersAndPayments();
      setCheckoutReceipt({
        order,
        paymentState: 'awaiting_payment',
        paymentRef,
        expectedPayNowNaira: amountNaira,
      });
      return;
    }

    setSubmittingLabel('Confirming payment...');
    const verified = await verifyFlutterwavePayment({
      transaction_id: modalOutcome.transaction_id,
      reference: paymentRef,
    });

    if (verified) {
      const refreshedOrder = await refreshOrderById(order.id);
      setCheckoutReceipt({
        order: refreshedOrder ?? order,
        paymentState: 'verified',
        paymentRef,
        expectedPayNowNaira: amountNaira,
      });
      return;
    }

    await refreshOrdersAndPayments();
    setCheckoutReceipt({
      order,
      paymentState: 'pending',
      paymentRef,
      expectedPayNowNaira: amountNaira,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!currentCustomer) {
      navigate({ page: 'login', redirectTo: 'checkout' });
      return;
    }

    if (cartHasMixedSections) {
      setFormError(
        'Your cart has items from both Pre-Order With Tabsah and Available Goods. Please order each section separately.'
      );
      return;
    }

    const missingFields: string[] = [];
    if (!name.trim()) missingFields.push('Full Name');
    if (!whatsApp.trim()) missingFields.push('WhatsApp Phone Number');
    if (!email.trim()) missingFields.push('Email Address');
    if (!deliveryAddress.trim()) missingFields.push('Full Delivery Address');
    if (!deliveryCity.trim()) missingFields.push('City / Town');
    if (!deliveryState.trim()) missingFields.push('State');

    if (missingFields.length > 0) {
      setFormError(
        missingFields.length === 1
          ? `Please enter your ${missingFields[0]} before placing your order.`
          : `Please fill in the following required fields: ${missingFields.join(', ')}.`
      );
      return;
    }
    if (!email.trim().includes('@')) {
      setFormError('Please enter a valid Email Address.');
      return;
    }
    if (!acceptedTerms) {
      setFormError('Please tick the box to accept the store terms before paying.');
      return;
    }

    setSubmitting(true);
    setSubmittingLabel('Creating order...');
    try {
      const result = await placeOrder({
        name,
        whatsApp,
        email,
        deliveryZoneId,
        deliveryAddress,
        deliveryCity,
        deliveryState,
        deliveryNote,
      });

      if (!result.ok || !result.order || !result.paymentRef || result.payNowAmount === undefined) {
        setFormError(result.error ?? 'Could not create your order. Please try again.');
        return;
      }

      await launchFlutterwaveForOrder(result.order, result.paymentRef, result.payNowAmount);
    } catch (err) {
      cleanupFlutterwaveDom({ removePreload: true });
      setFormError(
        err instanceof Error && err.message
          ? err.message
          : 'The Flutterwave payment window did not start. Please try again.'
      );
    } finally {
      setSubmitting(false);
      setSubmittingLabel('');
    }
  };

  const handleRetryAwaitingPayment = async () => {
    if (!checkoutReceipt || submitting) return;
    setSubmitting(true);
    setSubmittingLabel('Preparing Flutterwave payment...');
    try {
      const prep = await initiateOrderPayment(checkoutReceipt.order.id, 'goods');
      if (!prep.ok || !prep.order || !prep.paymentRef || prep.amount === undefined) {
        setCheckoutReceipt((prev) =>
          prev
            ? {
                ...prev,
                notice: prep.error ?? 'Could not start payment retry. Please try again.',
              }
            : prev
        );
        return;
      }
      await launchFlutterwaveForOrder(prep.order, prep.paymentRef, prep.amount);
    } catch (err) {
      cleanupFlutterwaveDom({ removePreload: true });
      setCheckoutReceipt((prev) =>
        prev
          ? {
              ...prev,
              notice:
                err instanceof Error && err.message
                  ? err.message
                  : 'The Flutterwave payment window did not start. Please try again.',
            }
          : prev
      );
    } finally {
      setSubmitting(false);
      setSubmittingLabel('');
    }
  };

  if (checkoutReceipt) {
    const { order: receiptOrder, paymentState, paymentRef, expectedPayNowNaira, notice } =
      checkoutReceipt;
    const isPreorderReceipt = receiptOrder.orderType !== 'available';

    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="mb-5">
          <BackButton fallback={{ page: 'shop', section: receiptOrder.orderType }} />
        </div>
        <div className="border border-[#F0D9E3] bg-white p-8 sm:p-12">
          {paymentState === 'verified' ? (
            <>
              <div className="w-11 h-11 bg-[#FFF1F6] text-[#E8005F] flex items-center justify-center mb-6">
                <Check className="w-5 h-5" />
              </div>
              <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
                {isPreorderReceipt ? 'Pre-Order Confirmed' : 'Order Confirmed'}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#222222] leading-tight">
                {isPreorderReceipt ? 'Goods paid in full.' : 'Order paid in full.'}
              </h1>
              <p className="mt-4 text-base text-[#3D3D3D] leading-relaxed">
                {isPreorderReceipt
                  ? 'Goods paid in full. Your goods are on their way from China, about 3 months. We will tell you when they arrive, then you pay the shipping fee here before delivery.'
                  : `Order ${receiptOrder.orderNumber} is paid in full. Your Available Goods are ready in Nigeria, and we will contact you on WhatsApp (${receiptOrder.customerWhatsApp}) for fast delivery or pickup.`}
              </p>
            </>
          ) : paymentState === 'pending' ? (
            <>
              <div className="w-11 h-11 bg-[#FFF1F6] text-[#52005C] flex items-center justify-center mb-6">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
                Payment Pending Verification
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#222222] leading-tight">
                We are confirming your payment, this can take a few minutes
              </h1>
              <p className="mt-4 text-base text-[#555555] leading-relaxed">
                Order <strong className="text-[#222222]">{receiptOrder.orderNumber}</strong> has
                been saved to your account ({receiptOrder.customerEmail}) with payment reference{' '}
                <strong className="font-mono text-[#222222]">{paymentRef}</strong>. Your payment
                status is currently <strong>Pending</strong> until Flutterwave verification
                completes.
              </p>
            </>
          ) : (
            <>
              <div className="w-11 h-11 bg-[#FFF1F6] text-[#E8005F] flex items-center justify-center mb-6">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
                Awaiting Payment
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#222222] leading-tight">
                Order {receiptOrder.orderNumber} is saved and awaiting payment
              </h1>
              <p className="mt-4 text-base text-[#555555] leading-relaxed">
                Your Flutterwave checkout window was closed before payment was completed. Your order
                is saved in your account as <strong>Awaiting payment</strong>, and you can retry
                paying now or anytime from My Orders.
              </p>
              {notice && (
                <div
                  role="alert"
                  className="mt-4 p-4 bg-[#FEF2F2] border border-[#FECACA] text-base font-medium text-[#991B1B]"
                >
                  {notice}
                </div>
              )}
            </>
          )}

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 border-t border-b border-[#F0D9E3] divide-y sm:divide-y-0 sm:divide-x divide-[#F0D9E3]">
            <div className="py-5 sm:pr-5">
              <p className="text-[13px] tracking-[0.13em] uppercase text-[#666666]">
                {isPreorderReceipt ? 'Goods Total' : 'Order Total'}
              </p>
              <p className="mt-1.5 text-xl font-semibold text-[#222222] tabular-nums">
                {formatNaira(receiptOrder.fullTotalNaira)}
              </p>
            </div>
            <div className="py-5 sm:px-5">
              <p className="text-[13px] tracking-[0.13em] uppercase text-[#E8005F]">
                {paymentState === 'verified' ? 'Paid Now' : 'Amount Due Now'}
              </p>
              <p className="mt-1.5 text-xl font-semibold text-[#E8005F] tabular-nums">
                {formatNaira(expectedPayNowNaira)}
              </p>
              {paymentState !== 'verified' && (
                <p className="mt-1 text-sm text-[#52005C]">
                  {paymentState === 'pending' ? 'Pending verification' : 'Not paid yet'}
                </p>
              )}
            </div>
            <div className="py-5 sm:pl-5">
              <p className="text-[13px] tracking-[0.13em] uppercase text-[#52005C]">
                {isPreorderReceipt ? 'Shipping Fee' : 'Delivery Fee'}
              </p>
              <p className="mt-1.5 text-base font-semibold text-[#52005C]">
                {isPreorderReceipt
                  ? 'Paid when goods arrive in Nigeria'
                  : formatNaira(receiptOrder.deliveryFeeNaira)}
              </p>
            </div>
          </div>

          <div className="mt-6 text-base text-[#555555] space-y-1.5">
            <p>
              <strong className="text-[#222222]">Order Number:</strong>{' '}
              <span className="text-[#222222]">{receiptOrder.orderNumber}</span>
            </p>
            <p>
              <strong className="text-[#222222]">Section:</strong>{' '}
              {isPreorderReceipt ? 'Pre-Order With Tabsah' : 'Available Goods'}
            </p>
            <p>
              <strong className="text-[#222222]">Payment Reference:</strong>{' '}
              <span className="font-mono text-sm text-[#222222]">{paymentRef}</span>
            </p>
            <p>
              <strong className="text-[#222222]">Payment Provider:</strong> Flutterwave
            </p>
            <p>
              <strong className="text-[#222222]">Order Status:</strong>{' '}
              {paymentState === 'pending'
                ? 'Pending payment confirmation'
                : formatCustomerOrderStatus(receiptOrder)}
            </p>
            <p>
              <strong className="text-[#222222]">Delivery Address:</strong>{' '}
              {[
                receiptOrder.deliveryAddress,
                receiptOrder.deliveryCity,
                receiptOrder.deliveryState,
              ]
                .filter(Boolean)
                .join(', ')}
            </p>
            {receiptOrder.deliveryNote && (
              <p>
                <strong className="text-[#222222]">Landmark / Delivery Note:</strong>{' '}
                {receiptOrder.deliveryNote}
              </p>
            )}
          </div>

          <div className="mt-9 flex flex-wrap gap-4">
            {paymentState === 'awaiting_payment' && (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleRetryAwaitingPayment()}
                className="px-7 py-3.5 bg-[#E8005F] hover:bg-[#C4004F] disabled:opacity-60 text-white text-[13px] tracking-[0.16em] uppercase font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? submittingLabel || 'Opening Flutterwave...'
                    : `Retry Payment with Flutterwave (${formatNaira(expectedPayNowNaira)})`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                navigate({ page: 'account', tab: 'orders', orderId: receiptOrder.id })
              }
              className={`px-7 py-3.5 text-white text-[13px] tracking-[0.16em] uppercase font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                paymentState === 'awaiting_payment'
                  ? 'bg-[#52005C] hover:bg-[#3D0045]'
                  : 'bg-[#E8005F] hover:bg-[#C4004F]'
              }`}
            >
              <span>View Order in My Orders</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', section: receiptOrder.orderType })}
              className="px-7 py-3.5 border border-[#F0D9E3] hover:border-[#52005C] text-[#222222] text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center text-base text-[#555555]">
        Checking your account...
      </div>
    );
  }

  if (!currentCustomer) {
    return (
      <div className="max-w-xl mx-auto px-5 py-14 sm:py-16">
        <div className="mb-5">
          <BackButton fallback={{ page: 'shop' }} />
        </div>
        <div className="border border-[#F0D9E3] bg-white p-8 sm:p-10 space-y-5 text-center">
          <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C]">
            Sign In Required
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#222222]">
            Sign in before checking out
          </h1>
          <p className="text-base text-[#555555] leading-relaxed">
            Please sign in or create your Tabsah customer account first so your orders, delivery
            updates, and shipping fee payments stay saved in your account. Your bag items will stay
            right here.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'login', redirectTo: 'checkout' })}
              className="px-7 py-3.5 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Sign In / Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'cart' })}
              className="px-6 py-3.5 border border-[#F0D9E3] hover:border-[#52005C] text-[#222222] text-[13px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
            >
              Back to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartDetailedItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 sm:py-20">
        <div className="mb-8">
          <BackButton fallback={{ page: 'shop' }} />
        </div>
        <div className="text-center">
          <h1 className="font-display text-3xl font-medium text-[#222222]">
            No items ready for checkout
          </h1>
          <p className="mt-3 text-base text-[#555555]">
            Add at least one item to your cart before checking out.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="mt-7 px-7 py-3.5 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
          >
            Go to Shop
          </button>
        </div>
      </div>
    );
  }

  if (cartHasMixedSections) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 sm:py-20">
        <div className="mb-8">
          <BackButton fallback={{ page: 'cart' }} />
        </div>
        <div className="border border-[#FECACA] bg-[#FEF2F2] p-8 sm:p-10 space-y-5">
          <div className="flex items-start gap-3 text-[#991B1B]">
            <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] tracking-[0.18em] uppercase font-semibold mb-1">
                One Section Per Order
              </p>
              <h1 className="font-display text-3xl font-medium text-[#222222]">
                Please order each section separately
              </h1>
            </div>
          </div>
          <p className="text-base text-[#4A4A4A] leading-relaxed">
            Your cart contains items from both <strong>Pre-Order With Tabsah</strong> (shipped from
            China in about 3 months) and <strong>Available Goods</strong> (ready in Nigeria now).
            Please return to your cart and remove one section before placing your order.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'cart' })}
            className="px-7 py-3.5 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
          >
            Back to Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="mb-5">
        <BackButton fallback={{ page: 'cart' }} />
      </div>
      <div className="pb-8 mb-10 border-b border-[#F0D9E3]">
        <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
          {isAvailableOrder ? 'Checkout · Available Goods' : 'Checkout · Pre-Order With Tabsah'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#222222]">
          {isAvailableOrder ? 'Complete Your Order' : 'Complete Your Pre-Order'}
        </h1>
        <p className="mt-2 text-base text-[#555555]">
          {isAvailableOrder
            ? 'Enter your delivery details and pay in full for fast delivery or pickup in Nigeria.'
            : 'Enter your delivery details and pay the full price of your goods today. You will pay the shipping fee when your goods arrive in Nigeria.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
      >
        {/* Left Form */}
        <div className="lg:col-span-7 min-w-0 space-y-10">
          <section className="space-y-6 pb-8 border-b border-[#EFE5EA]">
            <div>
              <p className="text-[13px] tracking-[0.18em] uppercase text-[#52005C] mb-1">Step 01</p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#222222]">
                Customer and Delivery Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="co-name"
                  className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-2"
                >
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Chidinma Eze"
                  className="w-full h-11 px-3.5 border border-[#F0D9E3] bg-white text-base text-[#222222] focus:border-[#E8005F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="co-whatsapp"
                  className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-2"
                >
                  WhatsApp Phone Number
                </label>
                <input
                  id="co-whatsapp"
                  type="tel"
                  required
                  value={whatsApp}
                  onChange={(e) => setWhatsApp(e.target.value)}
                  placeholder="e.g. +234 803 123 4567"
                  className="w-full h-11 px-3.5 border border-[#F0D9E3] bg-white text-base text-[#222222] focus:border-[#E8005F] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="co-email"
                className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-2"
              >
                Email Address
              </label>
              <input
                id="co-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3.5 border border-[#F0D9E3] bg-white text-base text-[#222222] focus:border-[#E8005F] focus:outline-none"
              />
            </div>

            {isAvailableOrder ? (
              <div>
                <label
                  htmlFor="co-zone"
                  className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-2"
                >
                  Delivery Zone
                </label>
                <select
                  id="co-zone"
                  value={deliveryZoneId}
                  onChange={(e) => setDeliveryZoneId(e.target.value)}
                  className="w-full h-11 px-3.5 border border-[#F0D9E3] bg-white text-base text-[#222222] focus:border-[#E8005F] focus:outline-none"
                >
                  {settings.deliveryFees.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.label} ({formatNaira(zone.feeNaira)})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="bg-[#FFF1F6] border border-[#F0D9E3] p-4 text-base text-[#3D3D3D] leading-relaxed">
                <strong className="font-semibold text-[#52005C]">Shipping fee:</strong> to be paid
                when your goods arrive in Nigeria. No shipping fee is charged today.
              </div>
            )}

            <div>
              <label
                htmlFor="co-address"
                className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-2"
              >
                Full Delivery Address
              </label>
              <textarea
                id="co-address"
                required
                rows={3}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House number, street name, estate or area"
                className="w-full p-3.5 border border-[#F0D9E3] bg-white text-base text-[#222222] focus:border-[#E8005F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="co-city"
                  className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-2"
                >
                  City / Town
                </label>
                <input
                  id="co-city"
                  type="text"
                  required
                  value={deliveryCity}
                  onChange={(e) => setDeliveryCity(e.target.value)}
                  placeholder="e.g. Ikeja or Lekki"
                  className="w-full h-11 px-3.5 border border-[#F0D9E3] bg-white text-base text-[#222222] focus:border-[#E8005F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="co-state"
                  className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-2"
                >
                  State
                </label>
                <input
                  id="co-state"
                  type="text"
                  required
                  value={deliveryState}
                  onChange={(e) => setDeliveryState(e.target.value)}
                  placeholder="e.g. Lagos"
                  className="w-full h-11 px-3.5 border border-[#F0D9E3] bg-white text-base text-[#222222] focus:border-[#E8005F] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="co-note"
                className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-2"
              >
                Landmark or Delivery Note (Optional)
              </label>
              <input
                id="co-note"
                type="text"
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="e.g. Opposite Total filling station, call at the gate"
                className="w-full h-11 px-3.5 border border-[#F0D9E3] bg-white text-base text-[#222222] focus:border-[#E8005F] focus:outline-none"
              />
            </div>
          </section>

          {/* Signed-in Customer Account Confirmation */}
          <section className="space-y-5 pb-8 border-b border-[#EFE5EA]">
            <div>
              <p className="text-[13px] tracking-[0.18em] uppercase text-[#52005C] mb-1">Step 02</p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#222222]">
                Your Customer Account
              </h2>
            </div>

            <div className="bg-[#FFF1F6] border border-[#F0D9E3] p-4 text-base text-[#222222] leading-relaxed">
              Signed in as <strong>{currentCustomer.name}</strong> ({currentCustomer.email}). Your
              order will be saved in My Orders so you can follow updates and pay your shipping fee
              when pre-order goods arrive.
            </div>
          </section>

          {/* Terms Acceptance */}
          <section className="bg-[#FFF1F6] border border-[#F0D9E3] p-5">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1.5 w-4 h-4 accent-[#E8005F] shrink-0"
              />
              <span className="text-base text-[#222222] leading-relaxed">
                {isAvailableOrder ? (
                  <>
                    I understand that I am paying in full today for Available Goods in Nigeria,
                    including delivery. I accept the{' '}
                  </>
                ) : (
                  <>
                    I understand that these are pre-order goods coming from China in about 3 months.
                    I am paying the full price of the goods today, and I will pay the shipping fee
                    when my goods arrive in Nigeria before delivery. I accept the{' '}
                  </>
                )}
                <button
                  type="button"
                  onClick={() => navigate({ page: 'info', slug: 'preorder-terms' })}
                  className="font-semibold text-[#E8005F] hover:text-[#52005C] underline underline-offset-4 cursor-pointer"
                >
                  Pre-Order Terms
                </button>
                .
              </span>
            </label>
          </section>

          {formError && (
            <div
              role="alert"
              className="p-4 bg-[#FEF2F2] border border-[#FECACA] text-base font-medium text-[#991B1B]"
            >
              {formError}
            </div>
          )}
        </div>

        {/* Right Summary & Pay CTA */}
        <aside className="lg:col-span-5 min-w-0 border border-[#F0D9E3] bg-white p-5 sm:p-8 space-y-6">
          <div>
            <p className="text-[13px] tracking-[0.18em] uppercase text-[#52005C] mb-1">
              {isAvailableOrder ? 'Available Goods' : 'Pre-Order With Tabsah'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#222222]">
              Order Summary
            </h2>
          </div>

          <ul className="divide-y divide-[#F3E7EC] border-t border-b border-[#F3E7EC]">
            {cartDetailedItems.map(({ cartKey, product, variantLabel, quantity, lineTotal }) => (
              <li key={cartKey} className="py-3.5 flex items-start justify-between gap-3 text-base">
                <div>
                  <p className="font-medium text-[#222222]">
                    {product.name}{' '}
                    <span className="text-[#666666] font-normal">x {quantity}</span>
                  </p>
                  {variantLabel && (
                    <p className="text-sm font-medium text-[#52005C] mt-0.5">
                      Option: {variantLabel}
                    </p>
                  )}
                  <p className="text-sm text-[#666666] mt-0.5">
                    {isAvailableOrder ? 'In stock in Nigeria' : 'Arrives in about 3 months'}
                  </p>
                </div>
                <span className="font-semibold text-[#222222] tabular-nums shrink-0">
                  {formatNaira(lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2.5 text-base">
            <div className="flex justify-between gap-3">
              <span className="text-[#666666]">Goods Total</span>
              <span className="font-medium text-[#222222] tabular-nums">
                {formatNaira(cartSubtotal)}
              </span>
            </div>

            {isAvailableOrder ? (
              <div className="flex justify-between gap-3">
                <span className="text-[#666666]">Delivery Fee</span>
                <span className="font-medium text-[#222222] tabular-nums">
                  {formatNaira(deliveryFee)}
                </span>
              </div>
            ) : (
              <div className="flex justify-between gap-3 items-start">
                <span className="text-[#666666] shrink-0">Shipping fee</span>
                <span className="font-medium text-[#52005C] text-right text-sm">
                  to be paid when your goods arrive in Nigeria
                </span>
              </div>
            )}

            <div className="flex justify-between items-baseline pt-3 border-t border-[#EFE5EA]">
              <span className="font-semibold text-[#222222] text-lg">Pay Now</span>
              <span className="font-display text-3xl font-semibold text-[#E8005F] tabular-nums">
                {formatNaira(totalToPayNow)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 px-5 sm:px-6 bg-[#E8005F] hover:bg-[#C4004F] disabled:opacity-60 text-white text-[13px] tracking-[0.14em] sm:tracking-[0.16em] uppercase font-semibold inline-flex items-center justify-center gap-2.5 text-center transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>{submitting ? submittingLabel || 'Opening Flutterwave...' : payButtonLabel}</span>
          </button>

          <div className="flex items-start gap-2.5 text-base text-[#666666] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#52005C] shrink-0 mt-1" />
            <span>
              Secured by Flutterwave. Your order is saved before checkout opens, and payment is
              confirmed after verification.
            </span>
          </div>
        </aside>
      </form>
    </div>
  );
};
