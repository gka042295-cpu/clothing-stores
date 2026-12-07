export default function StyleeLogo({ variant = 'dark', size = 'md' }) {
  const isLight = variant === 'light';

  const heightClass =
    size === 'sm'
      ? 'h-9 sm:h-10'
      : size === 'lg'
      ? 'h-14 sm:h-16'
      : 'h-11 sm:h-14';

  if (isLight) {
    return (
      <span className="inline-flex items-center select-none rounded-xl bg-white px-3 py-1.5 shadow-soft border border-[#F8DCE5]/60">
        <img
          src="/images/stylee-logo.jpg"
          alt="Stylee Clothing Store"
          className={`${heightClass} w-auto object-contain`}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center select-none">
      <img
        src="/images/stylee-logo.jpg"
        alt="Stylee Clothing Store"
        className={`${heightClass} w-auto object-contain mix-blend-multiply`}
      />
    </span>
  );
}
