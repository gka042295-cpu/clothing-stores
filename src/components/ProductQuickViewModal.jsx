import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Star,
  Heart,
  ShoppingBag,
  Zap,
  Check,
  Minus,
  Plus,
  MessageSquarePlus,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/priceCalculator';
import { createReviewInDb, fetchReviewsFromDb } from '../services/supabaseApi';

export default function ProductQuickViewModal({
  product,
  allProducts = [],
  onClose,
  onSelectProduct,
}) {
  const { addToCart, trackRecentlyViewed } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [localReviews, setLocalReviews] = useState([]);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setSelectedSize(product.sizes?.[0] || 'M');
    setSelectedColor(product.colors?.[0]?.name || 'Burgundy');
    setQuantity(1);
    setLocalReviews(product.reviews || []);
    trackRecentlyViewed(product.id);

    let active = true;
    fetchReviewsFromDb(product.id)
      .then((rows) => {
        if (!active || !rows?.length) return;
        const mapped = rows.map((r) => ({
          author: r.author_name,
          rating: r.rating,
          date: new Date(r.created_at).toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
          }),
          comment: r.comment,
        }));
        setLocalReviews([...mapped, ...(product.reviews || [])]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [product, trackRecentlyViewed]);

  if (!product) return null;

  const wishlisted = isInWishlist(product.id);
  const relatedProducts = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToBag = () => {
    addToCart(product, {
      size: selectedSize,
      color: selectedColor,
      quantity,
      openDrawer: true,
    });
    onClose();
  };

  const handleBuyNow = () => {
    addToCart(product, {
      size: selectedSize,
      color: selectedColor,
      quantity,
      openDrawer: false,
    });
    onClose();
    navigate('/checkout');
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) {
      showToast('Please enter your name and review comment.', 'error');
      return;
    }
    const newEntry = {
      author: reviewName.trim(),
      rating: Number(reviewRating),
      date: 'Just now',
      comment: reviewComment.trim(),
    };
    setLocalReviews((prev) => [newEntry, ...prev]);
    setReviewName('');
    setReviewComment('');

    try {
      await createReviewInDb({
        productId: product.id,
        productName: product.name,
        authorName: newEntry.author,
        rating: newEntry.rating,
        comment: newEntry.comment,
      });
      showToast('Review saved to Stylee database!', 'success');
    } catch {
      showToast('Thank you for your review!', 'success');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-[#F8DCE5] overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#F8DCE5] flex items-center justify-between bg-[#FFF0F4]">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#800020]">
            {product.category} &bull; {product.collection} Edit
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="p-1.5 rounded-full hover:bg-white text-[#4A001F] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Multi-Image Gallery */}
            <div className="lg:col-span-6 space-y-3">
              <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#FFF0F4] relative">
                <img
                  src={product.images[activeImageIdx] || product.images[0]}
                  alt={`${product.name} view ${activeImageIdx + 1}`}
                  className="w-full h-full object-cover"
                />
                {product.discount > 0 && (
                  <span className="absolute top-4 left-4 px-3 py-1 rounded bg-[#800020] text-white text-xs font-bold uppercase tracking-wider">
                    Save {product.discount}%
                  </span>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="grid grid-cols-3 gap-3">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                        activeImageIdx === idx
                          ? 'border-[#800020] ring-2 ring-[#F8DCE5]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Controls & Info */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#171717]">
                    <Star className="w-4 h-4 fill-[#800020] text-[#800020]" />
                    <span>{product.rating.toFixed(1)}</span>
                    <span className="text-neutral-400">
                      ({product.reviewsCount + (localReviews.length - (product.reviews?.length || 0))} reviews)
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      product.stock > 5
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#FFF0F4] text-[#800020]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Sold Out'}
                  </span>
                </div>

                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171717]">
                  {product.name}
                </h2>

                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-[#4A001F]">
                    {formatCurrency(product.price)}
                  </span>
                  {product.originalPrice > product.price && (
                    <>
                      <span className="text-base text-neutral-400 line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                      <span className="text-xs font-semibold text-[#800020] bg-[#FFF0F4] px-2 py-0.5 rounded">
                        {product.discount}% OFF
                      </span>
                    </>
                  )}
                </div>

                <p className="text-sm text-neutral-600 leading-relaxed">{product.description}</p>

                {/* Color Selection */}
                {product.colors?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#171717] mb-2">
                      Color: <span className="text-[#800020]">{selectedColor}</span>
                    </p>
                    <div className="flex items-center gap-2.5">
                      {product.colors.map((c) => {
                        const active = selectedColor === c.name;
                        return (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => setSelectedColor(c.name)}
                            aria-label={`Color ${c.name}`}
                            className={`w-8 h-8 rounded-full border transition-transform ${
                              active
                                ? 'ring-2 ring-[#800020] ring-offset-2 scale-105 border-white'
                                : 'border-neutral-300 hover:scale-105'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Size Selection */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#171717] mb-2">
                    Size: <span className="text-[#800020]">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-[44px] px-3.5 py-2 rounded text-xs font-semibold transition-colors ${
                          selectedSize === sz
                            ? 'bg-[#800020] text-white'
                            : 'bg-[#FFF0F4] text-[#4A001F] hover:bg-[#F8DCE5]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#171717] mb-2">
                    Quantity
                  </p>
                  <div className="inline-flex items-center border border-[#F8DCE5] rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="px-3 py-2 hover:bg-[#FFF0F4] text-[#4A001F]"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 py-2 text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock || 20, q + 1))}
                      aria-label="Increase quantity"
                      className="px-3 py-2 hover:bg-[#FFF0F4] text-[#4A001F]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 space-y-3">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className="flex-1 py-3.5 px-5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                    className={`px-4 rounded-lg border transition-colors ${
                      wishlisted
                        ? 'bg-[#FFF0F4] border-[#800020] text-[#800020]'
                        : 'border-neutral-300 text-[#171717] hover:border-[#800020]'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-5 bg-[#171717] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Zap className="w-4 h-4 text-[#F8DCE5]" />
                  Buy Now
                </button>
              </div>
            </div>
          </div>

          {/* Customer Reviews + Add Review */}
          <div className="pt-8 border-t border-[#F8DCE5] grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-editorial text-xl font-semibold text-[#171717]">
                Client Reviews ({localReviews.length})
              </h3>
              <div className="space-y-3">
                {localReviews.map((rev, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-[#FFF0F4]/60 border border-[#F8DCE5] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#4A001F]">{rev.author}</span>
                      <span className="text-xs text-neutral-500">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, s) => (
                        <Star key={s} className="w-3.5 h-3.5 fill-[#800020] text-[#800020]" />
                      ))}
                    </div>
                    <p className="text-sm text-neutral-700">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddReview}
              className="lg:col-span-5 p-5 rounded-xl bg-white border border-[#F8DCE5] space-y-3 self-start"
            >
              <div className="flex items-center gap-2 text-[#4A001F]">
                <MessageSquarePlus className="w-4 h-4 text-[#800020]" />
                <h4 className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Write a Review
                </h4>
              </div>
              <input
                type="text"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded focus:border-[#800020] outline-none"
              />
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded focus:border-[#800020] outline-none bg-white"
              >
                <option value="5">5 Stars — Exceptional</option>
                <option value="4">4 Stars — Very Good</option>
                <option value="3">3 Stars — Good</option>
              </select>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share fit, fabric feel, and styling notes..."
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded focus:border-[#800020] outline-none resize-none"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
              >
                Submit Review
              </button>
            </form>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="pt-8 border-t border-[#F8DCE5]">
              <h3 className="font-editorial text-xl font-semibold text-[#171717] mb-4">
                You May Also Adore
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {relatedProducts.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectProduct?.(rel)}
                    className="text-left group"
                  >
                    <div className="aspect-[3/4] rounded-lg overflow-hidden bg-[#FFF0F4] mb-2">
                      <img
                        src={rel.images[0]}
                        alt={rel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <p className="text-xs font-medium text-[#171717] truncate group-hover:text-[#800020]">
                      {rel.name}
                    </p>
                    <p className="text-xs font-semibold text-[#4A001F]">
                      {formatCurrency(rel.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
