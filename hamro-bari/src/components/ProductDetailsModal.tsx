import React, { useState } from 'react';
import { X, ShoppingBag, Plus, Minus, Tag, Landmark, ShieldCheck, ArrowLeft, Heart, Check } from 'lucide-react';
import { Product } from '../types.js';
import { LazyImage } from './LazyImage';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onAddProductToCart: (product: Product, qty: number) => void;
  isFavorite?: boolean;
  onToggleWishlist?: (productId: number) => void;
}

export default function ProductDetailsModal({
  product,
  onClose,
  onAddProductToCart,
  isFavorite = false,
  onToggleWishlist
}: ProductDetailsModalProps) {
  if (!product) return null;

  const [qty, setQty] = useState<number>(1);
  const [addedState, setAddedState] = useState<boolean>(false);
  const isOutOfStock = product.stock_quantity <= 0;

  const handleIncrement = () => {
    if (qty < product.stock_quantity) {
      setQty(qty + 1);
    }
  };

  const handleDecrement = () => {
    if (qty > 1) {
      setQty(qty - 1);
    }
  };

  const handleAddToCart = () => {
    onAddProductToCart(product, qty);
    setAddedState(true);
    setTimeout(() => {
      setAddedState(false);
      onClose();
    }, 1200);
  };

  return (
    <div id="product-details-modal-overlay" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 pt-16 pb-20 md:pb-4 overflow-y-auto">
      <div 
        id="product-details-modal-box"
        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col md:flex-row max-h-[90vh] md:max-h-none animate-slide-up"
      >
        {/* Left Side Image */}
        <div className="relative md:w-1/2 aspect-square md:aspect-auto bg-slate-50 min-h-[250px] md:min-h-full">
          <LazyImage
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
            containerClassName="w-full h-full min-h-[250px]"
          />
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <button
              onClick={onClose}
              className="bg-white text-[11px] font-bold text-slate-800 hover:text-emerald-700 border border-slate-200/80 px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-emerald-600" />
              <span>Back</span>
            </button>
            <span className="bg-white text-[10px] font-bold text-slate-700 border border-slate-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
              {product.category}
            </span>
          </div>
        </div>

        {/* Right Side Info */}
        <div className="p-6 md:p-8 md:w-1/2 flex flex-col justify-between overflow-y-auto space-y-6">
          <div className="space-y-4">
            {/* Header / Dismiss */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display font-bold text-xl text-slate-900 leading-tight">
                  {product.name}
                </h3>
                <p className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{product.category} Collection</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {onToggleWishlist && (
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product.product_id)}
                    className={`p-2 rounded-xl border transition-all cursor-pointer ${
                      isFavorite
                        ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50/50'
                    }`}
                    title={isFavorite ? "In Favorites (Click to remove)" : "Add to Favorites"}
                    id="details-modal-wishlist-toggle"
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                  title="Back to Catalog"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Back</span>
                </button>
                <button
                  onClick={onClose}
                  className="w-9 h-9 flex items-center justify-center hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition-all cursor-pointer active:scale-95 touch-manipulation"
                  id="close-details-modal-button"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="h-px bg-slate-100"></div>

            {/* Description */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">The Story</span>
              <p className="text-sm text-slate-600 leading-relaxed font-sans">{product.description}</p>
            </div>

            {/* Inventory Status */}
            <div>
              <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Availability</span>
              <div className="mt-1 flex items-center gap-3">
                {product.stock_quantity <= 0 ? (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-100">
                    Harvested Out for the Season
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
                    Fresh batch: {product.stock_quantity} remaining
                  </span>
                )}
                {product.stock_quantity > 0 && product.stock_quantity < 15 && (
                  <span className="text-[10px] font-bold text-amber-600 animate-pulse bg-amber-50 border border-amber-100/50 px-2 py-0.5 rounded">
                    Highly limited quantity
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Price, Quantity, Cart Controls */}
          <div className="space-y-5 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Price:</span>
              <span className="text-xl font-display font-bold text-slate-900 font-mono">
                NPR {product.price.toLocaleString()}
              </span>
            </div>

            {!isOutOfStock && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Quantity:</span>
                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
                  <button
                    onClick={handleDecrement}
                    disabled={qty <= 1}
                    className="p-1.5 text-slate-500 hover:text-slate-800 disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold font-mono text-slate-800">
                    {qty}
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={qty >= product.stock_quantity}
                    className="p-1.5 text-slate-500 hover:text-slate-800 disabled:opacity-30 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Total calculation line */}
            {!isOutOfStock && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                <span className="text-xs text-slate-600 font-semibold">Subtotal:</span>
                <span className="text-base font-display font-bold text-emerald-700 font-mono">
                  NPR {(product.price * qty).toLocaleString()}
                </span>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`w-full min-h-[44px] py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95 touch-manipulation cursor-pointer ${
                isOutOfStock
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : addedState
                    ? 'bg-[#1E5631] text-white shadow-md'
                    : 'bg-[#1E5631] text-slate-50 hover:bg-[#164323] shadow-md shadow-emerald-700/10'
              }`}
            >
              {addedState ? (
                <>
                  <Check className="w-4 h-4 text-white stroke-[3]" />
                  <span>Added! ✓</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'Sold Out' : 'Add to Basket'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
