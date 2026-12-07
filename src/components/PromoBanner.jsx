import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';

function useCountdown(hoursFromNow = 38) {
  const [secondsLeft, setSecondsLeft] = useState(hoursFromNow * 3600 + 1420);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : hoursFromNow * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, [hoursFromNow]);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  return { days, hours, minutes, seconds };
}

export default function PromoBanner({
  badge = 'Seasonal Couture Sale',
  title = 'Up to 35% Off Signature Pieces',
  subtitle = 'Elevate your wardrobe with limited-edition burgundy silks, tailored outerwear, and handcrafted festive ensembles. Use code STYLEE30 at checkout.',
  ctaText = 'Shop Sale Edit',
  ctaLink = '/shop?filter=sale',
  image = '/images/campaign-luxury.jpg',
  countdownHours = 42,
}) {
  const { days, hours, minutes, seconds } = useCountdown(countdownHours);
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden bg-[#4A001F] text-white grid grid-cols-1 lg:grid-cols-12 shadow-editorial">
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1 rounded-full bg-[#F8DCE5]/15 border border-[#F8DCE5]/30 text-[#F8DCE5] text-[11px] font-semibold uppercase tracking-[0.2em]">
              <Clock className="w-3.5 h-3.5" />
              {badge}
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
              {title}
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
              {subtitle}
            </p>

            {/* Countdown Timer */}
            <div className="flex items-center gap-3 sm:gap-4 pt-1">
              {[
                { label: 'Days', value: pad(days) },
                { label: 'Hours', value: pad(hours) },
                { label: 'Mins', value: pad(minutes) },
                { label: 'Secs', value: pad(seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-lg px-3.5 py-2.5 text-center min-w-[64px]"
                >
                  <div className="font-editorial text-2xl font-semibold tabular-nums text-[#F8DCE5]">
                    {unit.value}
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-white/70 mt-0.5">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to={ctaLink}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-white hover:bg-[#F8DCE5] text-[#4A001F] text-xs font-semibold uppercase tracking-[0.18em] rounded transition-colors"
              >
                {ctaText}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-[420px]">
            <img
              src={image}
              alt={title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#4A001F] via-[#4A001F]/30 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
