import { useState } from 'react';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatCurrency } from '../utils/priceCalculator';

export default function ProductCard({ product, onQuickView }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0]?.name || 'Burgundy'
  );
  const [imgSrc, setImgSrc] = useState(product.images[0]);

  const wishlisted = isInWishlist(product.id);

  return (
    <article className="group flex flex-col bg-white border border-neutral-100 hover:border-[#F8DCE5] rounded-lg overflow-hidden transition-all duration-300 hover:shadow-editorial">
      {/* Image Stage */}
      <div className="relative aspect-[3/4] bg-[#FFF0F4] overflow-hidden">
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          onError={() => setImgSrc('/images/cat-women.jpg')}
          onClick={() => onQuickView?.(product)}
          className="w-full h-full object-cover cursor-pointer transition-transform duration-700 group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.discount > 0 && (
            <span className="px-2.5 py-1 rounded bg-[#800020] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              -{product.discount}%
            </span>
          )}
          {product.newArrival && (
            <span className="px-2.5 py-1 rounded bg-[#F8DCE5] text-[#4A001F] text-[10px] font-bold uppercase tracking-wider">
              New
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-sm ${
            wishlisted
              ? 'bg-[#800020] text-white'
              : 'bg-white/90 hover:bg-white text-[#4A001F]'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Actions Overlay */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 translate-y-2 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={() =>
              addToCart(product, {
                size: product.sizes?.[0] || 'M',
                color: selectedColor,
              })
            }
            disabled={product.stock === 0}
            className="flex-1 py-2.5 px-3 bg-[#800020] hover:bg-[#4A001F] disabled:bg-neutral-400 text-white text-[11px] font-semibold uppercase tracking-[0.14em] rounded inline-flex items-center justify-center gap-1.5 shadow-md transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Bag
          </button>
          <button
            type="button"
            onClick={() => onQuickView?.(product)}
            aria-label={`Quick view ${product.name}`}
            className="p-2.5 bg-white hover:bg-[#FFF0F4] text-[#4A001F] rounded shadow-md transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1 justify-between space-y-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#800020]">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#171717]">
              <Star className="w-3.5 h-3.5 fill-[#800020] text-[#800020]" />
              {product.rating.toFixed(1)}
              <span className="text-neutral-400 text-[11px]">({product.reviewsCount})</span>
            </span>
          </div>

          <h3
            onClick={() => onQuickView?.(product)}
            className="font-editorial text-base font-medium text-[#171717] hover:text-[#800020] cursor-pointer line-clamp-1 transition-colors"
          >
            {product.name}
          </h3>
        </div>

        {/* Color Swatches + Pricing */}
        <div className="pt-1 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-base font-bold text-[#4A001F]">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-neutral-400 line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div className="flex items-center gap-1.5" aria-label="Available colors">
              {product.colors.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                      active
                        ? 'ring-2 ring-[#800020] ring-offset-1 scale-110 border-white'
                        : 'border-neutral-300 hover:scale-110'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
