import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket, Star, Moon, Sparkles } from 'lucide-react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Auth() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('xploreUser');
    if (storedUser) {
      navigate('/dashboard');
    }
  }, [navigate]);

  useEffect(() => {
    // Load EmailJS script
    const script1 = document.createElement('script');
    script1.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
    script1.async = true;
    document.body.appendChild(script1);

    script1.onload = () => {
      window.emailjs.init({ publicKey: 'jMNgMQgaUWHDNVGqf' });
    };

    return () => {
      document.body.removeChild(script1);
    };
  }, []);

  const sendWelcomeEmail = async (name, email) => {
    try {
      if (window.emailjs) {
        const templateParams = {
          name: name
        };
        
        await window.emailjs.send(
          'service_hml12nn',
          'template_wqq5h8d',
          templateParams
        );
        console.log('Welcome email sent successfully');
      }
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isSignUp ? `${API}/auth/signup` : `${API}/auth/signin`;
      const body = isSignUp
        ? { name: formData.name, email: formData.email, password: formData.password }
        : { email: formData.email, password: formData.password };

      const response = await axios.post(endpoint, body);
      localStorage.setItem('xploreUser', JSON.stringify(response.data.user));
      
      // Send welcome email for new signups
      if (isSignUp) {
        await sendWelcomeEmail(formData.name, formData.email);
      }
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Star className="absolute top-20 left-10 text-[#FFD166] opacity-60 animate-pulse" size={24} />
        <Star className="absolute top-40 right-20 text-[#A5D8FF] opacity-40 animate-pulse" size={16} />
        <Moon className="absolute bottom-20 left-20 text-[#6DCFF6] opacity-50" size={32} />
        <Sparkles className="absolute top-1/3 right-10 text-[#F4976C] opacity-60 animate-pulse" size={20} />
        <Star className="absolute bottom-40 right-40 text-[#FFD166] opacity-50 animate-pulse" size={20} />
        <Sparkles className="absolute top-60 left-1/4 text-[#A5D8FF] opacity-40 animate-pulse" size={16} />
      </div>

      {/* Auth Card */}
      <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 w-full max-w-md relative z-10">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-br from-[#6DCFF6] to-[#F4976C] rounded-full p-4">
              <Rocket className="text-white" size={48} />
            </div>
          </div>
          <h1 className="font-poppins font-bold text-3xl md:text-4xl text-[#1a1a2e] mb-2">
            xPloreSpace
          </h1>
          <p className="font-inter text-sm text-[#6B7280]">
            Start your cosmic learning adventure!
          </p>
        </div>

        {/* Toggle Buttons */}
        <div className="flex bg-[#F3F4F6] rounded-full p-1 mb-6">
          <button
            onClick={() => { setIsSignUp(true); setError(''); }}
            className={`flex-1 py-3 rounded-full font-inter font-semibold text-sm duration-200 ${
              isSignUp
                ? 'bg-gradient-to-r from-[#6DCFF6] to-[#F4976C] text-white shadow-md'
                : 'text-[#6B7280]'
            }`}
          >
            Sign Up
          </button>
          <button
            onClick={() => { setIsSignUp(false); setError(''); }}
            className={`flex-1 py-3 rounded-full font-inter font-semibold text-sm duration-200 ${
              !isSignUp
                ? 'bg-gradient-to-r from-[#6DCFF6] to-[#F4976C] text-white shadow-md'
                : 'text-[#6B7280]'
            }`}
          >
            Sign In
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block font-inter font-medium text-sm text-[#374151] mb-2">Your Name</label>
              <input
                type="text"
                required
                data-testid="signup-name-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] bg-white text-[#1F2937] font-inter text-base focus:outline-none focus:ring-2 focus:ring-[#6DCFF6] transition-all"
                placeholder="Enter your name"
              />
            </div>
          )}

          <div>
            <label className="block font-inter font-medium text-sm text-[#374151] mb-2">Email Address</label>
            <input
              type="email"
              required
              data-testid="auth-email-input"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] bg-white text-[#1F2937] font-inter text-base focus:outline-none focus:ring-2 focus:ring-[#6DCFF6] transition-all"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block font-inter font-medium text-sm text-[#374151] mb-2">Password</label>
            <input
              type="password"
              required
              data-testid="auth-password-input"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] bg-white text-[#1F2937] font-inter text-base focus:outline-none focus:ring-2 focus:ring-[#6DCFF6] transition-all"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl font-inter text-sm animate-shake" data-testid="auth-error-message">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid="auth-submit-button"
            className="w-full bg-gradient-to-r from-[#6DCFF6] to-[#F4976C] text-white font-poppins font-bold text-lg py-4 rounded-xl hover:shadow-lg hover:scale-105 active:scale-95 duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Loading...' : isSignUp ? 'Start My Journey 🚀' : 'Launch to Space 🌟'}
          </button>
        </form>

        {/* Footer Text */}
        <p className="text-center text-xs text-[#6B7280] mt-6 font-inter">
          A safe space for young explorers aged 4-14 years
        </p>
        <p className="text-center text-xs text-[#6B7280] mt-2 font-inter">
          Contact: <a href="mailto:info.xplorespace@gmail.com" className="text-[#6DCFF6] hover:underline">info.xplorespace@gmail.com</a>
        </p>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
