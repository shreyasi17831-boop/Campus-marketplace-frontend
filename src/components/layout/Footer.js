import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">🎓 CampusMarket</span>
          <p>The trusted marketplace for campus communities.</p>
        </div>
        <div className="footer-links">
          <div>
            <h4>Marketplace</h4>
            <Link to="/listings">Browse Listings</Link>
            <Link to="/create-listing">Sell an Item</Link>
          </div>
          <div>
            <h4>Account</h4>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/chat">Messages</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 Campus Marketplace. Built for students, by students.</p>
      </div>
    </footer>
  );
}
