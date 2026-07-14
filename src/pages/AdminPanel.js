import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './AdminPanel.css';

export default function AdminPanel() {
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchDashboard();
    fetchUsers();
  }, []);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/admin/dashboard');
      setDashboard(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle`);
      toast.success('User status updated');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update user');
    }
  };

  if (!dashboard) return <div className="loading-page">Loading...</div>;

  return (
    <div className="admin-page">
      <div className="container">
        <h1>Admin Panel</h1>

        <div className="admin-stats">
          <div className="admin-stat-card">
            <span className="admin-stat-icon">👥</span>
            <div>
              <p className="admin-stat-value">{dashboard.totalUsers}</p>
              <p className="admin-stat-label">Total Users</p>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon">📦</span>
            <div>
              <p className="admin-stat-value">{dashboard.totalListings}</p>
              <p className="admin-stat-label">Total Listings</p>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon">✅</span>
            <div>
              <p className="admin-stat-value">{dashboard.activeListings}</p>
              <p className="admin-stat-label">Active Listings</p>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon">💬</span>
            <div>
              <p className="admin-stat-value">{dashboard.totalChats}</p>
              <p className="admin-stat-label">Total Chats</p>
            </div>
          </div>
        </div>

        <div className="admin-section">
          <h2>Users</h2>
          <div className="admin-table">
            {users.map((user) => (
              <div key={user._id} className="admin-table-row">
                <div className="admin-user-info">
                  {user.avatar ? <img src={user.avatar} alt="" /> : <div className="admin-user-avatar">{user.name[0]}</div>}
                  <div>
                    <p className="admin-user-name">{user.name}</p>
                    <p className="admin-user-email">{user.email}</p>
                  </div>
                </div>
                <span className={`admin-role-badge role-${user.role}`}>{user.role}</span>
                <span className={`admin-status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                  {user.isActive ? 'Active' : 'Suspended'}
                </span>
                <button onClick={() => toggleUserStatus(user._id)} className="admin-btn-toggle">
                  {user.isActive ? 'Suspend' : 'Activate'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
