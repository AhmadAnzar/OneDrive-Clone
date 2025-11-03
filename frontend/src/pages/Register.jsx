import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuthStore from '../store/authStore';

function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuthStore();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    document.title = 'Sign up - OneDrive';
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
    });

    if (result.success) {
      toast.success('Registration successful!');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Registration failed');
    }
  };

  return (
    <div style={{
      height: '100vh',
      backgroundColor: '#f5f5f5',
      color: '#333',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      fontFamily: '"Segoe UI", Arial, sans-serif'
    }}>
      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px 0'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          width: '440px',
          padding: '48px 56px'
        }}>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg"
            alt="Microsoft Logo"
            style={{ height: '28px', marginBottom: '28px' }}
          />
          <h1 style={{
            fontSize: '28px',
            fontWeight: 600,
            marginBottom: '8px',
            color: '#1a1a1a'
          }}>Create account</h1>
          <p style={{
            fontSize: '15px',
            color: '#666666',
            marginBottom: '28px'
          }}>Set up your Microsoft account.</p>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Full name"
              value={formData.name}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #8a8a8a',
                borderRadius: '2px',
                fontSize: '15px',
                backgroundColor: 'transparent',
                color: '#ffffff',
                marginBottom: '14px',
                transition: 'border-color 0.2s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#0067b8'}
              onBlur={(e) => e.target.style.borderColor = '#8a8a8a'}
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #8a8a8a',
                borderRadius: '2px',
                fontSize: '15px',
                backgroundColor: 'transparent',
                color: '#ffffff',
                marginBottom: '14px',
                transition: 'border-color 0.2s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#0067b8'}
              onBlur={(e) => e.target.style.borderColor = '#8a8a8a'}
            />

            <input
              type="password"
              name="password"
              placeholder="Create password"
              value={formData.password}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #8a8a8a',
                borderRadius: '2px',
                fontSize: '15px',
                backgroundColor: 'transparent',
                color: '#ffffff',
                marginBottom: '14px',
                transition: 'border-color 0.2s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#0067b8'}
              onBlur={(e) => e.target.style.borderColor = '#8a8a8a'}
            />

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #8a8a8a',
                borderRadius: '2px',
                fontSize: '15px',
                backgroundColor: 'transparent',
                color: '#ffffff',
                marginBottom: '14px',
                transition: 'border-color 0.2s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#0067b8'}
              onBlur={(e) => e.target.style.borderColor = '#8a8a8a'}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                marginTop: '20px',
                backgroundColor: loading ? '#005ca6' : '#0067b8',
                color: 'white',
                border: 'none',
                padding: '11px 0',
                borderRadius: '2px',
                fontSize: '15px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s ease',
                opacity: loading ? 0.7 : 1
              }}
              onMouseEnter={(e) => {
                if (!loading) e.target.style.backgroundColor = '#005ca6';
              }}
              onMouseLeave={(e) => {
                if (!loading) e.target.style.backgroundColor = '#0067b8';
              }}
            >
              {loading ? 'Creating account...' : 'Next'}
            </button>
          </form>

          <p style={{
            marginTop: '30px',
            fontSize: '14px',
            color: '#aaaaaa'
          }}>
            Have an account? <Link to="/login" style={{
              color: '#3794ff',
              textDecoration: 'none'
            }}>Sign in</Link>
          </p>
        </div>
      </div>

      <footer style={{
        textAlign: 'center',
        padding: '16px 0',
        fontSize: '13px',
        color: '#bbbbbb'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '24px',
          marginBottom: '4px',
          flexWrap: 'wrap'
        }}>
          <a href="#" style={{ color: '#cccccc', textDecoration: 'none' }}>Help and feedback</a>
          <a href="#" style={{ color: '#cccccc', textDecoration: 'none' }}>Terms of use</a>
          <a href="#" style={{ color: '#cccccc', textDecoration: 'none' }}>Privacy and cookies</a>
        </div>
        <p style={{
          fontSize: '12px',
          color: '#999999'
        }}>
          Use private browsing if this is not your device. <a href="#" style={{
            color: '#3794ff',
            textDecoration: 'none'
          }}>Learn more</a>
        </p>
      </footer>
    </div>
  );
}

export default Register;
