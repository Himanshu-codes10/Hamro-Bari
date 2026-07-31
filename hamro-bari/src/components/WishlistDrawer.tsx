import React from 'react';
import { X, Heart, Trash2, ShoppingBag, ArrowRight, Sparkles, Check, Package, Leaf } from 'lucide-react';
import { Product } from '../types.js';
import { LazyImage } from './LazyImage';

interface WishlistDrawerProps {
  onClose: () => void;
  wishlistProducts: Product[];
  onToggleWishlist: (productId: number) => void;
  onClearWishlist: () => void;
  onAddProductToCart: (product: Product, qty: number) => void;
  onSelectProduct: (product: Product) => void;
}

export default function WishlistDrawer({
  onClose,
  wishlistProducts,
  onToggleWishlist,
  onClearWishlist,
  onAddProductToCart,
  onSelectProduct
}: WishlistDrawerProps) {
  const [addedItems, setAddedItems] = React.useState<Record<number, boolean>>({});

  const handleAddToCart = (product: Product) => {
    onAddProductToCart(product, 1);
    setAddedItems(prev => ({ ...prev, [product.product_id]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [product.product_id]: false }));
    }, 1800);
  };

  return (
    <div id="wishlist-drawer-backdrop" className="fixed inset-0 z-50 bg-black/60 flex justify-end pt-16">
      <div 
        id="wishlist-drawer-box"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-slide-left border-l border-slate-100 pb-20 md:pb-0"
      >
        {/* DRAWER HEADER */}
        <div className="p-4 sm:p-5 border-b border-slate-150 flex items-center justify-between bg-slate-50/80" id="wishlist-drawer-header">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-extrabold text-slate-900 text-lg">My Favorites</h3>
                {wishlistProducts.length > 0 && (
                  <span className="bg-rose-100 text-rose-700 text-xs font-extrabold px-2 py-0.5 rounded-full font-mono">
                    {wishlistProducts.length}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Your saved organic harvests</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {wishlistProducts.length > 0 && (
              <button
                type="button"
                onClick={onClearWishlist}
                className="text-[11px] font-bold text-slate-500 hover:text-rose-600 px-2 py-1 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer active:scale-95 touch-manipulation"
                title="Clear all saved favorites"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all cursor-pointer active:scale-95 touch-manipulation"
              id="close-wishlist-drawer-button"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* DRAWER CONTENT */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4" id="wishlist-drawer-body">
          {wishlistProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 my-auto py-12" id="wishlist-empty-state">
              {/* Friendly Empty Wishlist Illustration Graphic */}
              <div className="relative flex items-center justify-center py-2">
                {/* Background aura ring */}
                <div className="absolute w-32 h-32 rounded-full bg-rose-100/60 blur-xl animate-pulse" />

                {/* Outer Ring */}
                <div className="relative w-28 h-28 rounded-3xl bg-gradient-to-tr from-rose-100 via-rose-50/80 to-pink-100/70 border border-rose-200/80 flex items-center justify-center shadow-lg shadow-rose-900/5 -rotate-3 hover:rotate-0 transition-all duration-300">
                  <div className="w-20 h-20 rounded-2xl bg-white border border-rose-100 flex items-center justify-center shadow-inner">
                    <Heart className="w-10 h-10 fill-rose-500 text-rose-500" />
                  </div>
                </div>

                {/* Floating Badge Top Right - Sparkles */}
                <div className="absolute -top-1 -right-2 w-9 h-9 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-md border-2 border-white rotate-12 animate-bounce" style={{ animationDuration: '3.5s' }}>
                  <Sparkles className="w-4 h-4" />
                </div>

                {/* Floating Badge Bottom Left - Leaf */}
                <div className="absolute -bottom-1 -left-2 w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md border-2 border-white -rotate-12">
                  <Leaf className="w-4 h-4" />
                </div>
              </div>

              <div className="space-y-2 max-w-xs">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 border border-rose-200/80 rounded-full text-[11px] font-bold text-rose-800 font-mono">
                  <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                  <span>Saved Harvest Favorites</span>
                </div>
                <h4 className="font-display font-bold text-slate-900 text-xl">Your Wishlist is Empty</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Tap the heart icon on any harvest item in our organic collection to save your favorite products for easy re-ordering.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-6 min-h-[44px] py-3 bg-[#1E5631] hover:bg-[#164323] active:scale-95 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-900/15 transition-all flex items-center gap-2 cursor-pointer touch-manipulation"
                id="wishlist-explore-harvests-btn"
              >
                <span>Browse Organic Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-3" id="wishlist-items-list">
              {wishlistProducts.map((p) => {
                const isOutOfStock = p.stock_quantity <= 0;
                const isAdded = Boolean(addedItems[p.product_id]);

                return (
                  <div
                    key={p.product_id}
                    className="p-3 bg-white border border-slate-150 hover:border-slate-300 rounded-2xl transition-all shadow-2xs flex gap-3 group relative"
                    id={`wishlist-item-${p.product_id}`}
                  >
                    {/* Thumbnail Image */}
                    <div 
                      onClick={() => {
                        onSelectProduct(p);
                        onClose();
                      }}
                      className="w-20 h-20 rounded-xl bg-slate-50 overflow-hidden shrink-0 cursor-pointer border border-slate-100 relative group-hover:opacity-90"
                    >
                      <LazyImage
                        src={p.image_url}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        containerClassName="w-full h-full"
                      />
                      <span className="absolute bottom-1 left-1 bg-white/90 text-[8px] font-bold text-slate-700 px-1 py-0.2 rounded font-mono uppercase">
                        {p.category}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 
                            onClick={() => {
                              onSelectProduct(p);
                              onClose();
                            }}
                            className="font-display font-bold text-xs sm:text-sm text-slate-900 truncate hover:text-emerald-700 cursor-pointer transition-colors"
                          >
                            {p.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(p.product_id)}
                            className="text-slate-400 hover:text-rose-600 p-1 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                            title="Remove from favorites"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{p.description}</p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <span className="text-xs font-bold text-slate-950 font-mono">
                          NPR {p.price.toLocaleString()}
                        </span>

                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleAddToCart(p)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-700 text-white shadow-2xs'
                              : isOutOfStock
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-2xs'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3 h-3 stroke-[3]" />
                              <span>Added</span>
                            </>
                          ) : isOutOfStock ? (
                            <span>Out of Stock</span>
                          ) : (
                            <>
                              <ShoppingBag className="w-3 h-3" />
                              <span>Add to Cart</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* DRAWER FOOTER */}
        {wishlistProducts.length > 0 && (
          <div className="p-4 border-t border-slate-150 bg-slate-50/80 space-y-2 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] py-2.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
