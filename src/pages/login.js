import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import './login.css'; // Assuming custom CSS

export default function Login({ adminMode = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Simulated JWT Auth Logic
    const mockUser = {
      name: adminMode ? 'Admin User' : 'Pizza Lover',
      email,
      role: adminMode ? 'admin' : 'user'
    };
    login(mockUser, 'mock-jwt-token');
    navigate(adminMode ? '/admin' : '/dashboard');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>{adminMode ? '👨‍💼 Admin Login' : '🍕 User Login'}</h1>
          <p>Enter your credentials to continue</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="pizza@example.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
          </div>
          {!adminMode && (
            <div className="forgot-pass">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>
          )}
          <button type="submit" className="btn-primary auth-btn">Login</button>
        </form>
        {!adminMode ? (
          <p className="auth-footer">New to PizzaHub? <Link to="/register">Register here</Link></p>
        ) : (
          <p className="auth-footer"><Link to="/login">Standard User Login</Link></p>
        )}
      </div>
      <style>{`
        .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg-color); padding: 20px; width: 100%; }
        .auth-card { background: white; padding: 40px; border-radius: 20px; box-shadow: var(--shadow-lg); width: 100%; max-width: 450px; }
        .auth-header { text-align: center; margin-bottom: 30px; }
        .auth-header h1 { margin-bottom: 10px; font-size: 1.8rem; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 600; font-size: 0.9rem; }
        .form-group input { width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 10px; outline: none; transition: 0.3s; }
        .form-group input:focus { border-color: var(--red); }
        .auth-btn { width: 100%; margin-top: 10px; padding: 14px; }
        .auth-footer { text-align: center; margin-top: 25px; font-size: 0.9rem; color: #666; }
        .forgot-pass { text-align: right; margin-bottom: 15px; }
        .forgot-pass a { color: var(--red); font-size: 0.85rem; text-decoration: none; font-weight: 500; }
      `}</style>
    </div>
  );
}