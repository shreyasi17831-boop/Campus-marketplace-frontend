import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatCurrency } from '../utils/currency';
import api from '../utils/api';
import './Listings.css';

const categories = ['Books', 'Electronics', 'Clothing', 'Furniture', 'Sports', 'Stationery', 'Food', 'Services', 'Other'];
const conditions = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    condition: searchParams.get('condition') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  useEffect(() => {
    fetchListings();
  }, [searchParams]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => val && params.append(key, val));
      const { data } = await api.get(`/listings?${params}`);
      setListings(data.listings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => v && params.set(k, v));
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', condition: '', minPrice: '', maxPrice: '', sort: 'newest' });
    setSearchParams({});
  };

  return (
    <div className="listings-page">
      <div className="container">
        <div className="page-header">
          <h1>Browse Listings</h1>
          <p>Discover great deals from your campus community</p>
        </div>

        <div className="listings-layout">
          <aside className="filters-sidebar">
            <div className="filter-header">
              <h3>Filters</h3>
              <button onClick={clearFilters} className="clear-btn">Clear All</button>
            </div>

            <div className="filter-group">
              <label>Search</label>
              <input
                type="text"
                placeholder="Search listings..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label>Category</label>
              <select value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="filter-group">
              <label>Condition</label>
              <select value={filters.condition} onChange={(e) => updateFilter('condition', e.target.value)}>
                <option value="">Any Condition</option>
                {conditions.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="filter-group">
              <label>Price Range</label>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                />
                <span>-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                />
              </div>
            </div>

            <div className="filter-group">
              <label>Sort By</label>
              <select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </aside>

          <div className="listings-content">
            <div className="results-header">
              <p>{listings.length} listings found</p>
            </div>

            {loading ? (
              <div className="listings-grid">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="listing-card-skeleton">
                    <div className="skeleton" style={{ height: 200 }} />
                    <div style={{ padding: 16 }}>
                      <div className="skeleton" style={{ height: 20, marginBottom: 8 }} />
                      <div className="skeleton" style={{ height: 24, width: '60%' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : listings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z"/>
                  </svg>
                </div>
                <h3>No listings found</h3>
                <p>Try adjusting your filters</p>
              </div>
            ) : (
              <div className="listings-grid">
                {listings.map((listing) => (
                  <Link key={listing._id} to={`/listings/${listing._id}`} className="listing-card">
                    <div className="listing-image" style={{ backgroundImage: `url(${listing.images[0]})` }}>
                      <span className="listing-badge">{listing.condition}</span>
                      {listing.isNegotiable && (
                        <span className="negotiable-badge">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H5.17L4 17.17V4H20V16Z"/>
                          </svg>
                          Negotiable
                        </span>
                      )}
                    </div>
                    <div className="listing-info">
                      <span className="listing-category">{listing.category}</span>
                      <h3 className="listing-title">{listing.title}</h3>
                      <p className="listing-price">{formatCurrency(listing.price)}</p>
                      <div className="listing-meta">
                        <span className="listing-seller">
                          {listing.seller?.avatar
                            ? <img src={listing.seller.avatar} alt="" />
                            : <div className="seller-avatar">{listing.seller?.name?.[0]}</div>
                          }
                          {listing.seller?.name}
                        </span>
                        {listing.seller?.rating > 0 && (
                          <span className="seller-rating">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
                            </svg>
                            {listing.seller.rating}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
