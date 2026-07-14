import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../utils/currency';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './CreateListing.css';

const categories = ['Books', 'Electronics', 'Clothing', 'Furniture', 'Sports', 'Stationery', 'Food', 'Services', 'Other'];
const conditions = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

// Success Modal Component
const SuccessModal = ({ listing, onCreateAnother, onViewListing, onGoToDashboard }) => {
  return (
    <div className="success-modal-overlay">
      <div className="success-modal-content">
        <div className="success-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h2>Listing Created Successfully!</h2>
        <p>Your item "{listing?.title}" has been posted to the marketplace.</p>
        <div className="listing-preview">
          <img src={listing?.images[0]} alt="" />
          <div>
            <h3>{listing?.title}</h3>
            <p className="price">{formatCurrency(listing?.price)}</p>
          </div>
        </div>
        <div className="success-actions">
          <button onClick={onViewListing} className="btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" strokeWidth="2"/>
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
            </svg>
            View Listing
          </button>
          <button onClick={onCreateAnother} className="btn-secondary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" strokeWidth="2"/>
              <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Create Another
          </button>
          <button onClick={onGoToDashboard} className="btn-tertiary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default function CreateListing() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', price: '', category: 'Books', condition: 'Good',
    isNegotiable: true, tags: '', location: '',
  });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdListing, setCreatedListing] = useState(null);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) return toast.error('Maximum 5 images allowed');
    setImages([...images, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => setPreviews((prev) => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx) => {
    setImages(images.filter((_, i) => i !== idx));
    setPreviews(previews.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length === 0) return toast.error('Add at least one image');
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      images.forEach((img) => formData.append('images', img));
      const { data } = await api.post('/listings', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Listing created successfully!');
      
      // Show success modal with options
      setShowSuccessModal(true);
      setCreatedListing(data.listing);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnother = () => {
    setShowSuccessModal(false);
    setForm({
      title: '', description: '', price: '', category: 'Books', condition: 'Good',
      isNegotiable: true, tags: '', location: '',
    });
    setImages([]);
    setPreviews([]);
    setCreatedListing(null);
  };

  const handleViewListing = () => {
    navigate(`/listings/${createdListing._id}`);
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="create-listing-page">
      <div className="container">
        <button onClick={() => navigate(-1)} className="back-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back
        </button>
        
        <div className="page-header">
          <h1>Create New Listing</h1>
          <p>Fill in the details to list your item</p>
        </div>

        <form onSubmit={handleSubmit} className="listing-form">
          <div className="form-section">
            <h3>Images</h3>
            <div className="image-upload-area">
              <input type="file" id="images" accept="image/*" multiple onChange={handleImageChange} style={{ display: 'none' }} />
              <label htmlFor="images" className="upload-label">
                <div className="upload-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 2L7.17 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4H16.83L15 2H9ZM12 7C15.31 7 18 9.69 18 13S15.31 19 12 19S6 16.31 6 13S8.69 7 12 7ZM12 9C9.79 9 8 10.79 8 13S9.79 17 12 17S16 15.21 16 13S14.21 9 12 9Z"/>
                  </svg>
                </div>
                <span>Click to upload images (max 5)</span>
              </label>
              {previews.length > 0 && (
                <div className="image-previews">
                  {previews.map((src, idx) => (
                    <div key={idx} className="preview-item">
                      <img src={src} alt="" />
                      <button type="button" onClick={() => removeImage(idx)} className="remove-btn">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-section">
            <h3>Basic Information</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Title *</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Price (₹) *</label>
                <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Condition *</label>
                <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                  {conditions.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea rows="5" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </div>
          </div>

          <div className="form-section">
            <h3>Additional Details</h3>
            <div className="form-group">
              <label>Location (optional)</label>
              <input type="text" placeholder="e.g., North Campus, Building A" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Tags (comma-separated, optional)</label>
              <input type="text" placeholder="e.g., textbook, calculus, mint condition" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            </div>
            <div className="form-group checkbox-group">
              <label>
                <input type="checkbox" checked={form.isNegotiable} onChange={(e) => setForm({ ...form, isNegotiable: e.target.checked })} />
                <span>Price is negotiable</span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Creating...' : 'Create Listing'}</button>
          </div>
        </form>

        {showSuccessModal && (
          <SuccessModal
            listing={createdListing}
            onCreateAnother={handleCreateAnother}
            onViewListing={handleViewListing}
            onGoToDashboard={handleGoToDashboard}
          />
        )}
      </div>
    </div>
  );
}
