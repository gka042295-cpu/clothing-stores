import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX, ArrowRight } from 'lucide-react';

export default function VideoSection({
  eyebrow = 'Autumn / Winter Film',
  headline = 'Crafted for Quiet Luxury',
  description = 'Step inside our burgundy atelier. Watch fluid silks, structured wool tailoring, and evening silhouettes come alive in motion.',
  videoSrc = '/videos/campaign-luxury.mp4',
  fallbackSrc = 'https://assets.mixkit.co/videos/44556/44556-720.mp4',
  posterSrc = '/videos/poster-1.jpg',
  ctaLabel = 'Shop Collection',
  ctaLink = '/collections',
  aspect = '16:9',
  autoPlayLoop = true,
  reverseLayout = false,
}) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(autoPlayLoop);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const aspectClass =
    aspect === '9:16'
      ? 'aspect-[9/16] max-w-sm mx-auto'
      : aspect === '1:1'
      ? 'aspect-square'
      : 'aspect-video';

  return (
    <section className="py-14 sm:py-20 bg-[#FFF0F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
            reverseLayout ? 'lg:flex-row-reverse' : ''
          }`}
        >
          {/* Editorial Copy */}
          <div
            className={`lg:col-span-5 space-y-5 ${
              reverseLayout ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#F8DCE5] text-[#4A001F] text-[11px] font-semibold uppercase tracking-[0.2em]">
              {eyebrow}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#171717] leading-[1.15]">
              {headline}
            </h2>
            <p className="text-neutral-600 text-sm sm:text-base leading-relaxed">
              {description}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to={ctaLink}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.18em] rounded transition-colors shadow-soft"
              >
                {ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#800020]/30 hover:border-[#800020] bg-white text-[#4A001F] text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? 'Pause Film' : 'Play Film'}
              </button>
            </div>
          </div>

          {/* Video Showcase */}
          <div
            className={`lg:col-span-7 ${
              reverseLayout ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <div
              className={`relative rounded-xl overflow-hidden bg-[#4A001F] shadow-editorial group ${aspectClass}`}
            >
              {!videoError ? (
                <video
                  ref={videoRef}
                  autoPlay={autoPlayLoop}
                  muted={isMuted}
                  loop
                  playsInline
                  poster={posterSrc}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onError={() => setVideoError(true)}
                  className="w-full h-full object-cover"
                >
                  <source src={videoSrc} type="video/mp4" />
                  <source src={fallbackSrc} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={posterSrc}
                  alt={headline}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Subtle Burgundy Tint Overlay */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#4A001F]/60 via-transparent to-transparent" />

              {/* Accessible Video Controls */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="text-white/90 text-xs uppercase tracking-[0.18em] font-medium bg-black/35 backdrop-blur-sm px-3 py-1.5 rounded-full">
                  STYLEE CAMPAIGN FILM
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause campaign video' : 'Play campaign video'}
                    className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#4A001F] flex items-center justify-center shadow transition-transform hover:scale-105"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute campaign video' : 'Mute campaign video'}
                    className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#4A001F] flex items-center justify-center shadow transition-transform hover:scale-105"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
