import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { formatCurrency } from '../utils/currency';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import './ListingDetail.css';

// Image Modal Component
const ImageModal = ({ images, currentIndex, onClose, onNext, onPrev }) => {
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [onClose, onNext, onPrev]);

  return (
    <div className="image-modal-overlay" onClick={onClose}>
      <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img src={images[currentIndex]} alt="" className="modal-image" />
        {images.length > 1 && (
          <>
            <button className="modal-nav modal-prev" onClick={onPrev}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button className="modal-nav modal-next" onClick={onNext}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <div className="modal-counter">
              {currentIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      const { data } = await api.get(`/listings/${id}`);
      setListing(data);
      if (user) setIsSaved(user.wishlist?.includes(id));
    } catch (err) {
      toast.error('Listing not found');
      navigate('/listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!token) return navigate('/login');
    try {
      await api.post(`/listings/${id}/wishlist`);
      setIsSaved(!isSaved);
      toast.success(isSaved ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (err) {
      toast.error('Failed to update wishlist');
    }
  };

  const handleChat = async () => {
    if (!token) return navigate('/login');
    try {
      const { data } = await api.post(`/chats/listing/${id}`);
      navigate(`/chat/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start chat');
    }
  };

  const openImageModal = (index) => {
    setCurrentImage(index);
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
  };

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % listing.images.length);
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + listing.images.length) % listing.images.length);
  };

  if (loading) return <div className="loading-page">Loading...</div>;
  if (!listing) return null;

  const isOwner = user?._id === listing.seller._id;

  return (
    <div className="listing-detail-page">
      <div className="container">
        <button onClick={() => navigate(-1)} className="back-btn">← Back</button>

        <div className="listing-detail-grid">
          <div className="listing-images-section">
            <div 
              className="main-image" 
              style={{ backgroundImage: `url(${listing.images[currentImage]})` }}
              onClick={() => openImageModal(currentImage)}
            >
              <div className="zoom-indicator">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                  <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="11" y1="8" x2="11" y2="14" stroke="currentColor" strokeWidth="2"/>
                  <line x1="8" y1="11" x2="14" y2="11" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </div>
            </div>
            {listing.images.length > 1 && (
              <div className="image-thumbnails">
                {listing.images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`thumbnail ${idx === currentImage ? 'active' : ''}`}
                    style={{ backgroundImage: `url(${img})` }}
                    onClick={() => setCurrentImage(idx)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="listing-details-section">
            <div className="listing-header">
              <div>
                <span className="category-badge">{listing.category}</span>
                <h1 className="listing-title">{listing.title}</h1>
                <p className="listing-posted">Posted {formatDistanceToNow(new Date(listing.createdAt))} ago</p>
              </div>
              <button onClick={handleSave} className={`save-btn ${isSaved ? 'saved' : ''}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61A5.5 5.5 0 0 0 12 4.61A5.5 5.5 0 0 0 3.16 4.61C1.73 6.04 1.73 8.32 3.16 9.75L12 18.59L20.84 9.75C22.27 8.32 22.27 6.04 20.84 4.61Z"/>
                </svg>
              </button>
            </div>

            <div className="price-section">
              <h2 className="price">{formatCurrency(listing.price)}</h2>
              {listing.isNegotiable && (
                <span className="negotiable-tag">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H5.17L4 17.17V4H20V16Z"/>
                  </svg>
                  Negotiable
                </span>
              )}
            </div>

            <div className="condition-section">
              <span className="label">Condition:</span>
              <span className="value">{listing.condition}</span>
            </div>

            <div className="description-section">
              <h3>Description</h3>
              <p>{listing.description}</p>
            </div>

            {listing.tags?.length > 0 && (
              <div className="tags-section">
                {listing.tags.map((tag, idx) => <span key={idx} className="tag">#{tag}</span>)}
              </div>
            )}

            <div className="seller-section">
              <Link to={`/profile/${listing.seller._id}`} className="seller-info">
                {listing.seller.avatar
                  ? <img src={listing.seller.avatar} alt={listing.seller.name} className="seller-avatar" />
                  : <div className="seller-avatar-placeholder">{listing.seller.name[0]}</div>
                }
                <div>
                  <p className="seller-name">{listing.seller.name}</p>
                  {listing.seller.rating > 0 && (
                    <p className="seller-rating">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
                      </svg>
                      {listing.seller.rating} ({listing.seller.totalRatings} reviews)
                    </p>
                  )}
                  {listing.seller.college && (
                    <p className="seller-college">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18ZM12 3L1 9L12 15L21 11.09V17H23V9L12 3Z"/>
                      </svg>
                      {listing.seller.college}
                    </p>
                  )}
                </div>
              </Link>
            </div>

            <div className="action-buttons">
              {isOwner ? (
                <Link to={`/listings/${id}/edit`} className="btn-primary">Edit Listing</Link>
              ) : (
                <button onClick={handleChat} className="btn-primary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H5.17L4 17.17V4H20V16Z"/>
                  </svg>
                  Chat with Seller
                </button>
              )}
            </div>
          </div>
        </div>

        {showImageModal && (
          <ImageModal
            images={listing.images}
            currentIndex={currentImage}
            onClose={closeImageModal}
            onNext={nextImage}
            onPrev={prevImage}
          />
        )}
      </div>
    </div>
  );
}
