import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { formatPrice } from '../utils/currency';
import './Home.css';

export default function Home() {
  const [featuredListings, setFeaturedListings] = useState([]);
  const [stats, setStats] = useState({ users: 0, listings: 0, categories: 8 });

  useEffect(() => {
    api.get('/listings?limit=6&sort=newest').then(({ data }) => setFeaturedListings(data.listings)).catch(() => {});
  }, []);

  const categories = [
    { name: 'Books', icon: 'book-open', color: '#3b82f6' },
    { name: 'Electronics', icon: 'cpu', color: '#8b5cf6' },
    { name: 'Clothing', icon: 'shirt', color: '#ec4899' },
    { name: 'Furniture', icon: 'home', color: '#f59e0b' },
    { name: 'Sports', icon: 'activity', color: '#10b981' },
    { name: 'Stationery', icon: 'edit-3', color: '#06b6d4' },
    { name: 'Food', icon: 'coffee', color: '#ef4444' },
    { name: 'Services', icon: 'tool', color: '#6366f1' },
  ];

  const IconComponent = ({ name }) => {
    const icons = {
      'book-open': <path d="M2 3H8C9.10457 3 10 3.89543 10 5V21C10 20.4477 9.55228 20 9 20H2V3Z M14 3H20C21.1046 3 22 3.89543 22 5V21C22 20.4477 21.5523 20 21 20H14V3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>,
      'cpu': <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="2"/>,
      'shirt': <path d="M15 4V2C15 1.44772 14.5523 1 14 1H10C9.44772 1 9 1.44772 9 2V4L6 7V21C6 21.5523 6.44772 22 7 22H17C17.5523 22 18 21.5523 18 21V7L15 4Z" stroke="currentColor" strokeWidth="2"/>,
      'home': <path d="M3 9L12 2L21 9V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>,
      'activity': <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>,
      'edit-3': <path d="M12 20H21M16.5 3.5C16.8978 3.10218 17.4374 2.87868 18 2.87868C18.5626 2.87868 19.1022 3.10218 19.5 3.5C19.8978 3.89782 20.1213 4.43739 20.1213 5C20.1213 5.56261 19.8978 6.10218 19.5 6.5L7 19L3 20L4 16L16.5 3.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>,
      'coffee': <path d="M18 8H19C20.1046 8 21 8.89543 21 10V12C21 13.1046 20.1046 14 19 14H18V8ZM2 8H18V15C18 16.1046 17.1046 17 16 17H4C2.89543 17 2 16.1046 2 15V8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>,
      'tool': <path d="M14.7 6.3C15.0314 6.63137 15.0314 7.16863 14.7 7.5L11.5 10.7C11.1686 11.0314 10.6314 11.0314 10.3 10.7L9.3 9.7C8.96863 9.36863 8.96863 8.83137 9.3 8.5L12.5 5.3C12.8314 4.96863 13.3686 4.96863 13.7 5.3L14.7 6.3Z" stroke="currentColor" strokeWidth="2"/>
    };
    return <svg width="24" height="24" viewBox="0 0 24 24" fill="none">{icons[name]}</svg>;
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-background">
          <div className="hero-gradient"></div>
          <div className="hero-pattern"></div>
        </div>
        <div className="container hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Your Campus <span className="gradient-text"> Marketplace </span>
            </h1>
            <p className="hero-subtitle">
              Connect with fellow students to buy, sell, and trade. A trusted community marketplace built for campus life.
            </p>
            <div className="hero-actions">
              <Link to="/listings" className="btn-hero-primary hover-lift">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                  <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Browse Listings
              </Link>
              <Link to="/create-listing" className="btn-hero-secondary hover-lift">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                  <line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" strokeWidth="2"/>
                  <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="2"/>
                </svg>
                Start Selling
              </Link>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-value">500+</span>
                <span className="stat-label">Active Users</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">1,200+</span>
                <span className="stat-label">Listings</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">8</span>
                <span className="stat-label">Categories</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-cards">
              <div className="hero-card card-1 hover-lift">
                <div className="card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M2 3H8C9.10457 3 10 3.89543 10 5V21C10 20.4477 9.55228 20 9 20H2V3Z M14 3H20C21.1046 3 22 3.89543 22 5V21C22 20.4477 21.5523 20 21 20H14V3Z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <span>Textbooks</span>
              </div>
              <div className="hero-card card-2 hover-lift">
                <div className="card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <span>Electronics</span>
              </div>
              <div className="hero-card card-3 hover-lift">
                <div className="card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M3 9L12 2L21 9V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9Z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <span>Furniture</span>
              </div>
              <div className="hero-card card-4 hover-lift">
                <div className="card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M15 4V2C15 1.44772 14.5523 1 14 1H10C9.44772 1 9 1.44772 9 2V4L6 7V21C6 21.5523 6.44772 22 7 22H17C17.5523 22 18 21.5523 18 21V7L15 4Z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <span>Fashion</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-subtitle">Find exactly what you're looking for</p>
          </div>
          <div className="categories-grid">
            {categories.map((cat) => (
              <Link key={cat.name} to={`/listings?category=${cat.name}`} className="category-card hover-lift" style={{ '--cat-color': cat.color }}>
                <div className="category-icon">
                  <IconComponent name={cat.icon} />
                </div>
                <span className="category-name">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Latest Listings</h2>
            <Link to="/listings" className="view-all-link">
              View All
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
          </div>
          <div className="listings-grid">
            {featuredListings.map((listing) => (
              <Link key={listing._id} to={`/listings/${listing._id}`} className="listing-card hover-lift">
                <div className="listing-image" style={{ backgroundImage: `url(${listing.images[0]})` }}>
                  <span className="listing-badge">{listing.condition}</span>
                </div>
                <div className="listing-info">
                  <h3 className="listing-title">{listing.title}</h3>
                  <p className="listing-price">{formatPrice(listing.price)}</p>
                  <div className="listing-meta">
                    <span className="listing-seller">
                      {listing.seller?.avatar ? (
                        <img src={listing.seller.avatar} alt="" />
                      ) : (
                        <div className="seller-avatar">{listing.seller?.name?.[0]}</div>
                      )}
                      {listing.seller?.name}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-content">
          <h2>Ready to start trading?</h2>
          <p>Join thousands of students buying and selling on campus.</p>
          <Link to="/login" className="btn-cta hover-lift">Get Started Free</Link>
        </div>
      </section>
    </div>
  );
}
