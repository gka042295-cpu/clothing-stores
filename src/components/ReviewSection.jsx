import { useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote, CheckCircle2 } from 'lucide-react';
import { customerReviews } from '../data/reviews';

export default function ReviewSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () =>
    setActiveIndex((i) => (i - 1 + customerReviews.length) % customerReviews.length);
  const next = () => setActiveIndex((i) => (i + 1) % customerReviews.length);

  // Show 3 cards on desktop starting at activeIndex
  const visibleReviews = [0, 1, 2].map(
    (offset) => customerReviews[(activeIndex + offset) % customerReviews.length]
  );

  return (
    <section className="py-16 sm:py-20 bg-[#FFF0F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
              Client Stories
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
              Worn &amp; Loved Worldwide
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous reviews"
              className="w-10 h-10 rounded-full border border-[#800020]/30 bg-white hover:bg-[#800020] text-[#4A001F] hover:text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next reviews"
              className="w-10 h-10 rounded-full border border-[#800020]/30 bg-white hover:bg-[#800020] text-[#4A001F] hover:text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleReviews.map((review) => (
            <article
              key={review.id}
              className="bg-white rounded-xl p-6 sm:p-7 border border-[#F8DCE5] shadow-soft flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-[#800020] text-[#800020]"
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#F8DCE5]" />
                </div>

                <p className="text-sm text-neutral-700 leading-relaxed">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex items-center gap-3.5">
                <img
                  src={review.avatar}
                  alt={review.name}
                  className="w-11 h-11 rounded-full object-cover border border-[#F8DCE5]"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-semibold text-[#171717] truncate">
                      {review.name}
                    </h3>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#800020] shrink-0" />
                  </div>
                  <p className="text-xs text-neutral-500 truncate">
                    Purchased: <span className="text-[#4A001F] font-medium">{review.product}</span>
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-8">
          {customerReviews.map((r, idx) => (
            <button
              key={r.id}
              type="button"
              aria-label={`Show review slide ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                activeIndex === idx ? 'w-7 bg-[#800020]' : 'w-2 bg-[#800020]/25'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
