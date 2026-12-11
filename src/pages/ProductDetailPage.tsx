import React, { useEffect, useState } from 'react';
import { Check, MessageCircle, Minus, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNaira, getLowestVariant } from '../data/storeData';
import { ProductImage } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';
import { BackButton } from '../components/BackButton';

interface ProductDetailPageProps {
  productSlug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productSlug }) => {
  const { products, productsLoading, categories, navigate, addToCart, getWhatsAppUrl } =
    useStore();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const product = products.find((p) => p.slug === productSlug) ?? null;
  const lowestVariant = product ? getLowestVariant(product) : undefined;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantLabel, setSelectedVariantLabel] = useState<string>(
    lowestVariant?.label ?? ''
  );

  useEffect(() => {
    if (!product) return;
    setActiveImageIndex(0);
    setQuantity(1);
    setJustAdded(false);
    const nextLowest = getLowestVariant(product);
    setSelectedVariantLabel(nextLowest?.label ?? '');
  }, [product?.id]);

  if (productsLoading) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center text-base text-[#555555]">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 sm:py-20">
        <div className="mb-8">
          <BackButton fallback={{ page: 'shop' }} />
        </div>
        <div className="text-center">
          <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
            Catalogue
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#222222]">
            This item is not available right now
          </h1>
          <p className="mt-3 text-base text-[#555555]">
            Return to the catalogue to browse our current products.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="mt-7 px-7 py-3.5 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
          >
            Back to Catalogue
          </button>
        </div>
      </div>
    );
  }

  const isAvailable = product.listingType === 'available';
  const category = categories.find((c) => c.slug === product.categorySlug);
  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.listingType === product.listingType &&
        (p.categorySlug === product.categorySlug || p.featured)
    )
    .slice(0, 4);

  const galleryImages = product.gallery.length > 0 ? product.gallery : [product.image];

  const selectedVariant =
    product.variants?.find((v) => v.label === selectedVariantLabel) ?? lowestVariant;
  const activeUnitPrice = selectedVariant ? selectedVariant.priceNaira : product.priceNaira;
  const lineFullTotal = activeUnitPrice * quantity;

  const handleAddToCart = () => {
    if (!product.isPreOrderOpen) return;
    addToCart(product.id, quantity, selectedVariant?.label);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2600);
  };

  return (
    <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-10 border-b border-[#EFE5EA]">
        <nav className="text-[13px] tracking-[0.14em] uppercase text-[#666666] flex items-center gap-2 flex-wrap min-w-0">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="hover:text-[#E8005F] cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', section: product.listingType })}
            className="hover:text-[#E8005F] cursor-pointer"
          >
            {isAvailable ? 'Available Goods' : 'Pre-Order With Tabsah'}
          </button>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() =>
                  navigate({
                    page: 'shop',
                    section: product.listingType,
                    categorySlug: category.slug,
                  })
                }
                className="hover:text-[#E8005F] cursor-pointer"
              >
                {category.name}
              </button>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#222222] font-medium break-words">{product.name}</span>
        </nav>

        <BackButton fallback={{ page: 'shop', section: product.listingType }} />
      </div>

      {/* Main Split: Photo Left, Purchase Column Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left: Studio Gallery */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          <div className="aspect-[4/3] w-full bg-[#F8F5F7] overflow-hidden">
            <ProductImage
              src={galleryImages[activeImageIndex] ?? product.image}
              alt={`${product.name} view ${activeImageIndex + 1}`}
              className="w-full h-full object-cover"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {galleryImages.map((imgSrc, idx) => {
                const isActive = idx === activeImageIndex;
                return (
                  <button
                    key={`${product.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View photo ${idx + 1} of ${galleryImages.length}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`aspect-square w-full bg-[#F8F5F7] overflow-hidden border-2 transition-colors cursor-pointer ${
                      isActive ? 'border-[#E8005F]' : 'border-transparent hover:border-[#F0D9E3]'
                    }`}
                  >
                    <ProductImage
                      src={imgSrc}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 pt-2 border-t border-[#EFE5EA] text-sm">
            <div className="pt-2 sm:pt-3 min-w-0">
              <p className="text-[13px] tracking-[0.14em] uppercase text-[#666666]">Section</p>
              <p className="mt-1 font-medium text-[#222222]">
                {isAvailable ? 'Available Goods' : 'Pre-Order With Tabsah'}
              </p>
            </div>
            <div className="pt-2 sm:pt-3 min-w-0">
              <p className="text-[13px] tracking-[0.14em] uppercase text-[#666666]">
                {isAvailable ? 'Availability' : 'Arrival Time'}
              </p>
              <p className="mt-1 font-medium text-[#E8005F]">
                {isAvailable ? 'In stock in Nigeria' : 'Arrives in about 3 months'}
              </p>
            </div>
            <div className="pt-2 sm:pt-3 min-w-0">
              <p className="text-[13px] tracking-[0.14em] uppercase text-[#666666]">Lagos Hub</p>
              <p className="mt-1 font-medium text-[#222222]">Ikorodu, Lagos State</p>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            {!product.isPreOrderOpen ? (
              <span className="inline-block bg-[#222222] text-white text-[13px] tracking-[0.14em] uppercase font-medium px-2.5 py-1">
                Unavailable
              </span>
            ) : isAvailable ? (
              <span className="inline-block bg-[#E8005F] text-white text-[13px] tracking-[0.14em] uppercase font-semibold px-2.5 py-1">
                In Stock
              </span>
            ) : (
              <span className="inline-block bg-[#52005C] text-white text-[13px] tracking-[0.14em] uppercase font-semibold px-2.5 py-1">
                Pre-Order
              </span>
            )}
            <span className="text-[13px] tracking-[0.14em] uppercase text-[#666666]">
              {category ? category.name : 'Curated Find'}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-[48px] font-medium text-[#222222] leading-[1.1] break-words">
            {product.name}
          </h1>

          <p className="mt-4 text-base text-[#555555] leading-relaxed">
            {product.shortSummary}
          </p>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-6 space-y-3">
              <p className="text-[13px] tracking-[0.14em] uppercase font-semibold text-[#52005C]">
                Select Option
              </p>
              <div
                role="radiogroup"
                aria-label={`Select option for ${product.name}`}
                className="flex flex-wrap gap-2.5"
              >
                {product.variants.map((variant) => {
                  const isSelected = selectedVariant?.label === variant.label;
                  return (
                    <button
                      key={variant.label}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedVariantLabel(variant.label)}
                      className={`px-4 py-2.5 border-2 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#E8005F] bg-[#FFF1F6] text-[#222222]'
                          : 'border-[#F0D9E3] bg-white text-[#4A4A4A] hover:border-[#52005C]'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{variant.label}</span>
                      <span
                        className={`block text-sm tabular-nums ${
                          isSelected ? 'text-[#E8005F] font-semibold' : 'text-[#666666]'
                        }`}
                      >
                        {formatNaira(variant.priceNaira)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Full Price Summary */}
          <div className="mt-7 pt-6 pb-6 border-t border-b border-[#F0D9E3] space-y-3.5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[13px] tracking-[0.14em] uppercase text-[#666666]">
                {selectedVariant ? `Price (${selectedVariant.label})` : 'Full Price'}
              </span>
              <span className="font-display text-4xl font-medium text-[#E8005F] tabular-nums">
                {formatNaira(activeUnitPrice)}
              </span>
            </div>

            {quantity > 1 && (
              <div className="flex items-baseline justify-between gap-4 text-base">
                <span className="text-[#555555]">Total for {quantity} items</span>
                <span className="text-lg font-semibold text-[#222222] tabular-nums">
                  {formatNaira(lineFullTotal)}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-between gap-4 text-base pt-2 border-t border-[#F3E7EC]">
              <span className="text-[#555555]">
                {isAvailable ? 'Delivery' : 'Estimated arrival'}
              </span>
              <span className="font-semibold text-[#222222]">
                {isAvailable ? 'Ready in Nigeria now' : 'Arrives in about 3 months'}
              </span>
            </div>
          </div>

          {/* Pre-Order Notice Box (only for Pre-Order products) */}
          {!isAvailable && (
            <div className="mt-6 bg-[#FFF1F6] border border-[#F0D9E3] p-5 space-y-2">
              <p className="text-[13px] tracking-[0.16em] uppercase font-semibold text-[#52005C]">
                Pre-Order Information
              </p>
              <p className="text-base text-[#3D3D3D] leading-relaxed">
                You pay the full price of the goods now. Shipping is not included. You will pay the
                shipping fee when your goods arrive in Nigeria, before delivery.
              </p>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="mt-7 flex flex-col sm:flex-row items-stretch gap-3">
            <div className="inline-flex items-center justify-between border border-[#F0D9E3] bg-white h-12 px-2 sm:w-32 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-8 h-8 flex items-center justify-center text-[#222222] hover:text-[#E8005F] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-base font-semibold text-[#222222] tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="w-8 h-8 flex items-center justify-center text-[#222222] hover:text-[#E8005F] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.isPreOrderOpen}
              onClick={handleAddToCart}
              className={`flex-1 min-h-12 py-3 px-4 sm:px-6 text-[13px] tracking-[0.14em] sm:tracking-[0.16em] uppercase font-semibold inline-flex items-center justify-center gap-2 transition-colors text-center sm:whitespace-nowrap cursor-pointer ${
                product.isPreOrderOpen
                  ? 'bg-[#E8005F] hover:bg-[#C4004F] text-white'
                  : 'bg-[#F3E7EC] text-[#7A7A7A] cursor-not-allowed'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <span>
                  {product.isPreOrderOpen
                    ? `Add to Cart (${formatNaira(lineFullTotal)})`
                    : 'Unavailable'}
                </span>
              )}
            </button>
          </div>

          {justAdded && (
            <div className="mt-4 flex items-center justify-between border border-[#F0D9E3] bg-[#FFF1F6] px-4 py-3 text-base">
              <span className="text-[#222222]">Item added to your bag.</span>
              <button
                type="button"
                onClick={() => navigate({ page: 'cart' })}
                className="text-[13px] tracking-[0.13em] uppercase font-semibold text-[#E8005F] hover:text-[#52005C] underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                View Cart
              </button>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-[#EFE5EA] flex flex-wrap items-center justify-between gap-4 text-[13px]">
            <a
              href={getWhatsAppUrl(
                `Hello Tabsah, I have a question about ${product.name}${
                  selectedVariant ? ` (${selectedVariant.label})` : ''
                }.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 tracking-[0.13em] uppercase font-semibold text-[#E8005F] hover:text-[#52005C]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Ask on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => navigate({ page: 'info', slug: 'preorder-terms' })}
              className="text-sm text-[#666666] hover:text-[#52005C] underline underline-offset-4 cursor-pointer"
            >
              Pre-Order Terms
            </button>
          </div>
        </div>
      </div>

      {/* Product Story & Specifications */}
      <div className="mt-20 pt-14 border-t border-[#F0D9E3] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-6">
          <p className="text-[13px] tracking-[0.18em] uppercase font-medium text-[#52005C] mb-2">
            Details
          </p>
          <h2 className="font-display text-3xl font-medium text-[#222222] mb-4">
            About this item
          </h2>
          <p className="text-base text-[#4A4A4A] leading-relaxed">{product.description}</p>
        </div>

        <div className="lg:col-span-6">
          <p className="text-[13px] tracking-[0.18em] uppercase font-medium text-[#52005C] mb-2">
            Specifications
          </p>
          <h2 className="font-display text-3xl font-medium text-[#222222] mb-4">
            Key details
          </h2>
          <dl className="divide-y divide-[#EFE5EA] border-t border-b border-[#EFE5EA]">
            {product.specifications.map((spec) => (
              <div key={spec.label} className="py-3.5 flex justify-between gap-6 text-base">
                <dt className="text-[#666666]">{spec.label}</dt>
                <dd className="text-[#222222] font-medium text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-24 pt-16 border-t border-[#F0D9E3]">
          <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
            You May Also Like
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#222222] mb-10">
            {isAvailable ? 'More Available Goods' : 'More Pre-Order Items'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-14">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
