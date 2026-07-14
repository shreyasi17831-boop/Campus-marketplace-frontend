import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/currency';
import api from '../utils/api';
import './Wishlist.css';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get('/listings/wishlist');
      setWishlist(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wishlist-page">
      <div className="container">
        <h1>My Wishlist</h1>
        {loading ? (
          <p>Loading...</p>
        ) : wishlist.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.84 4.61A5.5 5.5 0 0 0 12 4.61A5.5 5.5 0 0 0 3.16 4.61C1.73 6.04 1.73 8.32 3.16 9.75L12 18.59L20.84 9.75C22.27 8.32 22.27 6.04 20.84 4.61Z"/>
              </svg>
            </div>
            <h3>Your wishlist is empty</h3>
            <p>Save items you're interested in to view them here</p>
            <Link to="/listings" className="btn-primary">Browse Listings</Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlist.map((listing) => (
              <Link key={listing._id} to={`/listings/${listing._id}`} className="wishlist-card">
                <div className="wishlist-image" style={{ backgroundImage: `url(${listing.images[0]})` }} />
                <div className="wishlist-info">
                  <h3>{listing.title}</h3>
                  <p className="wishlist-price">{formatCurrency(listing.price)}</p>
                  <p className="wishlist-seller">{listing.seller?.name}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
