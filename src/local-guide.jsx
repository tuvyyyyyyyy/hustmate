import { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import guidePlacesData from './data/guidePlaces.json';
import { supabase } from '../supabase-client';
import { useLanguage } from './use-language';

const DEFAULT_CATEGORIES = [
  'All',
  '☕ Quiet Cafes',
  '🍜 Cheap Eats',
  '🖨️ Printing & Essentials'
];

const CATEGORY_BADGE_STYLES = {
  '☕ Quiet Cafes': 'bg-amber-50 text-amber-800 border-amber-200',
  '🍜 Cheap Eats': 'bg-rose-50 text-rose-800 border-rose-200',
  '🖨️ Printing & Essentials': 'bg-sky-50 text-sky-800 border-sky-200'
};

const getBadgeStyle = (category = '') => {
  for (const [key, style] of Object.entries(CATEGORY_BADGE_STYLES)) {
    if (category.toLowerCase().includes(key.toLowerCase().replace(/^[^\w]+/, '').trim())) {
      return style;
    }
  }
  return 'bg-purple-50 text-purple-800 border-purple-200';
};

const getCategoryIcon = (category = '') => {
  const lower = category.toLowerCase();
  if (lower.includes('cafe') || lower.includes('coffee') || lower.includes('tea')) return '☕';
  if (lower.includes('eat') || lower.includes('food') || lower.includes('chicken') || lower.includes('noodle')) return '🍜';
  if (lower.includes('print') || lower.includes('photo') || lower.includes('book')) return '🖨️';
  return '📍';
};

const LOCAL_STORAGE_KEY = 'hustmate_user_guide_places';

export default function LocalGuide({ onNavigateToHangouts }) {
  const { t } = useLanguage();
  // Initialize places state from LocalStorage + guidePlacesData
  const [places, setPlaces] = useState(() => {
    let localSaved = [];
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        localSaved = JSON.parse(saved);
      }
    } catch {
      // LocalStorage read error fallback
    }

    const initialMap = new Map();
    localSaved.forEach((p) => initialMap.set(p.id || p.name, p));
    guidePlacesData.forEach((p) => {
      if (!initialMap.has(p.id || p.name)) {
        initialMap.set(p.id || p.name, p);
      }
    });

    return Array.from(initialMap.values());
  });

  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedPlaceForInvite, setSelectedPlaceForInvite] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // "Suggest a Place" Modal Form States
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  const [suggestName, setSuggestName] = useState('');
  const [suggestCategory, setSuggestCategory] = useState('☕ Quiet Cafes');
  const [suggestCustomCategory, setSuggestCustomCategory] = useState('');
  const [suggestAddress, setSuggestAddress] = useState('');
  const [suggestPrice, setSuggestPrice] = useState('');
  const [suggestComments, setSuggestComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync contributions from Supabase 'guide_places' table if available
  useEffect(() => {
    let isMounted = true;

    async function loadSupabasePlaces() {
      try {
        const { data, error } = await supabase
          .from('guide_places')
          .select('*')
          .order('created_at', { ascending: false });

        if (!isMounted) return;

        if (!error && data && data.length > 0) {
          setPlaces((prev) => {
            const combinedMap = new Map();
            // Supabase records first
            data.forEach((p) => combinedMap.set(p.id || p.name, p));
            // Keep existing items if not present
            prev.forEach((p) => {
              if (!combinedMap.has(p.id || p.name)) {
                combinedMap.set(p.id || p.name, p);
              }
            });
            return Array.from(combinedMap.values());
          });
        }
      } catch {
        // Non-blocking if table is not configured
      }
    }

    loadSupabasePlaces();

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute dynamic category filter tags including custom ones
  const availableCategories = useMemo(() => {
    const customCats = places
      .map((p) => p.category)
      .filter((cat) => !DEFAULT_CATEGORIES.includes(cat) && cat && cat !== 'All');
    return [...DEFAULT_CATEGORIES, ...Array.from(new Set(customCats))];
  }, [places]);

  // Filter places based on active category and search query
  const filteredPlaces = useMemo(() => {
    return places.filter((place) => {
      const matchesCategory =
        activeCategory === 'All' || place.category === activeCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (place.highlight && place.highlight.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [places, activeCategory, searchQuery]);

  // Generate Google Maps URL
  const getGoogleMapsUrl = (place) => {
    const query = `${place.name} HUST Hanoi`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  };

  // Generate invitation message in English
  const getInviteMessage = (place) => {
    if (!place) return '';
    const mainTag = place.tags?.[0] ? place.tags[0].toLowerCase() : 'good food & quiet study';
    return `Hi there! I'm planning to head over to ${place.name} (${place.address}) near HUST for some ${mainTag}. Would you like to come along? ☕🎉`;
  };

  // Copy invitation message to clipboard
  const handleCopyInvite = (place) => {
    const text = getInviteMessage(place);
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      toast.success('Copied invitation to clipboard! Ready to paste into chat.', {
        icon: '📋'
      });
    } else {
      toast.success('Invitation ready!');
    }
  };

  // Navigate to Hangouts tab with prefilled information
  const handleOpenHangouts = (place) => {
    setSelectedPlaceForInvite(null);
    if (onNavigateToHangouts) {
      onNavigateToHangouts(place);
    } else {
      toast.success(`Opening Hangouts with ${place.name}!`);
    }
  };

  // Handle "+ Suggest a Place" form submission
  const handleSubmitSuggest = async (e) => {
    e.preventDefault();

    if (!suggestName.trim()) {
      toast.error('Please enter the place name!');
      return;
    }
    if (!suggestAddress.trim()) {
      toast.error('Please enter the address!');
      return;
    }
    if (!suggestComments.trim()) {
      toast.error('Please tell us why you recommend this spot!');
      return;
    }

    let resolvedCategory = suggestCategory;
    if (suggestCategory === 'Other') {
      resolvedCategory = suggestCustomCategory.trim() || 'Other Spot';
    }

    const newPlace = {
      id: `place-user-${Date.now()}`,
      name: suggestName.trim(),
      category: resolvedCategory,
      address: suggestAddress.trim(),
      price: suggestPrice.trim() || 'Budget-friendly',
      highlight: suggestComments.trim(),
      distance: 'Near HUST campus',
      tags: [resolvedCategory.replace(/^[^\w]+/, '').trim() || 'Student Spot'],
      icon: getCategoryIcon(resolvedCategory),
      rating: 5.0,
      isUserSuggested: true,
      created_at: new Date().toISOString()
    };

    setIsSubmitting(true);

    // 1. Immediately update React state at the very top
    setPlaces((prev) => [
      newPlace,
      ...prev.filter((p) => p.name.toLowerCase() !== newPlace.name.toLowerCase())
    ]);

    // 2. Persist to LocalStorage so F5 reload keeps it
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
      const updated = [
        newPlace,
        ...existing.filter((p) => p.name.toLowerCase() !== newPlace.name.toLowerCase())
      ];
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // LocalStorage error fallback
    }

    // 3. Save to Supabase 'guide_places' if table exists
    try {
      await supabase.from('guide_places').insert([newPlace]);
    } catch {
      // Non-blocking fallback
    }

    setIsSubmitting(false);
    toast.success('Place added successfully! Thanks for sharing.');

    // Reset inputs and close modal
    setSuggestName('');
    setSuggestCategory('☕ Quiet Cafes');
    setSuggestCustomCategory('');
    setSuggestAddress('');
    setSuggestPrice('');
    setSuggestComments('');
    setIsSuggestModalOpen(false);
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-200/80 p-5 sm:p-6 flex flex-col h-full font-sans">
      {/* 1. Header: Title, Subtitle, Badges & "Suggest a Place" Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">📍</span>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              {t('HUST Student Guide')}
            </h2>
            <span className="bg-red-50 text-red-700 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-red-100 hidden sm:inline-block">
              {t('Around Campus')}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {t('Best places to study & hang out near campus')}
          </p>
        </div>

        {/* Header Right Actions: Suggest Button & Counter */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setIsSuggestModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-semibold shadow-sm shadow-red-200 transition cursor-pointer"
          >
            <span className="text-sm font-bold leading-none">+</span>
            <span>{t('Suggest a Place')}</span>
          </button>

          <span className="text-xs text-gray-400 font-medium hidden md:inline">
            Showing <strong className="text-gray-700">{filteredPlaces.length}</strong> places
          </span>
        </div>
      </div>

      {/* 2. Filter Pills & Quick Search Input */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 py-3 border-b border-gray-100">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {availableCategories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-red-600 text-white shadow-sm shadow-red-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-48 shrink-0">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Search places, food, spots...')}
            className="w-full pl-7 pr-6 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:border-red-500 focus:bg-white transition"
          />
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
            🔍
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-[10px] cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 3. Places List */}
      <div className="space-y-3 mt-3 overflow-y-auto max-h-[620px] pr-1">
        {filteredPlaces.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <span className="text-2xl">🔍</span>
            <p className="text-xs text-gray-500 mt-2 font-medium">
              No places found matching your search or category.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="mt-3 text-xs text-red-600 hover:text-red-700 font-semibold underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filteredPlaces.map((place) => {
            const badgeStyle = getBadgeStyle(place.category);
            const mapsUrl = getGoogleMapsUrl(place);

            return (
              <div
                key={place.id}
                className="group bg-white rounded-2xl border border-gray-200/90 hover:border-red-300 p-4 transition-all duration-200 hover:shadow-md flex flex-col gap-2.5 relative"
              >
                {/* Place Name & Category Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg" role="img" aria-label="place-icon">
                      {place.icon || '📍'}
                    </span>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm group-hover:text-red-700 transition-colors">
                        {place.name}
                      </h3>
                      {place.isUserSuggested && (
                        <span className="text-[10px] text-emerald-600 font-medium">
                          ✦ Student Contributed
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${badgeStyle}`}
                  >
                    {place.category}
                  </span>
                </div>

                {/* Address & Walking Distance */}
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <svg
                    className="w-3.5 h-3.5 text-gray-400 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span className="truncate">{place.address}</span>
                  {place.distance && (
                    <span className="text-[11px] text-gray-400 shrink-0 font-medium">
                      • {place.distance}
                    </span>
                  )}
                </div>

                {/* Highlight / Review Note */}
                <p className="text-xs text-gray-600 bg-gray-50/90 rounded-xl p-2.5 border border-gray-100 leading-relaxed">
                  {place.highlight}
                </p>

                {/* Bottom Row: Price Range & Action Buttons */}
                <div className="flex flex-wrap items-center justify-between pt-1 gap-2 border-t border-gray-100">
                  {/* Price */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-gray-400 font-medium">Price:</span>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-lg">
                      {place.price}
                    </span>
                  </div>

                  {/* Actions: "View on Map" & "Invite a peer" */}
                  <div className="flex items-center gap-2">
                    {/* 📍 View on Map */}
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 text-xs font-semibold transition-all duration-150 active:scale-95 cursor-pointer shadow-xs"
                      title="Open directions in Google Maps"
                    >
                      <span>📍</span>
                      <span>View on Map</span>
                    </a>

                    {/* 🤝 Invite a peer */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlaceForInvite(place)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-700 hover:bg-red-600 hover:text-white border border-red-200 text-xs font-semibold transition-all duration-150 active:scale-95 cursor-pointer shadow-sm shadow-red-100"
                    >
                      <span>🤝</span>
                      <span>Invite a peer</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. Tips for HUSTers */}
      <div className="mt-4 pt-3 border-t border-gray-100 flex items-start gap-2 text-[11px] text-gray-500 bg-red-50/50 p-2.5 rounded-xl border border-red-100">
        <span className="text-sm">💡</span>
        <p className="leading-snug">
          <strong className="text-red-800">Pro-tip for HUSTers:</strong> Lunch rush around Le Thanh Nghi is between 11:30 AM - 12:30 PM. For quiet study with AC and power sockets, Ta Quang Buu Library (4th Floor) is the top choice!
        </p>
      </div>

      {/* 5. Modal: "+ Suggest a Place" */}
      {isSuggestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">✨</span>
                <div>
                  <h3 className="text-base font-bold text-gray-900 leading-tight">
                    Suggest a Place around HUST
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Share your favorite cafe, eatery, or study spot with fellow students
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSuggestModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center text-sm font-semibold transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitSuggest} className="space-y-3.5">
              {/* Place Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Place Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={suggestName}
                  onChange={(e) => setSuggestName(e.target.value)}
                  placeholder="e.g., Aha Cafe Le Thanh Nghi, Bach Khoa Broken Rice..."
                  className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:border-red-500 focus:bg-white transition"
                />
                <span className="text-[10px] text-gray-400 mt-0.5 block">
                  Tip: Keep original Vietnamese name so international peers can easily navigate and ask locals.
                </span>
              </div>

              {/* Category Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={suggestCategory}
                  onChange={(e) => setSuggestCategory(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:border-red-500 focus:bg-white transition cursor-pointer"
                >
                  <option value="☕ Quiet Cafes">☕ Quiet Cafes</option>
                  <option value="🍜 Cheap Eats">🍜 Cheap Eats</option>
                  <option value="🖨️ Printing & Essentials">🖨️ Printing & Essentials</option>
                  <option value="Other">Other (Custom category)</option>
                </select>
              </div>

              {/* Custom Category Input if "Other" is selected */}
              {suggestCategory === 'Other' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Custom Category Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={suggestCustomCategory}
                    onChange={(e) => setSuggestCustomCategory(e.target.value)}
                    placeholder="e.g., 🏸 Sports & Recreation, 📖 Bookstore..."
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>
              )}

              {/* Address */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={suggestAddress}
                  onChange={(e) => setSuggestAddress(e.target.value)}
                  placeholder="e.g., 204 Le Thanh Nghi, Hai Ba Trung, Hanoi"
                  className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:border-red-500 focus:bg-white transition"
                />
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Price Range
                </label>
                <input
                  type="text"
                  value={suggestPrice}
                  onChange={(e) => setSuggestPrice(e.target.value)}
                  placeholder="e.g., 25,000 VND - 45,000 VND or Budget-friendly"
                  className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:border-red-500 focus:bg-white transition"
                />
              </div>

              {/* Comments / Tips */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Any comments? (Why recommend this spot?) <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={suggestComments}
                  onChange={(e) => setSuggestComments(e.target.value)}
                  placeholder="What makes this spot special for HUST students? (e.g., lots of outlets, fast Wi-Fi, friendly owner, hearty lunch portions...)"
                  className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:border-red-500 focus:bg-white transition resize-none"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsSuggestModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-semibold shadow-md shadow-red-200 transition cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                >
                  <span>{isSubmitting ? 'Saving...' : 'Submit Place'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Modal: "Invite a Peer" */}
      {selectedPlaceForInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 relative flex flex-col gap-4">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{selectedPlaceForInvite.icon || '📍'}</span>
                <div>
                  <h3 className="text-base font-bold text-gray-900 leading-tight">
                    Invite a Peer to {selectedPlaceForInvite.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    HUST Student Guide & Hangouts
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPlaceForInvite(null)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center text-sm font-semibold transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Place Details Summary */}
            <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-800">
                  {selectedPlaceForInvite.name}
                </span>
                <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  {selectedPlaceForInvite.price}
                </span>
              </div>
              <p className="text-gray-500">{selectedPlaceForInvite.address}</p>
              <p className="text-gray-600 italic">"{selectedPlaceForInvite.highlight}"</p>
            </div>

            {/* Suggested Invite Message Box */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                💬 Suggested invitation message:
              </label>
              <div className="p-3 bg-red-50/50 rounded-xl border border-red-100 text-xs text-gray-700 leading-relaxed font-sans select-all">
                {getInviteMessage(selectedPlaceForInvite)}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleOpenHangouts(selectedPlaceForInvite)}
                className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 active:scale-98 text-white rounded-xl text-xs font-semibold shadow-md shadow-red-200 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>☕</span>
                <span>Post Hangout on HUSTMATE</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopyInvite(selectedPlaceForInvite)}
                className="w-full py-2.5 px-4 bg-gray-100 hover:bg-gray-200 active:scale-98 text-gray-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>📋</span>
                <span>Copy Message to Clipboard</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
