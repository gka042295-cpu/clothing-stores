import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Sparkles,
  Tag,
  CheckCircle2,
} from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { subscribeNewsletterInDb } from '../services/supabaseApi';
import {
  featuredCategories,
  instagramGrid,
  offerCampaigns,
  videoCampaigns,
} from '../data/promotions';
import ProductCard from '../components/ProductCard';
import VideoSection from '../components/VideoSection';
import PromoBanner from '../components/PromoBanner';
import ReviewSection from '../components/ReviewSection';
import { useToast } from '../context/ToastContext';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';

export default function Home({ onQuickView }) {
  const { products } = useProducts();
  const carouselRef = useRef(null);
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(() =>
    Boolean(loadFromStorage(STORAGE_KEYS.NEWSLETTER, null))
  );

  const trendingProducts = products.filter((p) => p.featured).slice(0, 8);
  const newArrivals = products.filter((p) => p.newArrival);
  const heroVideo = videoCampaigns[0];

  const scrollCarousel = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const distance = direction === 'left' ? -340 : 340;
    el.scrollBy({ left: distance, behavior: 'smooth' });
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    saveToStorage(STORAGE_KEYS.NEWSLETTER, { email: trimmed, date: new Date().toISOString() });
    setSubscribed(true);
    setEmail('');
    try {
      await subscribeNewsletterInDb(trimmed, 'homepage');
      showToast('Subscribed to database! Use code STYLEE30 for 30% off.', 'success');
    } catch {
      showToast('Welcome to Stylee! Use code STYLEE30 for 30% off.', 'success');
    }
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[78vh] sm:min-h-[86vh] flex items-center overflow-hidden bg-[#4A001F]">
        <img
          src="/images/hero-editorial.jpg"
          alt="Stylee editorial fashion models in burgundy and blush outfits"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Burgundy & Blush editorial gradient grading */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#4A001F]/90 via-[#4A001F]/55 to-[#F8DCE5]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/40 via-transparent to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-2xl space-y-6 text-white">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F8DCE5]/20 border border-[#F8DCE5]/40 backdrop-blur-sm text-[#F8DCE5] text-xs font-semibold uppercase tracking-[0.22em]">
              <Sparkles className="w-3.5 h-3.5" />
              Atelier Winter / Festive 2026
            </span>

            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.06]">
              YOUR STYLE.
              <br />
              <span className="text-[#F8DCE5] italic font-normal">YOUR STATEMENT.</span>
            </h1>

            <p className="text-base sm:text-lg text-white/90 max-w-lg leading-relaxed font-light">
              Discover fashion that feels uniquely you. Crafted in deep wine silks, soft blush
              cashmere, and architectural tailoring.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="px-8 py-4 bg-[#800020] hover:bg-white hover:text-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.18em] rounded transition-all shadow-editorial inline-flex items-center gap-2.5"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/collections"
                className="px-8 py-4 bg-white/15 hover:bg-[#F8DCE5] text-white hover:text-[#4A001F] border border-white/40 backdrop-blur-sm text-xs font-semibold uppercase tracking-[0.18em] rounded transition-all"
              >
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Editorial Marquee */}
      <div className="bg-[#FFF0F4] border-y border-[#F8DCE5] py-3 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10 text-xs font-semibold uppercase tracking-[0.22em] text-[#4A001F]">
          {[
            'Flat 30% Off First Order — Code STYLEE30',
            'Complimentary Shipping Over $150',
            'Burgundy Atelier Collection',
            '30-Day Hassle-Free Returns',
            'Flat 30% Off First Order — Code STYLEE30',
            'Complimentary Shipping Over $150',
            'Burgundy Atelier Collection',
            '30-Day Hassle-Free Returns',
          ].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-10 shrink-0">
              <span>{text}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#800020]" />
            </span>
          ))}
        </div>
      </div>

      {/* 2. FEATURED CATEGORIES */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
                Curated Departments
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
                Shop by Category
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#800020] hover:text-[#4A001F]"
            >
              Browse All Categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {featuredCategories.map((cat) => (
              <Link
                key={cat.id}
                to={cat.link}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-[#FFF0F4] shadow-soft"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#4A001F]/90 via-[#4A001F]/20 to-transparent" />
                <div className="absolute inset-x-3 bottom-3 text-white">
                  <p className="font-editorial text-lg font-semibold leading-tight">
                    {cat.name}
                  </p>
                  <p className="text-[11px] text-[#F8DCE5] mt-0.5 line-clamp-1">
                    {cat.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TRENDING PRODUCTS */}
      <section className="py-14 sm:py-20 bg-gradient-to-b from-white via-[#FFF0F4]/40 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
                Most Coveted
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
                Trending Now
              </h2>
            </div>
            <Link
              to="/shop?filter=bestseller"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#800020] hover:text-[#4A001F]"
            >
              View All Best Sellers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. PROMOTIONAL VIDEO SECTION */}
      <VideoSection
        eyebrow={heroVideo.eyebrow}
        headline={heroVideo.headline}
        description={heroVideo.description}
        videoSrc={heroVideo.videoSrc}
        fallbackSrc={heroVideo.fallbackSrc}
        posterSrc={heroVideo.posterSrc}
        ctaLabel={heroVideo.ctaLabel}
        ctaLink={heroVideo.ctaLink}
        aspect="16:9"
      />

      {/* 5. NEW ARRIVALS HORIZONTAL CAROUSEL */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
                Just Landed
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
                New Arrivals
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollCarousel('left')}
                  aria-label="Scroll new arrivals left"
                  className="w-9 h-9 rounded-full border border-[#F8DCE5] hover:border-[#800020] hover:bg-[#FFF0F4] text-[#4A001F] flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel('right')}
                  aria-label="Scroll new arrivals right"
                  className="w-9 h-9 rounded-full border border-[#F8DCE5] hover:border-[#800020] hover:bg-[#FFF0F4] text-[#4A001F] flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <Link
                to="/shop?filter=new"
                className="px-5 py-2.5 bg-[#FFF0F4] hover:bg-[#800020] text-[#4A001F] hover:text-white text-xs font-semibold uppercase tracking-[0.15em] rounded transition-colors"
              >
                View All
              </Link>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-5 overflow-x-auto scrollbar-hide pb-4 snap-x snap-mandatory"
          >
            {newArrivals.map((product) => (
              <div
                key={product.id}
                className="w-[230px] sm:w-[270px] shrink-0 snap-start"
              >
                <ProductCard product={product} onQuickView={onQuickView} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SPECIAL OFFERS & COUNTDOWN */}
      <PromoBanner />

      <section className="pb-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offerCampaigns.slice(0, 3).map((offer) => (
              <div
                key={offer.id}
                className="rounded-xl border border-[#F8DCE5] bg-[#FFF0F4]/60 p-6 flex flex-col justify-between space-y-5 hover:shadow-editorial transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded bg-[#800020] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
                      {offer.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(offer.code);
                        showToast(`Copied promo code ${offer.code}`, 'success');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A001F] hover:text-[#800020]"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      {offer.code}
                    </button>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#171717]">
                    {offer.title}
                  </h3>
                  <p className="text-sm text-neutral-600">{offer.description}</p>
                </div>

                <Link
                  to={offer.link}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#800020] hover:text-[#4A001F]"
                >
                  {offer.cta} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CUSTOMER REVIEWS */}
      <ReviewSection />

      {/* 8. INSTAGRAM / FASHION INSPIRATION GRID */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
              <Instagram className="w-4 h-4" />
              @stylee.atelier
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
              Styled by Our Community
            </h2>
            <p className="text-sm text-neutral-600 mt-2">
              Tap any editorial look below to inspect the featured garment and shop the styling.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {instagramGrid.map((tile) => {
              const linkedProduct = products.find((p) => p.id === tile.productId);
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => linkedProduct && onQuickView?.(linkedProduct)}
                  className="group relative aspect-square rounded-lg overflow-hidden bg-[#FFF0F4] text-left"
                >
                  <img
                    src={tile.image}
                    alt={tile.caption}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-[#4A001F]/70 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end text-white">
                    <span className="text-[10px] uppercase tracking-wider text-[#F8DCE5]">
                      {tile.handle}
                    </span>
                    <span className="text-xs font-medium leading-snug mt-0.5 line-clamp-2">
                      {tile.caption}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. NEWSLETTER */}
      <section className="py-16 bg-[#F8DCE5]/45 border-t border-[#F8DCE5]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
            Join Stylee Privé
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#4A001F]">
            Unlock 30% Off Your First Order
          </h2>
          <p className="text-sm sm:text-base text-neutral-700 max-w-xl mx-auto">
            Receive early invitations to capsule drops, private archive sales, and seasonal
            styling notes.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-white border border-[#800020]/30 text-[#4A001F] text-sm font-medium shadow-soft">
              <CheckCircle2 className="w-5 h-5 text-[#800020]" />
              <span>
                You&apos;re on the list! Apply code <strong className="text-[#800020]">STYLEE30</strong>{' '}
                at checkout.
              </span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto pt-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 px-4 py-3.5 rounded-lg bg-white border border-[#F8DCE5] focus:border-[#800020] outline-none text-sm"
              />
              <button
                type="submit"
                className="px-7 py-3.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-lg transition-colors shrink-0"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
