import React, { useState, useEffect } from 'react';
import { Search, ShoppingBag, ShoppingCart, Sprout, ArrowRight, Eye, Sparkles, ArrowLeft, ArrowUp, Heart, Check, X, ChevronRight } from 'lucide-react';
import { Product } from '../types.js';
import { LazyImage } from './LazyImage';
import { ProductCatalogSkeleton } from './ProductCatalogSkeleton';

interface ProductCatalogProps {
  onAddProductToCart: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  wishlistIds?: number[];
  onToggleWishlist?: (productId: number) => void;
}

const CATEGORIES = [
  'All',
  'Vegetables',
  'Fruits',
  'Tea & Coffee',
  'Dairy & Honey',
  'Spices & Herbs',
  'Grains & Lentils'
];

interface SwipeableProductCardProps {
  key?: React.Key;
  product: Product;
  wishlistIds: number[];
  onAddProductToCart: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist?: (productId: number) => void;
}

function SwipeableProductCard({
  product,
  wishlistIds,
  onAddProductToCart,
  onBuyNow,
  onSelectProduct,
  onToggleWishlist,
}: SwipeableProductCardProps) {
  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = product.stock_quantity > 0 && product.stock_quantity < 15;
  const isFavorite = wishlistIds.includes(product.product_id);

  const [dragX, setDragX] = useState<number>(0);
  const [addedState, setAddedState] = useState<boolean>(false);

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddProductToCart(product);
    setAddedState(true);
    setTimeout(() => setAddedState(false), 1500);
  };
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const touchStartRef = React.useRef<{ x: number; y: number; directionLocked: boolean; isHorizontal: boolean }>({
    x: 0,
    y: 0,
    directionLocked: false,
    isHorizontal: false,
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isOutOfStock) return;
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      directionLocked: false,
      isHorizontal: false,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isOutOfStock) return;
    if (touchStartRef.current.directionLocked && !touchStartRef.current.isHorizontal) {
      return;
    }
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    if (!touchStartRef.current.directionLocked) {
      if (Math.abs(deltaY) > Math.abs(deltaX)) {
        touchStartRef.current.directionLocked = true;
        touchStartRef.current.isHorizontal = false;
        return;
      } else if (Math.abs(deltaX) > 10) {
        touchStartRef.current.directionLocked = true;
        touchStartRef.current.isHorizontal = true;
      } else {
        return;
      }
    }

    if (touchStartRef.current.isHorizontal) {
      if (deltaX > 0) {
        const dampened = deltaX > 75 ? 75 + (deltaX - 75) * 0.35 : deltaX;
        setDragX(Math.min(dampened, 120));
        setIsDragging(true);
      } else {
        if (dragX !== 0) setDragX(0);
      }
    }
  };

  const handleTouchEnd = () => {
    if (isOutOfStock) return;
    if (dragX >= 60) {
      onAddProductToCart(product);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(40); } catch {}
      }
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    }
    setDragX(0);
    setIsDragging(false);
    touchStartRef.current = { x: 0, y: 0, directionLocked: false, isHorizontal: false };
  };

  return (
    <div 
      className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-slate-900 shadow-2xs touch-pan-y select-none"
      id={`product-card-wrap-${product.product_id}`}
    >
      {/* Background Swipe Reveal Action Bar (Right Swipe) */}
      <div 
        className={`absolute inset-y-0 left-0 flex items-center justify-start px-3.5 transition-colors z-0 ${
          dragX >= 60 ? 'bg-[#1E5631] text-white font-extrabold' : 'bg-emerald-600 text-white'
        }`}
        style={{ width: `${Math.max(dragX + 10, 0)}px` }}
      >
        <div className="flex items-center gap-2 whitespace-nowrap overflow-hidden text-xs">
          <ShoppingBag className={`w-5 h-5 shrink-0 ${dragX >= 60 ? 'scale-110 animate-bounce' : ''}`} />
          {dragX >= 60 ? (
            <span className="font-extrabold text-xs tracking-wide">RELEASE TO ADD! ✨</span>
          ) : (
            <span className="font-bold text-[11px]">SWIPE TO ADD 🛒</span>
          )}
        </div>
      </div>

      {/* Main Card Element */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translateX(${dragX}px)`,
          transition: isDragging ? 'none' : 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
        className="group bg-white rounded-2xl overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between relative z-10 w-full h-full"
        id={`product-card-${product.product_id}`}
      >
        {/* Quick Added Toast Overlay */}
        {justAdded && (
          <div className="absolute inset-0 bg-[#1E5631]/95 z-30 flex flex-col items-center justify-center text-white p-3 text-center animate-fade-in rounded-xl">
            <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white mb-1.5 shadow-lg animate-bounce">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>
            <span className="font-display font-extrabold text-xs text-emerald-300">Added to Basket!</span>
            <span className="text-[10px] text-slate-200 mt-0.5 line-clamp-1 capitalize">{product.name}</span>
          </div>
        )}

        <div>
          {/* Product Image Wrapper with max-height 200px and 8px top border-radius */}
          <div className="relative aspect-square max-h-[200px] w-full bg-slate-50 overflow-hidden rounded-t-lg cursor-pointer" onClick={() => onSelectProduct(product)}>
            <LazyImage
              src={product.image_url}
              alt={product.name}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
              containerClassName="w-full h-full"
            />
            {/* Category Stamp */}
            <span className="absolute top-2 left-2 bg-white/95 shadow-xs border border-slate-100/50 text-[9px] font-bold text-slate-700 px-1.5 py-0.5 rounded-md uppercase tracking-wide capitalize">
              {product.category}
            </span>

            {/* Swipe Right Indicator Pill for Mobile */}
            {!isOutOfStock && (
              <span className="sm:hidden absolute bottom-2 left-2 bg-slate-900/90 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-1 shadow-xs pointer-events-none">
                <span>Swipe → 🛒</span>
              </span>
            )}

            {/* Wishlist Heart Icon Button */}
            {onToggleWishlist && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist(product.product_id);
                }}
                className={`absolute top-2 right-2 p-1.5 rounded-lg transition-all z-10 cursor-pointer ${
                  isFavorite
                    ? 'bg-white text-rose-500 shadow-md scale-105'
                    : 'bg-white/90 hover:bg-white text-slate-600 hover:text-rose-500 shadow-xs'
                }`}
                title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                id={`wishlist-toggle-${product.product_id}`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            )}

            {/* Quick View Button (Desktop) */}
            <button
              onClick={(e) => { e.stopPropagation(); onSelectProduct(product); }}
              className="hidden sm:flex absolute inset-0 bg-slate-900/20 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              title="View Product Specifications"
            >
              <div className="bg-white/95 text-slate-800 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-md">
                <Eye className="w-3.5 h-3.5 text-emerald-600" />
                <span>Quick View</span>
              </div>
            </button>
          </div>

          {/* Info - Internal 12px padding */}
          <div className="p-3 space-y-1.5">
            <div className="space-y-0.5">
              <h4 
                onClick={() => onSelectProduct(product)}
                className="font-display font-medium text-slate-800 group-hover:text-[#1E5631] transition-colors text-sm sm:text-[15px] leading-snug line-clamp-1 cursor-pointer capitalize"
              >
                {product.name}
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 leading-tight">{product.description}</p>
            </div>

            {/* Stock status indicator soft pill badges */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pt-0.5">
              <span className="text-xs sm:text-sm font-display font-bold text-slate-950 font-mono leading-none">
                NPR {product.price.toLocaleString()} <span className="text-[9px] font-normal text-slate-400 font-sans">/ unit</span>
              </span>

              {isOutOfStock ? (
                <span className="self-start sm:self-auto text-[9px] font-bold bg-[#FEE2E2] text-[#B91C1C] px-1.5 py-0.5 rounded-full">
                  Sold Out
                </span>
              ) : isLowStock ? (
                <span className="self-start sm:self-auto text-[9px] font-semibold bg-[#FEF9C3] text-[#A16207] px-1.5 py-0.5 rounded-full">
                  Low Stock ({product.stock_quantity})
                </span>
              ) : (
                <span className="self-start sm:self-auto text-[9px] font-semibold bg-[#DCFCE7] text-[#15803D] px-1.5 py-0.5 rounded-full">
                  In Stock
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Dual Action Buttons Row (Add to Cart + Buy Now) - Compact size & 12px padding */}
        <div className="p-3 pt-0 grid grid-cols-2 gap-1.5 sm:gap-2">
          {/* Left: Add to Cart */}
          <button
            onClick={handleAddToCartClick}
            disabled={isOutOfStock}
            style={{
              backgroundColor: addedState ? '#1E5631' : undefined,
              borderColor: isOutOfStock ? undefined : '#1E5631',
              color: addedState ? '#ffffff' : (isOutOfStock ? undefined : '#1E5631')
            }}
            className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold flex items-center justify-center gap-1 border transition-all cursor-pointer active:scale-95 touch-manipulation ${
              isOutOfStock
                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                : addedState
                  ? 'bg-[#1E5631] text-white border-[#1E5631] font-bold shadow-xs'
                  : 'bg-white hover:bg-[#1E5631]/10'
            }`}
          >
            {addedState ? (
              <>
                <Check className="w-3.5 h-3.5 text-white shrink-0 stroke-[3]" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Add to Cart</span>
                <span className="sm:hidden">Cart</span>
              </>
            )}
          </button>

          {/* Right: Buy Now */}
          <button
            onClick={() => {
              if (onBuyNow) {
                onBuyNow(product);
              } else {
                onAddProductToCart(product);
              }
            }}
            disabled={isOutOfStock}
            style={{ backgroundColor: isOutOfStock ? undefined : '#1E5631' }}
            className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold flex items-center justify-center gap-1 text-white transition-all cursor-pointer active:scale-95 touch-manipulation ${
              isOutOfStock
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                : 'hover:bg-[#164323] shadow-xs'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductCatalog({
  onAddProductToCart,
  onBuyNow,
  onSelectProduct,
  wishlistIds = [],
  onToggleWishlist
}: ProductCatalogProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [allCatalogProducts, setAllCatalogProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [category, setCategory] = useState<string>('All');

  // Debounce search input changes by 300ms to reduce unnecessary API load
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  // Fetch full inventory once for category counts
  useEffect(() => {
    fetch('/api/products')
      .then(res => res.ok ? res.json() : [])
      .then((data: Product[]) => setAllCatalogProducts(data))
      .catch(err => console.error("Failed to fetch full catalog for counts", err));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [category, debouncedSearch]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const url = `/api/products?category=${encodeURIComponent(category)}&search=${encodeURIComponent(debouncedSearch)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Could not fetch catalog items.');
      const data = await res.json();
      setProducts(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error occurred while updating catalog.');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryCount = (catName: string) => {
    if (catName === 'All') return allCatalogProducts.length;
    return allCatalogProducts.filter(p => p.category?.toLowerCase() === catName.toLowerCase()).length;
  };

  return (
    <div id="product-catalog-root" className="py-5 space-y-5 animate-fade-in">
      {/* 1. HERO BANNER - Compact Fixed 360px Height Edge-to-Edge Background */}
      <div 
        id="agricultural-hero-banner"
        className="relative w-screen max-w-[100vw] left-1/2 -translate-x-1/2 -mt-5 mb-5 bg-cover bg-center bg-no-repeat text-[#FDFBF7] shadow-xl overflow-hidden h-[360px] max-h-[360px] flex items-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=2400&q=85')`,
        }}
      >
        {/* Subtle Semi-Transparent Dark Overlay (rgba(0, 0, 0, 0.45)) */}
        <div className="absolute inset-0 z-0 pointer-events-none" style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }} />

        {/* Hero Content Aligned with Main Workspace Container */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-5">
          <div className="max-w-3xl space-y-3">
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#1E5631]/95 border border-[#2E7D32] rounded-full text-[#FDFBF7] text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> 
              <span>THE ULTIMATE AGRICULTURAL MARKETPLACE. DIRECT TO YOUR DOORSTEP.</span>
            </div>

            {/* Main Headline */}
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight leading-snug text-[#FDFBF7]">
              Hamro Bari: <span className="text-emerald-300">Better prices for those who grow it, better quality for those who eat it</span>
            </h2>

            {/* Subheading */}
            <p className="text-xs sm:text-sm text-[#FDFBF7]/90 max-w-xl leading-relaxed font-normal line-clamp-2">
              Fresh harvest, premium quality, and organic essentials—all in one seamless experience. We connect you directly to the finest fields, making healthy shopping effortless and powerful.
            </p>

            {/* Action Button */}
            <div className="pt-1">
              <a 
                href="#catalog-listings"
                className="px-5 py-2.5 bg-[#2E7D32] hover:bg-[#1E5631] active:bg-[#164323] text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md inline-flex items-center gap-2 group cursor-pointer"
              >
                <span>Explore the Season</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CONTROLS BAR (SEARCH AND FILTER) */}
      <div 
        className="space-y-4"
        id="catalog-listings"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {(category !== 'All' || search !== '') && (
              <button
                onClick={() => { setCategory('All'); setSearch(''); setDebouncedSearch(''); }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Back to All Products"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-emerald-600" />
                <span>Back to All Harvests</span>
              </button>
            )}
            <h3 className="font-display font-semibold text-lg sm:text-xl text-slate-800 flex items-center gap-2">
              <Sprout className="w-5 h-5 text-emerald-600" />
              <span>The Collection</span>
            </h3>
          </div>
          
          {/* SEARCH INPUT WITH QUICK CLEAR BUTTON */}
          <div className="relative w-full md:max-w-sm">
            <input
              type="text"
              placeholder="Discover fresh honey, mountain estate teas, cardamoms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-200/80 focus:border-emerald-500 rounded-xl focus:outline-none transition-all text-slate-700 placeholder:text-slate-400"
              id="catalog-search-bar"
            />
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            {search && (
              <button
                type="button"
                onClick={() => { setSearch(''); setDebouncedSearch(''); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                title="Clear search query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* CATEGORY TABS DIRECTLY ON MAIN PAGE BACKGROUND */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none touch-manipulation" id="catalog-category-scroller">
          {CATEGORIES.map((cat) => {
            const count = getCategoryCount(cat);
            return (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all active:scale-95 touch-manipulation cursor-pointer flex items-center gap-1.5 ${
                  category === cat
                    ? 'bg-[#1E5631] text-white shadow-xs'
                    : 'bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  category === cat ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. PRODUCTS GRID */}
      {loading ? (
        <ProductCatalogSkeleton count={6} />
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-100 rounded-2xl text-rose-800 text-center text-sm" id="catalog-error-block">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 px-4 text-center space-y-3 bg-white rounded-3xl shadow-[0_4px_16px_rgba(0,0,0,0.04)]" id="catalog-empty-block">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-2xs">
            <Sprout className="w-6 h-6" />
          </div>
          <p className="text-slate-800 font-bold text-sm sm:text-base">No Products Listed in Inventory</p>
          <p className="text-slate-500 text-xs max-w-md mx-auto leading-relaxed">
            {search || category !== 'All' 
              ? `No items found matching "${search || category}". Try resetting your filters.`
              : `The marketplace inventory is currently empty. Once an administrator lists products in the Admin Panel, they will instantly appear here for customer orders.`
            }
          </p>
          {(category !== 'All' || search !== '') && (
            <button 
              onClick={() => { setCategory('All'); setSearch(''); setDebouncedSearch(''); }}
              className="text-xs text-emerald-600 font-semibold hover:underline cursor-pointer pt-1"
            >
              Reset Filters & Show All
            </button>
          )}
        </div>
      ) : (
        <>
          <div 
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
            id="products-market-feed"
          >
            {products.map((p) => (
              <SwipeableProductCard
                key={p.product_id}
                product={p}
                wishlistIds={wishlistIds}
                onAddProductToCart={onAddProductToCart}
                onBuyNow={onBuyNow}
                onSelectProduct={onSelectProduct}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
          <div className="pt-8 flex justify-center">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-5 py-2.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 text-slate-700 text-xs font-bold flex items-center gap-2 transition-all shadow-xs cursor-pointer group"
            >
              <ArrowUp className="w-4 h-4 text-emerald-600 group-hover:-translate-y-0.5 transition-transform" />
              <span>Back to Top of Catalog</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
