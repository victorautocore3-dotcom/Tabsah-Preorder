import React from 'react';
import { AlertCircle, ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNaira } from '../data/storeData';
import { ProductImage } from '../components/ProductImage';
import { BackButton } from '../components/BackButton';

export const CartPage: React.FC = () => {
  const {
    cartDetailedItems,
    cartSubtotal,
    cartSection,
    cartHasMixedSections,
    updateCartQuantity,
    removeFromCart,
    navigate,
  } = useStore();

  if (cartDetailedItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="mb-8">
          <BackButton fallback={{ page: 'shop' }} />
        </div>
        <div className="text-center">
          <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-3">
            Shopping Bag
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#222222]">
            Your bag is empty
          </h1>
          <p className="mt-4 text-base text-[#555555] max-w-md mx-auto leading-relaxed">
            Browse Pre-Order With Tabsah for goods from China, or check Available Goods already in
            Nigeria.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', section: 'preorder' })}
              className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
            >
              <span>Shop Pre-Order</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', section: 'available' })}
              className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#52005C] text-[#52005C] hover:bg-[#52005C] hover:text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
            >
              <span>Shop Available Goods</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isPreorderCart = cartSection === 'preorder';
  const isAvailableCart = cartSection === 'available';

  return (
    <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="mb-5">
        <BackButton fallback={{ page: 'shop', section: cartSection ?? 'preorder' }} />
      </div>
      <div className="pb-8 mb-10 border-b border-[#F0D9E3]">
        <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
          {cartHasMixedSections
            ? 'Two Sections in Bag'
            : isAvailableCart
              ? 'Section: Available Goods'
              : 'Section: Pre-Order With Tabsah'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#222222]">
          Your Shopping Cart
        </h1>
        <p className="mt-2 text-base text-[#555555]">
          {cartHasMixedSections
            ? 'Pre-Order items and Available Goods must be ordered separately.'
            : isAvailableCart
              ? 'Goods already in Nigeria. Delivery fee is added at checkout.'
              : 'Goods ordered from China. You pay the full price of your goods today, and pay shipping when they arrive in Nigeria.'}
        </p>
      </div>

      {cartHasMixedSections && (
        <div
          role="alert"
          className="mb-8 p-5 bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-3.5 text-[#991B1B]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1 text-base leading-relaxed">
            <p className="font-semibold">Please order each section separately</p>
            <p>
              Your bag has both <strong>Pre-Order With Tabsah</strong> items and{' '}
              <strong>Available Goods</strong>. Remove the items from one section so you can
              complete checkout for each section on its own order.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-7 min-w-0 divide-y divide-[#EFE5EA] border-t border-b border-[#EFE5EA]">
          {cartDetailedItems.map(
            ({ cartKey, product, variantLabel, unitPriceNaira, quantity, lineTotal }) => {
              const itemIsAvailable = product.listingType === 'available';
              return (
                <div key={cartKey} className="py-6 flex flex-col sm:flex-row gap-6">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', productSlug: product.slug })}
                    className="w-full sm:w-32 aspect-[4/3] sm:aspect-square bg-[#F8F5F7] overflow-hidden shrink-0 cursor-pointer"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span
                          className={`inline-block text-white text-[13px] tracking-[0.12em] uppercase font-semibold px-2.5 py-0.5 mb-2 ${
                            itemIsAvailable ? 'bg-[#E8005F]' : 'bg-[#52005C]'
                          }`}
                        >
                          {itemIsAvailable ? 'In Stock' : 'Pre-Order'}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'product', productSlug: product.slug })}
                          className="block text-left cursor-pointer"
                        >
                          <h2 className="font-display text-2xl sm:text-[28px] font-medium text-[#222222] hover:text-[#E8005F] leading-snug">
                            {product.name}
                          </h2>
                        </button>
                        {variantLabel && (
                          <p className="mt-1 text-sm font-medium text-[#52005C]">
                            Option: {variantLabel}
                          </p>
                        )}
                        <p className="mt-1.5 text-sm text-[#666666]">
                          {itemIsAvailable
                            ? 'Available Goods · In stock in Nigeria'
                            : 'Pre-Order With Tabsah · Arrives in about 3 months'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id, variantLabel)}
                        aria-label={`Remove ${product.name}`}
                        className="p-2 text-[#666666] hover:text-[#E8005F] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.75]" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <div className="inline-flex items-center border border-[#F0D9E3] bg-white h-9">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1, variantLabel)}
                          aria-label="Decrease quantity"
                          className="w-8 h-full flex items-center justify-center text-[#222222] hover:text-[#E8005F] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-base font-medium tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1, variantLabel)}
                          aria-label="Increase quantity"
                          className="w-8 h-full flex items-center justify-center text-[#222222] hover:text-[#E8005F] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm text-[#666666] tabular-nums">
                          {formatNaira(unitPriceNaira)} each
                        </p>
                        <p className="text-lg font-semibold text-[#222222] tabular-nums">
                          {formatNaira(lineTotal)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
          )}

          <div className="pt-6">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', section: cartSection ?? 'preorder' })}
              className="text-[13px] tracking-[0.14em] uppercase font-semibold text-[#E8005F] hover:text-[#52005C] underline underline-offset-4 cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>

        {/* Summary Panel */}
        <aside className="lg:col-span-5 min-w-0 bg-[#FFF1F6] border border-[#F0D9E3] p-6 sm:p-9">
          <p className="text-[13px] tracking-[0.18em] uppercase font-medium text-[#52005C] mb-2">
            {cartHasMixedSections
              ? 'Mixed Cart'
              : isAvailableCart
                ? 'Available Goods'
                : 'Pre-Order With Tabsah'}
          </p>
          <h2 className="font-display text-3xl font-medium text-[#222222] mb-6">
            Order Summary
          </h2>

          <div className="divide-y divide-[#EBCAD8] border-t border-b border-[#EBCAD8]">
            <div className="py-4 flex items-baseline justify-between gap-4">
              <div>
                <p className="text-base font-semibold text-[#222222]">Goods Total</p>
                <p className="text-sm text-[#555555]">Full price of all items in your bag</p>
              </div>
              <span className="font-display text-3xl font-semibold text-[#E8005F] tabular-nums">
                {formatNaira(cartSubtotal)}
              </span>
            </div>

            {isPreorderCart && (
              <div className="py-4 space-y-1">
                <p className="text-base font-medium text-[#52005C]">Shipping fee</p>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  To be paid when your goods arrive in Nigeria. No shipping fee is charged at
                  checkout today.
                </p>
              </div>
            )}

            {isAvailableCart && (
              <div className="py-4 space-y-1">
                <p className="text-base font-medium text-[#52005C]">Delivery fee</p>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  Calculated at checkout based on your delivery location in Nigeria.
                </p>
              </div>
            )}
          </div>

          <p className="mt-5 text-base text-[#4A4A4A] leading-relaxed">
            {cartHasMixedSections
              ? 'Keep only Pre-Order items or only Available Goods in your bag before checking out.'
              : isAvailableCart
                ? 'Pay in full at checkout for fast delivery or pickup in Lagos.'
                : 'You pay the full price of your goods today. Your goods travel from China in about 3 months, then you pay the shipping fee when they land.'}
          </p>

          <button
            type="button"
            disabled={cartHasMixedSections}
            onClick={() => navigate({ page: 'checkout' })}
            className="mt-7 w-full py-4 px-6 bg-[#E8005F] hover:bg-[#C4004F] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[13px] tracking-[0.16em] uppercase font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
};
