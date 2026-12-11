import React from 'react';
import { Link } from 'react-router-dom';
import { Item } from '../types';
import { MapPin, Calendar, Tag, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

interface ItemCardProps {
  item: Item;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item }) => {
  const isLost = item.itemType === 'LOST';

  const defaultImage = isLost
    ? 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&auto=format&fit=crop&q=80'
    : 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80';

  return (
    <div className="group relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1">
      {/* Thumbnail Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={item.imageUrl || defaultImage}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = defaultImage;
          }}
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide shadow-md ${
              isLost
                ? 'bg-rose-500 text-white'
                : 'bg-emerald-500 text-white'
            }`}
          >
            {item.itemType}
          </span>

          {item.status !== 'ACTIVE' && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900/80 text-white backdrop-blur-sm">
              {item.status}
            </span>
          )}
        </div>

        {/* Potential Match Alert Badge if matching items found */}
        {(item.matchCount ?? 0) > 0 && (
          <div className="absolute top-3 right-3">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500 text-white shadow-md flex items-center gap-1 animate-pulse">
              <Sparkles className="w-3 h-3" />
              {item.matchCount} Potential {item.matchCount === 1 ? 'Match' : 'Matches'}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/50 px-2 py-0.5 rounded-md">
              <Tag className="w-3 h-3" />
              {item.category?.name}
            </span>
            {item.brand && (
              <span className="truncate">• {item.brand}</span>
            )}
          </div>

          <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
            {item.name}
          </h3>

          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                {item.location?.name}
                {item.locationDetails ? ` (${item.locationDetails})` : ''}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{item.eventDate}</span>
              {item.eventTime && <span className="text-slate-400">• {item.eventTime}</span>}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-3 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            By {item.reporter?.fullName?.split(' ')[0]}
          </span>
          <Link
            to={`/items/${item.id}`}
            className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
          >
            View Details &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
