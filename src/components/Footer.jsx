import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Youtube, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import StyleeLogo from './StyleeLogo';
import { useToast } from '../context/ToastContext';

export default function Footer() {
  const { showToast } = useToast();
  const [infoModal, setInfoModal] = useState(null);

  const policyContent = {
    shipping: {
      title: 'Shipping & Returns',
      body: 'Orders over $150 qualify for complimentary express courier delivery within 3–5 business days. Standard shipping under $150 is $12 flat rate. Unworn garments with original tags may be returned or exchanged within 30 days of delivery.',
    },
    privacy: {
      title: 'Privacy Policy',
      body: 'Stylee respects your privacy. Shopping cart, wishlist, and demo order history in this storefront are stored locally in your browser via LocalStorage and are never transmitted to external third-party payment processors.',
    },
    terms: {
      title: 'Terms & Conditions',
      body: 'All garments, imagery, and seasonal promotional campaigns displayed on Stylee are curated showcase offerings. Promotional coupon codes apply to eligible merchandise prior to shipping fees.',
    },
    support: {
      title: 'Customer Concierge',
      body: 'Our styling and order care team is available Monday through Saturday, 9:00 AM – 8:00 PM EST via concierge@stylee.atelier or +1 (800) 555-0194.',
    },
  };

  return (
    <footer className="bg-[#171717] text-white pt-16 pb-8 border-t border-[#4A001F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="space-y-4">
            <StyleeLogo variant="light" size="md" />
            <p className="text-sm text-neutral-300 leading-relaxed max-w-xs">
              Modern luxury fashion house crafting timeless silhouettes in burgundy silk, sculpted
              tailoring, and contemporary couture for every statement.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Facebook, label: 'Facebook' },
                { Icon: Twitter, label: 'Twitter' },
                { Icon: Youtube, label: 'YouTube' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#social"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast(`Opening Stylee ${label} lookbook`, 'info');
                  }}
                  aria-label={`Stylee on ${label}`}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#800020] flex items-center justify-center transition-colors text-[#F8DCE5] hover:text-white"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-editorial text-base font-semibold text-[#F8DCE5] tracking-wide mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <Link to="/" className="hover:text-[#F8DCE5] transition-colors">
                  Home Atelier
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#F8DCE5] transition-colors">
                  Shop All Pieces
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#F8DCE5] transition-colors">
                  Seasonal Collections
                </Link>
              </li>
              <li>
                <Link
                  to="/collections?section=offers"
                  className="hover:text-[#F8DCE5] transition-colors"
                >
                  Exclusive Offers
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#F8DCE5] transition-colors">
                  Shopping Bag &amp; Orders
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#F8DCE5] transition-colors text-[#F8DCE5]">
                  Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support & Policies */}
          <div>
            <h3 className="font-editorial text-base font-semibold text-[#F8DCE5] tracking-wide mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal(policyContent.support)}
                  className="hover:text-[#F8DCE5] transition-colors"
                >
                  Customer Support
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal(policyContent.shipping)}
                  className="hover:text-[#F8DCE5] transition-colors"
                >
                  Shipping &amp; Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal(policyContent.privacy)}
                  className="hover:text-[#F8DCE5] transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal(policyContent.terms)}
                  className="hover:text-[#F8DCE5] transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-editorial text-base font-semibold text-[#F8DCE5] tracking-wide mb-4">
              Flagship &amp; Contact
            </h3>
            <ul className="space-y-3 text-sm text-neutral-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F8DCE5] shrink-0 mt-0.5" />
                <span>482 Mercer Atelier Row, SoHo, New York, NY 10013</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F8DCE5] shrink-0" />
                <span>+1 (800) 555-0194</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F8DCE5] shrink-0" />
                <span>concierge@stylee.atelier</span>
              </li>
            </ul>
            <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#4A001F] text-[#F8DCE5] text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>100% Authentic Craftsmanship</span>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>&copy; {new Date().getFullYear()} STYLEE Fashion House. All rights reserved.</p>
          <p className="text-[#F8DCE5]/80">
            Crafted in Burgundy &amp; Blush — Demo E-Commerce Showcase
          </p>
        </div>
      </div>

      {/* Policy / Info Modal */}
      {infoModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="bg-white text-[#171717] max-w-md w-full rounded-xl p-6 shadow-editorial border border-[#F8DCE5]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#800020] font-semibold">
              STYLEE ATELIER
            </p>
            <h3 className="font-editorial text-2xl font-semibold text-[#4A001F] mt-1 mb-3">
              {infoModal.title}
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed mb-6">{infoModal.body}</p>
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full py-2.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
