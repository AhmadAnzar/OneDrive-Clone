import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuthStore from '../store/authStore';

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuthStore();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  useEffect(() => {
    document.title = 'Sign in - OneDrive';
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    const result = await login(formData);

    if (result.success) {
      toast.success('Login successful!');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Login failed');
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
        alignItems: 'center'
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
          }}>Sign in</h1>
          <p style={{
            fontSize: '15px',
            color: '#666666',
            marginBottom: '28px'
          }}>Use your Microsoft account.</p>

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              name="email"
              placeholder="Email or phone number"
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
              placeholder="Password"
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

            <a href="#" style={{
              color: '#3794ff',
              fontSize: '14px',
              textDecoration: 'none'
            }}>Forgot your username?</a>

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
              {loading ? 'Signing in...' : 'Next'}
            </button>
          </form>

          <p style={{
            marginTop: '30px',
            fontSize: '14px',
            color: '#aaaaaa'
          }}>
            New to Microsoft? <Link to="/register" style={{
              color: '#3794ff',
              textDecoration: 'none'
            }}>Create an account</Link>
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

export default Login;
