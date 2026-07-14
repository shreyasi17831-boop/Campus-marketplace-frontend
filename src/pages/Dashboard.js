import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { formatCurrency } from '../utils/currency';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Dashboard.css';

export default function Dashboard() {
  const { user, updateUser } = useAuthStore();
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({ active: 0, sold: 0, views: 0 });
  const [switchingRole, setSwitchingRole] = useState(false);

  useEffect(() => {
    if (user?.role === 'seller') {
      fetchMyListings();
    }
  }, [user?.role]);

  const fetchMyListings = async () => {
    try {
      const { data } = await api.get('/listings/my');
      setListings(data);
      setStats({
        active: data.filter((l) => l.status === 'active').length,
        sold: data.filter((l) => l.status === 'sold').length,
        views: data.reduce((sum, l) => sum + l.views, 0),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleRoleSwitch = async (newRole) => {
    setSwitchingRole(true);
    try {
      await api.put('/auth/role', { role: newRole });
      updateUser({ role: newRole });
      toast.success(`Switched to ${newRole} mode!`);
      if (newRole === 'seller') {
        fetchMyListings();
      }
    } catch (err) {
      toast.error('Failed to switch role');
    } finally {
      setSwitchingRole(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>My Dashboard</h1>
            <p className="dashboard-subtitle">Welcome back, {user?.name}!</p>
          </div>
          <div className="dashboard-actions">
            {user?.role === 'buyer' ? (
              <button onClick={() => handleRoleSwitch('seller')} disabled={switchingRole} className="btn-switch-role">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z"/>
                </svg>
                Become a Seller
              </button>
            ) : (
              <>
                <button onClick={() => handleRoleSwitch('buyer')} disabled={switchingRole} className="btn-switch-role-secondary">
                  Switch to Buyer
                </button>
                <Link to="/create-listing" className="btn-primary">+ New Listing</Link>
              </>
            )}
          </div>
        </div>

        {user?.role === 'buyer' && (
          <div className="buyer-welcome">
            <div className="welcome-card">
              <div className="welcome-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M7 4V2C7 1.45 7.45 1 8 1H16C16.55 1 17 1.45 17 2V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H7ZM9 3V4H15V3H9ZM7 6V19H17V6H7Z"/>
                </svg>
              </div>
              <h2>You're in Buyer Mode</h2>
              <p>Browse listings, save favorites, and chat with sellers.</p>
              <div className="welcome-actions">
                <Link to="/listings" className="btn-primary">Browse Listings</Link>
                <Link to="/wishlist" className="btn-secondary">View Wishlist</Link>
              </div>
              <div className="seller-cta">
                <p>Want to sell items on campus?</p>
                <button onClick={() => handleRoleSwitch('seller')} className="btn-become-seller">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z"/>
                  </svg>
                  Become a Seller
                </button>
              </div>
            </div>
          </div>
        )}

        {user?.role === 'seller' && (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z"/>
                  </svg>
                </div>
                <div>
                  <p className="stat-value">{stats.active}</p>
                  <p className="stat-label">Active Listings</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"/>
                  </svg>
                </div>
                <div>
                  <p className="stat-value">{stats.sold}</p>
                  <p className="stat-label">Sold Items</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12C2.73 16.39 7 19.5 12 19.5S21.27 16.39 23 12C21.27 7.61 17 4.5 12 4.5ZM12 17C9.24 17 7 14.76 7 12S9.24 7 12 7S17 9.24 17 12S14.76 17 12 17ZM12 9C10.34 9 9 10.34 9 12S10.34 15 12 15S15 13.66 15 12S13.66 9 12 9Z"/>
                  </svg>
                </div>
                <div>
                  <p className="stat-value">{stats.views}</p>
                  <p className="stat-label">Total Views</p>
                </div>
              </div>
            </div>

            <div className="dashboard-section">
              <h2>My Listings</h2>
              {listings.length === 0 ? (
                <div className="empty-state">
                  <p>You haven't created any listings yet</p>
                  <Link to="/create-listing" className="btn-primary">Create Your First Listing</Link>
                </div>
              ) : (
                <div className="listings-table">
                  {listings.map((listing) => (
                    <div key={listing._id} className="listing-row">
                      <img src={listing.images[0]} alt="" className="listing-thumb" />
                      <div className="listing-details">
                        <Link to={`/listings/${listing._id}`} className="listing-name">{listing.title}</Link>
                        <p className="listing-meta">{listing.category} • {listing.condition}</p>
                      </div>
                      <div className="listing-price">{formatCurrency(listing.price)}</div>
                      <div className={`listing-status status-${listing.status}`}>{listing.status}</div>
                      <div className="listing-views">{listing.views} views</div>
                      <Link to={`/listings/${listing._id}/edit`} className="btn-edit">Edit</Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
