import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Flag, Check, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../context/CartContext';
import PriceBadge from './PriceBadge';
import ExpiryCountdown from './ExpiryCountdown';
import { formatCurrency, formatTime } from '../utils/formatters';

export default function FoodCard({ listing, onReport }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [expiredState, setExpiredState] = useState(false);

  const isExpired = expiredState || listing.listing_status === 'EXPIRED' || !listing.is_orderable;
  const isSoldOut = listing.available_quantity <= 0 || listing.listing_status === 'SOLD_OUT';

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isExpired || isSoldOut) return;

    const success = addItem(listing, 1);
    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  const defaultImg =
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80';

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group">
      {/* Image & Badges */}
      <div className="relative h-48 w-full overflow-hidden bg-gray-100">
        <img
          src={listing.image_url || defaultImg}
          alt={listing.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = defaultImg;
          }}
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          <PriceBadge discountPercent={listing.discount_percentage || 50} />
          {listing.dietary_type && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase backdrop-blur-md bg-white/90 ${
                listing.dietary_type === 'VEG'
                  ? 'text-emerald-700 border border-emerald-500'
                  : 'text-amber-800 border border-amber-600'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  listing.dietary_type === 'VEG' ? 'bg-emerald-600' : 'bg-amber-700'
                }`}
              />
              {listing.dietary_type}
            </span>
          )}
        </div>

        {/* Report Unsafe Food Button */}
        {onReport && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onReport(listing);
            }}
            title="Report food safety concern"
            className="absolute top-3 right-3 p-1.5 rounded-full bg-white/80 hover:bg-white text-gray-500 hover:text-red-600 backdrop-blur-md transition-colors shadow-sm"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Portions Available Pill */}
        <div className="absolute bottom-3 left-3 bg-forest/85 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-xs font-semibold">
          {listing.available_quantity} portion{listing.available_quantity !== 1 ? 's' : ''} left
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Restaurant Header */}
          <div className="text-xs font-medium text-gray-500 mb-1 flex items-center justify-between">
            <span className="truncate">{listing.restaurant?.name || 'Partner Kitchen'}</span>
            {listing.category?.name && (
              <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                {listing.category.name}
              </span>
            )}
          </div>

          {/* Food Title */}
          <Link to={`/food/${listing.id}`} className="block">
            <h3 className="font-bold text-charcoal text-base line-clamp-1 hover:text-primary transition-colors">
              {listing.name}
            </h3>
          </Link>

          {/* Description snippet */}
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
            {listing.description || 'Authentic restaurant surplus prepared fresh today.'}
          </p>

          {/* Expiry Details */}
          <div className="mt-3">
            <ExpiryCountdown
              preparedAt={listing.prepared_at}
              effectiveDeadline={listing.effective_deadline || listing.collection_deadline}
              onExpire={() => setExpiredState(true)}
            />
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="pt-4 mt-3 border-t border-gray-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-forest">
                {formatCurrency(listing.discounted_price)}
              </span>
              <span className="text-xs text-gray-400 line-through">
                {formatCurrency(listing.original_price)}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-emerald-700">
              Save {formatCurrency(listing.original_price - listing.discounted_price)}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isExpired || isSoldOut}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
              isExpired || isSoldOut
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : added
                ? 'bg-emerald-600 text-white'
                : 'bg-primary hover:bg-primary-dark text-white active:scale-95'
            }`}
          >
            {isExpired ? (
              <span>Unavailable</span>
            ) : isSoldOut ? (
              <span>Sold Out</span>
            ) : added ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
