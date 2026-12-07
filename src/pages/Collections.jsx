import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Play, Pause, Sparkles, Tag, Clock } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { collectionsData, offerCampaigns, videoCampaigns } from '../data/promotions';
import ProductCard from '../components/ProductCard';
import PromoBanner from '../components/PromoBanner';
import { useToast } from '../context/ToastContext';

export default function Collections({ onQuickView }) {
  const { products } = useProducts();
  const [searchParams] = useSearchParams();
  const [selectedCollection, setSelectedCollection] = useState('Party Wear');
  const [reelPlaying, setReelPlaying] = useState(true);
  const [saleVideoPlaying, setSaleVideoPlaying] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    if (searchParams.get('section') === 'offers') {
      const el = document.getElementById('offers-showcase');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [searchParams]);

  const activeCollectionMeta =
    collectionsData.find((c) => c.id === selectedCollection) || collectionsData[0];

  const collectionProducts = products.filter(
    (p) => p.collection === selectedCollection
  );

  const reelVideo = videoCampaigns[1]; // 9:16
  const squareVideo = videoCampaigns[2]; // 1:1

  return (
    <div className="bg-white">
      {/* Editorial Campaign Hero */}
      <section className="relative bg-[#4A001F] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5 relative z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8DCE5]/20 text-[#F8DCE5] text-xs font-semibold uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5" />
              Curated Lookbooks &amp; Offers
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08]">
              Seasonal Capsules &amp;{' '}
              <span className="text-[#F8DCE5] italic font-normal">Exclusive Campaigns</span>
            </h1>
            <p className="text-sm sm:text-base text-white/85 max-w-lg leading-relaxed">
              Explore six signature fashion capsules—from Summer linen and Winter wool tailoring
              to Midnight Velvet party couture and Heritage Zari silk.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#collections-grid"
                className="px-7 py-3.5 bg-white text-[#4A001F] hover:bg-[#F8DCE5] text-xs font-semibold uppercase tracking-[0.18em] rounded transition-colors"
              >
                Browse Capsules
              </a>
              <a
                href="#offers-showcase"
                className="px-7 py-3.5 border border-white/40 hover:bg-white/10 text-white text-xs font-semibold uppercase tracking-[0.18em] rounded transition-colors"
              >
                View Active Offers
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] rounded-xl overflow-hidden shadow-editorial translate-y-4">
              <img
                src="/images/campaign-luxury.jpg"
                alt="Evening couture campaign"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[3/4] rounded-xl overflow-hidden shadow-editorial -translate-y-2">
              <img
                src="/images/campaign-ethnic.jpg"
                alt="Festive silk heritage campaign"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6 SEASONAL & SIGNATURE COLLECTIONS */}
      <section id="collections-grid" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
              Six Signature Stories
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
              Explore Collections
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collectionsData.map((col) => {
              const isSelected = selectedCollection === col.id;
              return (
                <div
                  key={col.id}
                  onClick={() => setSelectedCollection(col.id)}
                  className={`group cursor-pointer rounded-xl overflow-hidden border transition-all duration-300 ${
                    isSelected
                      ? 'border-[#800020] ring-2 ring-[#F8DCE5] shadow-editorial'
                      : 'border-neutral-200 hover:border-[#800020]/50'
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-[#FFF0F4] overflow-hidden">
                    <img
                      src={col.image}
                      alt={col.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/75 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 text-[#4A001F] text-[10px] font-bold uppercase tracking-[0.16em]">
                      {col.id} Collection
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <p className="text-[11px] text-[#F8DCE5] uppercase tracking-wider">
                        {col.tag}
                      </p>
                      <h3 className="font-editorial text-xl font-semibold">{col.title}</h3>
                    </div>
                  </div>
                  <div className="p-5 bg-white flex items-center justify-between gap-4">
                    <p className="text-xs text-neutral-600 line-clamp-2">{col.description}</p>
                    <Link
                      to={`/shop?collection=${encodeURIComponent(col.id)}`}
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0 px-3.5 py-2 bg-[#FFF0F4] hover:bg-[#800020] text-[#4A001F] hover:text-white text-[11px] font-semibold uppercase tracking-wider rounded transition-colors"
                    >
                      Shop
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Collection-Specific Product Grid */}
          <div className="mt-14 pt-12 border-t border-[#F8DCE5]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#800020]">
                  Active Capsule Showcase
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171717] mt-1">
                  {activeCollectionMeta.title} ({collectionProducts.length} Pieces)
                </h3>
              </div>
              <Link
                to={`/shop?collection=${encodeURIComponent(selectedCollection)}`}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#800020] hover:text-[#4A001F]"
              >
                Shop Full {selectedCollection} Edit <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {collectionProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={onQuickView}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO ADVERTISEMENT SECTIONS (9:16 REEL + 1:1 CAMPAIGN) */}
      <section className="py-16 sm:py-20 bg-[#FFF0F4] border-y border-[#F8DCE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* 9:16 Fashion Reel */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[300px] aspect-[9/16] rounded-2xl overflow-hidden bg-[#4A001F] shadow-editorial">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={reelVideo.posterSrc}
                  ref={(el) => {
                    if (!el) return;
                    if (reelPlaying) el.play().catch(() => {});
                    else el.pause();
                  }}
                  className="w-full h-full object-cover"
                >
                  <source src={reelVideo.videoSrc} type="video/mp4" />
                  <source src={reelVideo.fallbackSrc} type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-[#4A001F]/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 text-[#4A001F] text-[10px] font-bold uppercase tracking-widest">
                  9:16 Stylee Reel
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <div>
                    <p className="text-[11px] text-[#F8DCE5] uppercase tracking-wider">
                      {reelVideo.eyebrow}
                    </p>
                    <p className="font-editorial text-lg font-semibold">
                      {reelVideo.headline}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReelPlaying((p) => !p)}
                    aria-label={reelPlaying ? 'Pause fashion reel' : 'Play fashion reel'}
                    className="w-10 h-10 rounded-full bg-white text-[#4A001F] flex items-center justify-center shrink-0 shadow"
                  >
                    {reelPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* 1:1 Seasonal Sale Video Card + Editorial CTA */}
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#F8DCE5] text-[#4A001F] text-xs font-semibold uppercase tracking-[0.2em]">
                {squareVideo.eyebrow}
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171717]">
                {squareVideo.headline}
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed max-w-xl">
                {squareVideo.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center pt-2">
                <div className="relative aspect-square rounded-xl overflow-hidden bg-[#4A001F] shadow-editorial">
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    poster={squareVideo.posterSrc}
                    ref={(el) => {
                      if (!el) return;
                      if (saleVideoPlaying) el.play().catch(() => {});
                      else el.pause();
                    }}
                    className="w-full h-full object-cover"
                  >
                    <source src={squareVideo.videoSrc} type="video/mp4" />
                    <source src={squareVideo.fallbackSrc} type="video/mp4" />
                  </video>
                  <button
                    type="button"
                    onClick={() => setSaleVideoPlaying((p) => !p)}
                    aria-label={
                      saleVideoPlaying ? 'Pause seasonal video' : 'Play seasonal video'
                    }
                    className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#4A001F] flex items-center justify-center shadow"
                  >
                    {saleVideoPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>
                </div>

                <div className="space-y-4 bg-white p-6 rounded-xl border border-[#F8DCE5]">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#800020]">
                    <Clock className="w-4 h-4" />
                    Limited Runway Event
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#4A001F]">
                    Save Up to 30% Sitewide
                  </h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Apply code <strong>STYLEE30</strong> on orders over $80 or{' '}
                    <strong>STYLEE20</strong> on any item in your bag.
                  </p>
                  <Link
                    to="/shop?filter=sale"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
                  >
                    Shop Sale Pieces <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROMOTIONAL CAMPAIGNS & POSTERS */}
      <section id="offers-showcase" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
              Editorial Promotions
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
              Active Fashion Campaigns
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offerCampaigns.map((campaign, idx) => (
              <div
                key={campaign.id}
                className={`rounded-2xl overflow-hidden border border-[#F8DCE5] flex flex-col justify-between shadow-soft ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-[#FFF0F4]/60'
                }`}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#4A001F]">
                  <img
                    src={campaign.image}
                    alt={campaign.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#4A001F]/70 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded bg-[#800020] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
                    {campaign.badge}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-editorial text-2xl font-semibold text-[#171717]">
                      {campaign.title}
                    </h3>
                    <p className="text-sm text-neutral-600">{campaign.description}</p>
                  </div>

                  <div className="pt-3 border-t border-[#F8DCE5] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(campaign.code);
                        showToast(`Copied code ${campaign.code}`, 'success');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#FFF0F4] text-[#4A001F] hover:bg-[#F8DCE5] text-xs font-semibold"
                    >
                      <Tag className="w-3.5 h-3.5 text-[#800020]" />
                      {campaign.code}
                    </button>
                    <Link
                      to={campaign.link}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#800020] hover:text-[#4A001F]"
                    >
                      {campaign.cta} <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PromoBanner
        badge="Weekend Flash Countdown"
        title="Limited Edition Velvet & Zari Drop"
        subtitle="Enjoy complimentary express courier delivery on every order above $150 plus exclusive savings with STYLEE30."
        ctaText="Shop All Offers"
        ctaLink="/shop?filter=sale"
        image="/images/campaign-ethnic.jpg"
        countdownHours={29}
      />
    </div>
  );
}
