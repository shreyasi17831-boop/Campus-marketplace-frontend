import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { initSocket } from '../utils/socket';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('buyer');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [devOTP, setDevOTP] = useState(null); // shown when email fails in dev

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Email is required');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/request-otp', { email, name, role });
      // If email failed, backend sends devOTP for testing
      if (data.devOTP) {
        setDevOTP(data.devOTP);
        toast('Email unavailable — OTP shown below for testing', { icon: '⚠️' });
      } else {
        toast.success(data.message);
      }
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) return toast.error('Enter valid 6-digit OTP');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otp });
      setAuth(data.user, data.token);
      initSocket(data.token);
      toast.success('Welcome to Campus Marketplace!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="brand-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                <path d="M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18ZM12 3L1 9L12 15L21 11.09V17H23V9L12 3Z"/>
              </svg>
            </div>
            <h1>Campus Marketplace</h1>
            <p>{step === 1 ? 'Sign in or create an account' : 'Enter the OTP sent to your email'}</p>
          </div>

          {step === 1 ? (
            <form onSubmit={handleRequestOTP} className="login-form">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>I want to</label>
                <div className="role-selector">
                  <button
                    type="button"
                    className={`role-btn ${role === 'buyer' ? 'active' : ''}`}
                    onClick={() => setRole('buyer')}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M7 4V2C7 1.45 7.45 1 8 1H16C16.55 1 17 1.45 17 2V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H7ZM9 3V4H15V3H9ZM7 6V19H17V6H7Z"/>
                    </svg>
                    Buy Items
                  </button>
                  <button
                    type="button"
                    className={`role-btn ${role === 'seller' ? 'active' : ''}`}
                    onClick={() => setRole('seller')}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z"/>
                    </svg>
                    Sell Items
                  </button>
                </div>
              </div>
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="login-form">
              <div className="form-group">
                <label>Enter 6-Digit OTP</label>
                <input
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="otp-input"
                  required
                />
                <p className="form-hint">Check your email: {email}</p>
              </div>

              {/* Dev fallback: show OTP on screen when email is unavailable */}
              {devOTP && (
                <div className="dev-otp-banner">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12S6.48 22 12 22S22 17.52 22 12S17.52 2 12 2ZM13 17H11V11H13V17ZM13 9H11V7H13V9Z"/>
                  </svg>
                  <div>
                    <p>Email blocked by network. Your OTP is:</p>
                    <span
                      className="dev-otp-code"
                      onClick={() => setOtp(devOTP)}
                      title="Click to auto-fill"
                    >
                      {devOTP}
                    </span>
                    <p className="dev-otp-hint">Click the code to auto-fill</p>
                  </div>
                </div>
              )}
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
              <button type="button" className="btn-back" onClick={() => setStep(1)}>
                ← Back
              </button>
            </form>
          )}
        </div>

        <div className="login-illustration">
          <div className="illustration-content">
            <h2>Join Your Campus Community</h2>
            <ul className="feature-list">
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"/>
                </svg>
                Secure OTP-based authentication
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"/>
                </svg>
                Buy & sell with verified students
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"/>
                </svg>
                Real-time chat with sellers
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"/>
                </svg>
                Safe & trusted marketplace
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
