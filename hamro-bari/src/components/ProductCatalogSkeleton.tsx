import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-xl sm:rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_4px_16px_rgba(0,0,0,0.04)] animate-pulse">
      <div>
        <div className="relative aspect-square max-h-[200px] w-full bg-slate-200/70 overflow-hidden rounded-t-lg">
          <div className="absolute top-2 left-2 w-14 h-3.5 bg-slate-300/80 rounded-md" />
          <div className="absolute top-2 right-2 w-7 h-7 bg-slate-300/80 rounded-lg" />
        </div>

        <div className="p-3 space-y-2">
          <div className="space-y-1.5">
            <div className="h-4 bg-slate-200 rounded-md w-4/5" />
            <div className="h-3 bg-slate-100 rounded-md w-full" />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="h-4 bg-slate-200 rounded-md w-20" />
            <div className="h-3.5 bg-slate-200/80 rounded-full w-14" />
          </div>
        </div>
      </div>

      <div className="p-3 pt-0 grid grid-cols-2 gap-1.5 sm:gap-2">
        <div className="w-full h-8 bg-slate-200/90 rounded-lg" />
        <div className="w-full h-8 bg-slate-200/90 rounded-lg" />
      </div>
    </div>
  );
};

export const CategoryBarSkeleton: React.FC = () => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none animate-pulse">
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div
          key={i}
          className="h-9 w-24 sm:w-28 bg-slate-200/80 rounded-xl shrink-0"
        />
      ))}
    </div>
  );
};

export const ProductCatalogSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div 
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5" 
      id="catalog-skeleton-loader"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
};

export default ProductCatalogSkeleton;
