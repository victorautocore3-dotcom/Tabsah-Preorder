import React, { useState } from 'react';
import { Check, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNaira } from '../data/storeData';
import { BackButton } from '../components/BackButton';

interface InfoPagesProps {
  slug: 'preorder-terms' | 'refund-policy' | 'privacy-policy' | 'delivery-info' | 'contact';
}

export const InfoPages: React.FC<InfoPagesProps> = ({ slug }) => {
  const { settings, navigate, getWhatsAppUrl } = useStore();
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [sent, setSent] = useState(false);

  const infoLinks: { slug: InfoPagesProps['slug']; label: string }[] = [
    { slug: 'preorder-terms', label: 'Pre-Order Terms' },
    { slug: 'delivery-info', label: 'Delivery Information' },
    { slug: 'refund-policy', label: 'Refund Policy' },
    { slug: 'privacy-policy', label: 'Privacy Policy' },
    { slug: 'contact', label: 'Contact Us' },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setContactName('');
    setContactPhone('');
    setContactMsg('');
  };

  return (
    <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="mb-5">
        <BackButton fallback={{ page: 'home' }} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Quiet Editorial Sidebar */}
        <aside className="lg:col-span-3 min-w-0 lg:border-r lg:border-[#EFE5EA] lg:pr-8">
          <p className="text-[13px] tracking-[0.18em] uppercase font-medium text-[#52005C] mb-4">
            Store Information
          </p>
          <nav className="flex lg:flex-col gap-4 lg:gap-1 overflow-x-auto pb-2 lg:pb-0">
            {infoLinks.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => navigate({ page: 'info', slug: item.slug })}
                className={`py-2.5 text-[13px] tracking-[0.13em] uppercase text-left whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b ${
                  slug === item.slug
                    ? 'border-[#E8005F] text-[#E8005F] font-semibold'
                    : 'border-transparent lg:border-[#F3E7EC] text-[#666666] hover:text-[#E8005F]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content Body */}
        <article className="lg:col-span-9 min-w-0 max-w-3xl space-y-8">
          {slug === 'preorder-terms' && (
            <>
              <div className="pb-6 border-b border-[#F0D9E3]">
                <p className="text-[13px] tracking-[0.18em] uppercase text-[#52005C] mb-2">
                  How Our Store Works
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#222222]">
                  Pre-Order Terms
                </h1>
              </div>

              <div className="space-y-7 text-base text-[#4A4A4A] leading-relaxed">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    1. Full payment for your goods
                  </h2>
                  <p>
                    You pay the full price of your goods upfront at checkout. This secures your
                    order straight away at the listed naira price. There is no part payment.
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    2. Pre-Order With Tabsah (goods from China)
                  </h2>
                  <p>
                    Items in Pre-Order With Tabsah are ordered from China and take about 3 months to
                    arrive in Nigeria. Shipping is not included in the price you pay at checkout.
                    Once your goods land in Nigeria and pass our check, we tell you the shipping
                    fee. You pay the shipping fee right inside your account before we deliver to
                    you.
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    3. Available Goods (already in Nigeria)
                  </h2>
                  <p>
                    Items in Available Goods are already in stock in Nigeria. At checkout, you pay
                    the full price of the goods plus your chosen delivery fee, or choose pickup at
                    our Ikorodu hub. Please order Pre-Order items and Available Goods separately so
                    each order is processed smoothly.
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    4. Holding period after arrival
                  </h2>
                  <p>
                    We keep arrived pre-order items safely at our Lagos hub ({settings.storeAddress}
                    ) for up to 14 days after we let you know they have landed. If you are
                    travelling and need extra time, message us on WhatsApp or email{' '}
                    <a
                      href={`mailto:${settings.storeEmail}`}
                      className="font-medium text-[#E8005F] hover:text-[#52005C] underline underline-offset-4"
                    >
                      {settings.storeEmail}
                    </a>{' '}
                    so we can note it on your order.
                  </p>
                </div>
              </div>
            </>
          )}

          {slug === 'refund-policy' && (
            <>
              <div className="pb-6 border-b border-[#F0D9E3]">
                <p className="text-[13px] tracking-[0.18em] uppercase text-[#52005C] mb-2">
                  Fair and Clear
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#222222]">
                  Refund Policy
                </h1>
              </div>

              <div className="space-y-7 text-base text-[#4A4A4A] leading-relaxed">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    1. Supplier stock shortage or long delay
                  </h2>
                  <p>
                    If a supplier runs out of your item before shipment, you receive a 100% refund
                    of your payment back to your Nigerian bank account within 48 hours.
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    2. Damaged or wrong items
                  </h2>
                  <p>
                    We inspect every item in Lagos before sending it out. If an item arrives damaged
                    in transit or is different from what you ordered, contact us on WhatsApp within
                    48 hours of delivery with a clear photo. We will arrange a free replacement or a
                    full refund.
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    3. Change of mind after ordering
                  </h2>
                  <p>
                    For pre-order items, we pay overseas suppliers on your behalf shortly after your
                    order is placed. If you change your mind within 24 hours of placing your order,
                    message us on WhatsApp and we will gladly cancel and refund your payment or move
                    it to another item.
                  </p>
                </div>
              </div>
            </>
          )}

          {slug === 'privacy-policy' && (
            <>
              <div className="pb-6 border-b border-[#F0D9E3]">
                <p className="text-[13px] tracking-[0.18em] uppercase text-[#52005C] mb-2">
                  Your Data, Protected
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#222222]">
                  Privacy Policy
                </h1>
              </div>

              <div className="space-y-7 text-base text-[#4A4A4A] leading-relaxed">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    1. Information we collect
                  </h2>
                  <p>
                    When you place an order or create an account, we collect your name, WhatsApp
                    phone number, email address, and delivery address. We collect only what we need
                    to keep you updated and deliver your parcel safely.
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    2. How we use your details
                  </h2>
                  <p>
                    Your WhatsApp number and email are used for order confirmations, arrival
                    updates, shipping fee notices, and delivery coordination. We never sell, rent,
                    or share your phone number or email with third-party marketers.
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222] mb-2">
                    3. Updating or removing your details
                  </h2>
                  <p>
                    You can update your name, WhatsApp number, email, and saved delivery address at
                    any time inside your Customer Dashboard under My Details, or email us at{' '}
                    <strong>{settings.storeEmail}</strong> for account removal.
                  </p>
                </div>
              </div>
            </>
          )}

          {slug === 'delivery-info' && (
            <>
              <div className="pb-6 border-b border-[#F0D9E3]">
                <p className="text-[13px] tracking-[0.18em] uppercase text-[#52005C] mb-2">
                  Nationwide Delivery
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#222222]">
                  Delivery Information
                </h1>
              </div>

              <div className="space-y-4 text-base text-[#4A4A4A] leading-relaxed">
                <p>
                  <strong className="font-semibold text-[#52005C]">Pre-Order With Tabsah:</strong>{' '}
                  Goods come from China and take about 3 months to arrive at our Lagos hub (
                  {settings.storeAddress}). Shipping is not charged at checkout. When your goods
                  land in Nigeria, we tell you the shipping fee and you pay it inside your account
                  before we send your parcel out.
                </p>
                <p>
                  <strong className="font-semibold text-[#52005C]">Available Goods:</strong> Items
                  in stock in Nigeria are ready right away. Choose your delivery zone at checkout
                  below, or pick up from our Ikorodu hub.
                </p>
              </div>

              <div className="divide-y divide-[#F0D9E3] border-t border-b border-[#F0D9E3]">
                {settings.deliveryFees.map((zone) => (
                  <div
                    key={zone.id}
                    className="py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <h2 className="font-display text-2xl font-medium text-[#222222]">
                        {zone.label}
                      </h2>
                      <p className="text-base text-[#555555]">{zone.description}</p>
                      <p className="text-sm text-[#52005C]">{zone.estimatedDays}</p>
                    </div>
                    <span className="font-display text-2xl font-medium text-[#E8005F] tabular-nums shrink-0">
                      {formatNaira(zone.feeNaira)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-[#FFF1F6] border border-[#F0D9E3] p-6 text-base text-[#3D3D3D] leading-relaxed">
                <strong className="text-[#52005C]">Hub Pickup in Ikorodu:</strong> Prefer to send
                your own rider or pick up in person at {settings.storeAddress}? Message us on
                WhatsApp once your order is ready, and we will confirm your pickup slot (Monday to
                Saturday, 9:00 AM to 6:00 PM WAT).
              </div>
            </>
          )}

          {slug === 'contact' && (
            <>
              <div className="pb-6 border-b border-[#F0D9E3]">
                <p className="text-[13px] tracking-[0.18em] uppercase text-[#52005C] mb-2">
                  Client Care
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#222222]">
                  Contact Pre Order With Tabsah
                </h1>
              </div>

              <div className="bg-[#FFF1F6] border border-[#F0D9E3] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#222222]">
                    Fastest way to reach us: WhatsApp
                  </h2>
                  <p className="mt-1.5 text-base text-[#4A4A4A]">
                    Chat directly with our Lagos team for pre-order timing, available stock, sizing,
                    or order updates.
                  </p>
                </div>
                <a
                  href={getWhatsAppUrl('Hello Pre Order With Tabsah, I have a question.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 max-w-full bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors text-center sm:whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 text-white stroke-[1.75] shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-2">
                <div className="space-y-5 text-base text-[#4A4A4A] min-w-0">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#E8005F] shrink-0 mt-1.5" />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#222222]">{settings.businessName}</p>
                      <p className="break-words">{settings.storeAddress}</p>
                      <p className="text-sm text-[#666666] mt-1">
                        Monday to Saturday, 9:00 AM to 6:00 PM WAT
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MessageCircle className="w-4 h-4 text-[#E8005F] shrink-0 mt-1.5" />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#222222]">WhatsApp Desk</p>
                      <p>{settings.storeWhatsAppNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#E8005F] shrink-0 mt-1.5" />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#222222]">Email</p>
                      <p>
                        <a
                          href={`mailto:${settings.storeEmail}`}
                          className="text-[#4A4A4A] hover:text-[#E8005F] underline underline-offset-4 transition-colors break-all sm:break-normal"
                        >
                          {settings.storeEmail}
                        </a>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Instagram className="w-4 h-4 text-[#E8005F] shrink-0 mt-1.5" />
                    <div>
                      <p className="font-semibold text-[#222222]">Instagram</p>
                      <p>
                        <a
                          href={settings.storeInstagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#E8005F] hover:text-[#52005C] font-medium underline underline-offset-4 transition-colors"
                        >
                          {settings.storeInstagramHandle}
                        </a>
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  {sent ? (
                    <div className="bg-[#FFF1F6] border border-[#F0D9E3] p-7 text-center space-y-2.5">
                      <Check className="w-6 h-6 text-[#E8005F] mx-auto" />
                      <h3 className="font-display text-2xl font-medium text-[#222222]">
                        Message received
                      </h3>
                      <p className="text-base text-[#4A4A4A]">
                        Thank you for reaching out. Our team will respond on WhatsApp shortly.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSent(false)}
                        className="pt-2 text-[13px] tracking-[0.13em] uppercase font-semibold text-[#E8005F] hover:text-[#52005C] underline underline-offset-4 cursor-pointer"
                      >
                        Send another message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4">
                      <div>
                        <label
                          htmlFor="c-name"
                          className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-1.5"
                        >
                          Your Name
                        </label>
                        <input
                          id="c-name"
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Full name"
                          className="w-full h-11 px-3.5 border border-[#F0D9E3] focus:border-[#E8005F] focus:outline-none text-base"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="c-phone"
                          className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-1.5"
                        >
                          WhatsApp Number
                        </label>
                        <input
                          id="c-phone"
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="+234 803 000 0000"
                          className="w-full h-11 px-3.5 border border-[#F0D9E3] focus:border-[#E8005F] focus:outline-none text-base"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="c-msg"
                          className="block text-[13px] tracking-[0.11em] uppercase font-medium text-[#4A4A4A] mb-1.5"
                        >
                          How can we help?
                        </label>
                        <textarea
                          id="c-msg"
                          rows={3}
                          required
                          value={contactMsg}
                          onChange={(e) => setContactMsg(e.target.value)}
                          placeholder="Tell us the product name or order number..."
                          className="w-full p-3.5 border border-[#F0D9E3] focus:border-[#E8005F] focus:outline-none text-base"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-3.5 px-5 bg-[#E8005F] hover:bg-[#C4004F] text-white text-[13px] tracking-[0.16em] uppercase font-semibold transition-colors cursor-pointer"
                      >
                        Send Message
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
};
