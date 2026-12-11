import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { RevealSection } from '../components/RevealSection';

const EDITORIAL_HERO_PREORDER = '/src/assets/images/editorial_hero_boutique_1795468832034.jpg';
const EDITORIAL_HERO_AVAILABLE = '/src/assets/images/editorial_story_living_1795468832033.jpg';
const EDITORIAL_STORY_CURATION = '/src/assets/images/editorial_story_curation_1795468831428.jpg';

export const HomePage: React.FC = () => {
  const { categories, products, productsLoading, navigate, getWhatsAppUrl } = useStore();

  const preorderProducts = products.filter((p) => p.listingType !== 'available');
  const availableProducts = products.filter((p) => p.listingType === 'available');

  const homePreorderProducts = preorderProducts.slice(0, 8);
  const homeAvailableProducts = availableProducts.slice(0, 8);

  const steps = [
    {
      num: '01',
      title: 'Pay for your goods in full.',
      body: 'Choose your items and pay the full price of your goods today.',
    },
    {
      num: '02',
      title: 'Your goods travel from China, about 3 months, and clear customs.',
      body: 'We order directly from China, ship your batch to Nigeria, and handle customs clearance.',
    },
    {
      num: '03',
      title: 'Pay the shipping fee when they arrive.',
      body: 'Once your goods land in Nigeria, we let you know and you pay the shipping fee right here.',
    },
    {
      num: '04',
      title: 'Receive your goods.',
      body: 'After your shipping fee is paid, we deliver to your address anywhere in Nigeria or arrange pickup.',
    },
  ];

  const trustPoints = [
    {
      kicker: 'TWO CLEAR SECTIONS',
      title: 'Pre-Order or Ready Stock',
      body: 'Order goods from China at full item price, or shop Available Goods already in Nigeria.',
    },
    {
      kicker: 'NO HIDDEN CHARGES',
      title: 'Clear Shipping Process',
      body: 'For pre-orders, pay only for your goods today. You pay shipping when your items land in Nigeria.',
    },
    {
      kicker: 'HUMAN UPDATES',
      title: 'Direct WhatsApp Care',
      body: 'Get real updates on WhatsApp from order confirmation through customs clearance to delivery.',
    },
    {
      kicker: 'NATIONWIDE REACH',
      title: 'Lagos to All 36 States',
      body: 'Pickup in Ikorodu, doorstep riders across Lagos, and tracked interstate delivery nationwide.',
    },
  ];

  return (
    <div className="bg-white w-full max-w-full overflow-x-clip">
      {/* Above-the-Fold Split Hero Showing Both Store Sections at First Sight */}
      <section
        aria-label="Shop Pre-Order With Tabsah or Available Goods"
        className="w-full max-w-full bg-[#1C0020] border-b border-[#F0D9E3]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[540px] lg:min-h-[calc(100vh-116px)] lg:max-h-[760px]">
          {/* Panel 1: Pre-Order With Tabsah */}
          <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:p-14 xl:p-16 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/15">
            <ProductImage
              src={EDITORIAL_HERO_PREORDER}
              alt="Pre-Order With Tabsah curated goods from China"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-[#52005C]/78" aria-hidden="true" />

            <div className="relative z-10 max-w-xl my-auto py-4 sm:py-6">
              <p className="text-[13px] tracking-[0.2em] uppercase font-semibold text-[#FFB3D1] mb-3.5">
                Section 01 · From China to Nigeria
              </p>
              <h1 className="font-display text-[clamp(2rem,4.2vw,3.5rem)] font-medium text-white leading-[1.08] break-words">
                Pre-Order With Tabsah
              </h1>
              <p className="mt-4 sm:mt-5 text-base sm:text-lg text-white/95 leading-relaxed">
                Order goods from China. Pay the full price of your goods today. Your goods arrive in
                about 3 months. When they land in Nigeria, you pay the shipping fee, then you
                receive your goods.
              </p>
              <div className="mt-7 sm:mt-8">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', section: 'preorder' })}
                  className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
                >
                  <span>Shop Pre-Order</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75] shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* Panel 2: Available Goods */}
          <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:p-14 xl:p-16 overflow-hidden">
            <ProductImage
              src={EDITORIAL_HERO_AVAILABLE}
              alt="Available Goods in stock in Nigeria"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-[#1C0020]/72" aria-hidden="true" />

            <div className="relative z-10 max-w-xl my-auto py-4 sm:py-6">
              <p className="text-[13px] tracking-[0.2em] uppercase font-semibold text-[#FFB3D1] mb-3.5">
                Section 02 · In Stock in Nigeria
              </p>
              <h2 className="font-display text-[clamp(2rem,4.2vw,3.5rem)] font-medium text-white leading-[1.08] break-words">
                Available Goods
              </h2>
              <p className="mt-4 sm:mt-5 text-base sm:text-lg text-white/95 leading-relaxed">
                Goods already in Nigeria, ready now. Pay in full and get fast delivery or pick up.
              </p>
              <div className="mt-7 sm:mt-8">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', section: 'available' })}
                  className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
                >
                  <span>Shop Available Goods</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75] shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step How Pre-Order Works Strip */}
      <RevealSection>
        <section id="how-it-works" className="border-b border-[#F0D9E3] bg-white">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#EFE5EA]">
              <div>
                <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
                  How Pre-Order Works
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#222222]">
                  Four clear steps from China to your door.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'info', slug: 'preorder-terms' })}
                className="text-[13px] tracking-[0.14em] uppercase font-semibold text-[#E8005F] hover:text-[#52005C] underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                Read Pre-Order Terms
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:gap-8 pt-4">
              {steps.map((step) => (
                <div key={step.num} className="py-6 md:py-5 lg:border-r lg:last:border-r-0 lg:pr-6 border-[#EFE5EA]">
                  <span className="font-display text-3xl font-normal text-[#E8005F] tabular-nums block mb-3">
                    {step.num}
                  </span>
                  <h3 className="font-display text-2xl font-medium text-[#222222] mb-2.5 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-base text-[#555555] leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Product Section 1: Pre-Order With Tabsah */}
      <RevealSection>
        <section className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
                Ordered From China · About 3 Months
              </p>
              <h2 className="font-display text-3xl sm:text-[42px] font-medium text-[#222222] leading-tight">
                Pre-Order With Tabsah
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', section: 'preorder' })}
              className="inline-flex items-center gap-2 text-[13px] tracking-[0.14em] uppercase font-semibold text-[#E8005F] hover:text-[#52005C] underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <span>Shop Pre-Order ({preorderProducts.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {productsLoading ? (
            <div className="border-t border-b border-[#F0D9E3] py-14 text-center text-base text-[#555555]">
              Loading pre-order goods...
            </div>
          ) : homePreorderProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-14">
              {homePreorderProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="border-t border-b border-[#F0D9E3] py-14 text-center">
              <h3 className="font-display text-2xl font-medium text-[#222222]">
                New pre-order items are being added
              </h3>
              <p className="mt-2 text-base text-[#555555] max-w-lg mx-auto">
                Check back shortly or join us on WhatsApp to ask about upcoming items from China.
              </p>
            </div>
          )}
        </section>
      </RevealSection>

      {/* Product Section 2: Available Goods */}
      <RevealSection>
        <section className="bg-[#FFF1F6] border-t border-b border-[#F0D9E3]">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
                  Ready in Nigeria · Pickup or Fast Delivery
                </p>
                <h2 className="font-display text-3xl sm:text-[42px] font-medium text-[#222222] leading-tight">
                  Available Goods
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', section: 'available' })}
                className="inline-flex items-center gap-2 text-[13px] tracking-[0.14em] uppercase font-semibold text-[#E8005F] hover:text-[#52005C] underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                <span>Shop Available Goods ({availableProducts.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {productsLoading ? (
              <div className="bg-white border border-[#F0D9E3] py-14 text-center text-base text-[#555555]">
                Loading available goods...
              </div>
            ) : homeAvailableProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-14">
                {homeAvailableProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-[#F0D9E3] px-6 py-12 sm:py-16 text-center max-w-2xl mx-auto">
                <p className="text-[13px] tracking-[0.18em] uppercase font-semibold text-[#52005C] mb-2">
                  In Stock in Nigeria
                </p>
                <h3 className="font-display text-3xl font-medium text-[#222222]">
                  Available Goods
                </h3>
                <p className="mt-3 text-base sm:text-lg text-[#555555] leading-relaxed">
                  New stock is coming soon. Join us on WhatsApp to be the first to know.
                </p>
                <div className="mt-7">
                  <a
                    href={getWhatsAppUrl(
                      'Hello Pre Order With Tabsah, please let me know when new Available Goods arrive in Nigeria.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-white stroke-[1.75] shrink-0" />
                    <span>Join Us on WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>
      </RevealSection>

      {/* Story-Led Section: Quality Checks in Lagos */}
      <RevealSection>
        <section className="relative w-full max-w-full min-h-[480px] sm:min-h-[520px] flex items-center overflow-hidden bg-[#222222]">
          <ProductImage
            src={EDITORIAL_STORY_CURATION}
            alt="Checked goods packed carefully at our Lagos hub"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#1C0020]/60" aria-hidden="true" />

          <div className="relative z-10 w-full max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-20 sm:py-28 min-w-0">
            <div className="max-w-2xl space-y-5 min-w-0">
              <p className="text-[13px] tracking-[0.22em] uppercase font-medium text-[#FFB3D1]">
                Our Promise
              </p>
              <h2 className="font-display text-[clamp(1.85rem,6.5vw,3.4rem)] font-normal text-white leading-[1.08] break-words">
                Checked by hand when your goods land in Lagos.
              </h2>
              <p className="text-base text-white/90 leading-relaxed max-w-xl">
                Every pre-order from China is checked at our Ikorodu hub when it arrives and clears
                customs. We update you clearly, share your shipping fee, and pack your items with
                care before delivery.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', section: 'preorder' })}
                  className="inline-flex items-center gap-2.5 text-[13px] tracking-[0.18em] uppercase font-semibold text-white hover:text-[#FFB3D1] underline underline-offset-8 transition-colors cursor-pointer"
                >
                  <span>Browse Pre-Order Goods</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* All 11 Categories Gallery */}
      <RevealSection>
        <section className="bg-white">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-[13px] tracking-[0.2em] uppercase font-medium text-[#52005C] mb-2">
                  Shop by Department
                </p>
                <h2 className="font-display text-3xl sm:text-[42px] font-medium text-[#222222] leading-tight">
                  All Eleven Categories
                </h2>
              </div>
              <p className="text-base text-[#4A4A4A] max-w-md leading-relaxed">
                Browse home and kitchen finds, fashion, gadgets, office essentials, and more across
                the store.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-10">
              {categories.map((cat) => {
                const count = products.filter((p) => p.categorySlug === cat.slug).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                    className="group flex flex-col text-left cursor-pointer min-w-0"
                  >
                    <div className="aspect-[4/3] w-full bg-[#F8F5F7] overflow-hidden">
                      <ProductImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="pt-3.5 flex items-baseline justify-between gap-2 border-b border-[#EBCAD8] pb-3 min-w-0">
                      <h3 className="font-display text-lg sm:text-[22px] font-medium text-[#222222] group-hover:text-[#E8005F] transition-colors leading-snug min-w-0 break-words">
                        {cat.name}
                      </h3>
                      <span className="text-sm font-medium text-[#52005C] tabular-nums shrink-0">
                        {count}
                      </span>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => navigate({ page: 'shop', section: 'preorder' })}
                className="group flex flex-col justify-between bg-[#52005C] hover:bg-[#E8005F] text-white p-4 sm:p-8 text-left transition-colors cursor-pointer min-w-0"
              >
                <div className="min-w-0">
                  <p className="text-[13px] tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#FFB3D1] mb-2 sm:mb-3">
                    Full Store
                  </p>
                  <h3 className="font-display text-xl sm:text-3xl font-normal text-white leading-snug break-words">
                    View all {products.length} store items
                  </h3>
                </div>
                <div className="mt-6 sm:mt-8 inline-flex items-center gap-2 text-[13px] tracking-[0.14em] uppercase font-semibold text-white">
                  <span>Browse All</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FFB3D1] shrink-0" />
                </div>
              </button>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Shopper Notes */}
      <RevealSection>
        <section className="border-t border-b border-[#F0D9E3] bg-white">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24 text-center">
            <p className="text-[13px] tracking-[0.22em] uppercase font-medium text-[#52005C] mb-6">
              Shopper Notes
            </p>
            <blockquote className="font-display italic text-2xl sm:text-4xl font-normal text-[#222222] leading-[1.3]">
              &ldquo;Honest naira prices, clear steps, and real WhatsApp updates from order day to
              Lekki delivery. Pre-ordering finally feels calm.&rdquo;
            </blockquote>
            <p className="mt-6 text-[13px] tracking-[0.16em] uppercase text-[#666666]">
              Chidinma E., Lekki Phase 1, Lagos
            </p>

            <div className="mt-12 pt-10 border-t border-[#EFE5EA] grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              <div>
                <p className="text-base text-[#4A4A4A] leading-relaxed">
                  &ldquo;My 72 Hours Water Flask and rechargeable fan arrived in good shape and were
                  neatly packed in Lagos.&rdquo;
                </p>
                <p className="mt-3 text-[13px] tracking-[0.13em] uppercase text-[#666666]">
                  Tunde Adeyemi, Ikeja
                </p>
              </div>
              <div>
                <p className="text-base text-[#4A4A4A] leading-relaxed">
                  &ldquo;Paying for the goods first and sorting shipping when the batch landed made
                  everything clear. Delivery to Wuse 2 was smooth.&rdquo;
                </p>
                <p className="mt-3 text-[13px] tracking-[0.13em] uppercase text-[#666666]">
                  Zainab Bello, Abuja
                </p>
              </div>
              <div>
                <p className="text-base text-[#4A4A4A] leading-relaxed">
                  &ldquo;The ergonomic chair feels sturdy and comfortable for long workdays. Easily
                  the clearest pre-order store I have used.&rdquo;
                </p>
                <p className="mt-3 text-[13px] tracking-[0.13em] uppercase text-[#666666]">
                  Ngozi Nwosu, Port Harcourt
                </p>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Calm Trust Commitments Band */}
      <RevealSection>
        <section className="bg-[#FFF1F6]">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              {trustPoints.map((point) => (
                <div key={point.title} className="border-t border-[#E6C5D4] pt-5">
                  <p className="text-[13px] tracking-[0.18em] uppercase font-semibold text-[#52005C] mb-2">
                    {point.kicker}
                  </p>
                  <h3 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    {point.title}
                  </h3>
                  <p className="text-base text-[#4A4A4A] leading-relaxed">{point.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-[#EBCAD8] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <p className="font-display text-2xl text-[#222222] min-w-0 break-words">
                Questions about sizing, shipping, or available stock?
              </p>
              <a
                href={getWhatsAppUrl('Hello Tabsah, I have a question about ordering from your store.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 max-w-full bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors text-center sm:whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-white stroke-[1.75] shrink-0" />
                <span>Message on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </RevealSection>
    </div>
  );
};
