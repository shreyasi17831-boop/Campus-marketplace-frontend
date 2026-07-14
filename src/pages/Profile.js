import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import './Profile.css';

export default function Profile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    api.get(`/users/${id}`).then(({ data }) => setProfile(data)).catch(console.error);
  }, [id]);

  if (!profile) return <div className="loading-page">Loading...</div>;

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          {profile.user.avatar ? <img src={profile.user.avatar} alt="" className="profile-avatar" /> : <div className="profile-avatar-placeholder">{profile.user.name[0]}</div>}
          <div>
            <h1>{profile.user.name}</h1>
            {profile.user.college && <p className="profile-college">🎓 {profile.user.college}</p>}
            {profile.user.rating > 0 && <p className="profile-rating">⭐ {profile.user.rating} ({profile.user.totalRatings} reviews)</p>}
          </div>
        </div>

        <div className="profile-section">
          <h2>Active Listings ({profile.listings.length})</h2>
          <div className="profile-listings">
            {profile.listings.map((listing) => (
              <Link key={listing._id} to={`/listings/${listing._id}`} className="profile-listing-card">
                <div className="profile-listing-image" style={{ backgroundImage: `url(${listing.images[0]})` }} />
                <div className="profile-listing-info">
                  <h3>{listing.title}</h3>
                  <p className="profile-listing-price">${listing.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {profile.reviews.length > 0 && (
          <div className="profile-section">
            <h2>Reviews ({profile.reviews.length})</h2>
            <div className="reviews-list">
              {profile.reviews.map((review) => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    <div className="review-author">
                      {review.reviewer.avatar ? <img src={review.reviewer.avatar} alt="" /> : <div className="review-avatar">{review.reviewer.name[0]}</div>}
                      <span>{review.reviewer.name}</span>
                    </div>
                    <span className="review-rating">{'⭐'.repeat(review.rating)}</span>
                  </div>
                  {review.comment && <p className="review-comment">{review.comment}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
