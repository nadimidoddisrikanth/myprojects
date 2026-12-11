import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  AlertTriangle,
  ShoppingBag,
  Plus,
  Minus,
  Check,
  Flag,
  ArrowLeft,
  Info,
  Award
} from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import PriceBadge from '../components/PriceBadge';
import ExpiryCountdown from '../components/ExpiryCountdown';
import ReportModal from '../components/ReportModal';
import { formatCurrency, formatDateTime, formatTime } from '../utils/formatters';

export default function FoodDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  useEffect(() => {
    async function loadItem() {
      try {
        const res = await api.food.getListingById(id);
        if (res.success && res.listing) {
          setListing(res.listing);
        } else {
          navigate('/browse');
        }
      } catch (err) {
        navigate('/browse');
      } finally {
        setLoading(false);
      }
    }
    loadItem();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!listing) return null;

  const isExpired = listing.listing_status === 'EXPIRED' || !listing.is_orderable;
  const isSoldOut = listing.available_quantity <= 0 || listing.listing_status === 'SOLD_OUT';

  const handleAddToCart = () => {
    if (isExpired || isSoldOut) return;
    const ok = addItem(listing, quantity);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  const defaultImg =
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=80';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <Link
        to="/browse"
        className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-forest transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Food Marketplace</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm">
        {/* Left Column: Image & Badges */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-gray-100 h-96 w-full shadow-inner">
            <img
              src={listing.image_url || defaultImg}
              alt={listing.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = defaultImg;
              }}
            />
            <div className="absolute top-4 left-4">
              <PriceBadge discountPercent={listing.discount_percentage || 50} />
            </div>

            <button
              onClick={() => setReportModalOpen(true)}
              className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2 rounded-full text-gray-500 hover:text-red-600 transition-colors shadow-sm"
              title="Report food safety concern"
            >
              <Flag className="w-4 h-4" />
            </button>

            <div className="absolute bottom-4 left-4 bg-forest/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full">
              {listing.available_quantity} portion{listing.available_quantity !== 1 ? 's' : ''} left
            </div>
          </div>

          {/* Restaurant Details Box */}
          <div className="p-5 rounded-2xl bg-cream border border-cream-dark/60 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-charcoal text-sm">
                {listing.restaurant?.name || 'Partner Kitchen'}
              </h4>
              {listing.restaurant?.fssai_license && (
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-700" />
                  <span>{listing.restaurant.fssai_license}</span>
                </span>
              )}
            </div>

            <div className="text-xs text-gray-600 space-y-1.5">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-forest flex-shrink-0 mt-0.5" />
                <span>{listing.restaurant?.address}</span>
              </div>
              {listing.restaurant?.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-forest flex-shrink-0" />
                  <span>{listing.restaurant.phone}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Information, Expiry & Purchase Controls */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category & Diet */}
            <div className="flex items-center gap-2">
              {listing.category?.name && (
                <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full font-semibold">
                  {listing.category.name}
                </span>
              )}
              <span
                className={`text-xs px-3 py-1 rounded-full font-black uppercase tracking-wider ${
                  listing.dietary_type === 'VEG'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {listing.dietary_type}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-black text-charcoal">
              {listing.name}
            </h1>

            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed">
              {listing.description || 'Nutritious surplus meal portion packaged and held under certified kitchen standards.'}
            </p>

            {/* Price Box */}
            <div className="p-4 rounded-2xl bg-mint/40 border border-primary/20 flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 font-bold block uppercase tracking-wider">
                  Surplus Discount Price (50% Off)
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-3xl font-black text-forest">
                    {formatCurrency(listing.discounted_price)}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    {formatCurrency(listing.original_price)}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-black text-emerald-700 bg-white px-3 py-1.5 rounded-full shadow-xs">
                  Save {formatCurrency(listing.original_price - listing.discounted_price)}
                </span>
              </div>
            </div>

            {/* 12-Hour Safety & Deadline Details */}
            <div className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-gray-600 font-medium">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span>Prepared at: <strong>{formatDateTime(listing.prepared_at)}</strong></span>
                </div>
                <div className="text-gray-600 font-medium">
                  Collection deadline: <strong>{formatDateTime(listing.collection_deadline)}</strong>
                </div>
              </div>

              {/* Countdown */}
              <ExpiryCountdown
                preparedAt={listing.prepared_at}
                effectiveDeadline={listing.effective_deadline || listing.collection_deadline}
              />

              <div className="text-[11px] text-gray-500 flex items-start gap-1.5 pt-1">
                <Info className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                <span>
                  <strong>12-Hour Platform Guarantee:</strong> Surplus food must be collected prior to the 12-hour limit
                  from preparation time. Orders past this deadline are rejected by backend security.
                </span>
              </div>
            </div>

            {/* Storage & Allergens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-xs">
                <span className="font-bold text-gray-700 block mb-1">Storage & Handling:</span>
                <span className="text-gray-500">
                  {listing.storage_information || 'Food kept in temperature-controlled holding.'}
                </span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-xs">
                <span className="font-bold text-gray-700 block mb-1">Allergen Information:</span>
                <span className="text-gray-500">
                  {listing.allergen_information || 'No major allergens reported.'}
                </span>
              </div>
            </div>

            {listing.pickup_instructions && (
              <div className="p-3 bg-white rounded-xl border border-gray-100 text-xs text-gray-600">
                <span className="font-bold text-charcoal">Pickup Instructions: </span>
                {listing.pickup_instructions}
              </div>
            )}
          </div>

          {/* Action Row: Quantity + Add to Cart */}
          <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 p-1">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || isExpired || isSoldOut}
                className="p-2 rounded-lg hover:bg-white text-gray-600 disabled:opacity-30 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-sm font-bold text-charcoal">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(listing.available_quantity, q + 1))}
                disabled={quantity >= listing.available_quantity || isExpired || isSoldOut}
                className="p-2 rounded-lg hover:bg-white text-gray-600 disabled:opacity-30 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isExpired || isSoldOut}
              className={`flex-1 w-full py-4 px-6 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
                isExpired || isSoldOut
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                  : added
                  ? 'bg-emerald-600 text-white'
                  : 'bg-primary hover:bg-primary-dark text-white active:scale-98'
              }`}
            >
              {isExpired ? (
                <>
                  <AlertTriangle className="w-4 h-4" />
                  <span>Expired — Ordering Unavailable</span>
                </>
              ) : isSoldOut ? (
                <span>Sold Out</span>
              ) : added ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added {quantity} Portion(s) to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add {quantity} to Cart • {formatCurrency(listing.discounted_price * quantity)}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Safety Report Modal */}
      {reportModalOpen && (
        <ReportModal
          listing={listing}
          onClose={() => setReportModalOpen(false)}
          onSuccess={() => alert('Safety report submitted.')}
        />
      )}
    </div>
  );
}
