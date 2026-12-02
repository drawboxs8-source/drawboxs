import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { Lock, User, Phone, Eye, EyeOff } from 'lucide-react';
import Header from '../components/Header';
import GlassCard from '../components/GlassCard';
import GlowButton from '../components/GlowButton';
import { useState } from 'react';
import { API } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    referralCode: new URLSearchParams(window.location.search).get('ref') || '',
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await API.post('/auth/register', formData);

      if (res.data && res.data.token) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('role', res.data.user?.role || 'user');
        toast.success('Account created successfully! Welcome to Drawboxs.');
        navigate('/dashboard');
      } else {
        toast.success('Account created! Please log in.');
        navigate('/login');
      }
    } catch (error: any) {
      console.log(error);
      const msg = error.response?.data?.message || 'Registration Failed';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Form */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <GlassCard neonBorder className="p-8 md:p-12">
                <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: 'var(--text-main)' }}>
                  Create Account
                </h1>
                <p className="mb-8" style={{ color: 'var(--text-muted)' }}>
                  Join Drawboxs and start earning coins today
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                      Full Name
                    </label>
                    <div className="relative">
                      <User
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        type="text"
                        name="name"
                        onChange={handleChange}
                        placeholder="Enter your Name"
                        className="w-full pl-12 pr-4 py-3 rounded-2xl palette-input"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        type="tel"
                        name="phone"
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                        className="w-full pl-12 pr-4 py-3 rounded-2xl palette-input"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full pl-12 py-3 rounded-2xl palette-input [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden"
                        style={{ paddingRight: '3rem' }}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute top-1/2 -translate-y-1/2 p-1 flex items-center justify-center outline-none cursor-pointer"
                        style={{ right: '0.75rem', color: 'var(--text-sub)' }}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5 shrink-0" />
                        ) : (
                          <Eye className="w-5 h-5 shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                      Referral Code (Optional)
                    </label>
                    <div className="relative">
                      <User
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        type="text"
                        name="referralCode"
                        onChange={handleChange}
                        value={formData.referralCode}
                        placeholder="Referral Code (if you have one)"
                        className="w-full pl-12 pr-4 py-3 rounded-2xl palette-input"
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-2 cursor-pointer text-sm">
                    <input type="checkbox" className="mt-1 rounded" required />
                    <span style={{ color: 'var(--text-sub)' }}>
                      I agree to the Terms of Service and Privacy Policy
                    </span>
                  </label>

                  <GlowButton type="submit" variant="primary" className="w-full">
                    Create Account
                  </GlowButton>

                  <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      className="font-semibold hover:underline"
                      style={{ color: 'var(--palette-10)' }}
                    >
                      Sign in
                    </Link>
                  </p>
                </form>
              </GlassCard>
            </motion.div>

            {/* Right Side */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="hidden lg:block"
            >
              <div className="relative z-10">
                <h2 className="text-5xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                  Start Your Journey
                </h2>
                <p className="text-xl mb-8" style={{ color: 'var(--text-sub)' }}>
                  Join thousands of users earning daily with Drawboxs
                </p>

                <div className="space-y-6">
                  {[
                    { value: '50,000+', label: 'Active Users' },
                    { value: '₹10L+', label: 'Paid to Users' },
                    { value: '1M+', label: 'Bills Uploaded' },
                  ].map((stat, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + i * 0.1 }}
                    >
                      <GlassCard className="p-6">
                        <div className="text-3xl font-bold mb-2" style={{ color: 'var(--palette-10)' }}>
                          {stat.value}
                        </div>
                        <div style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
                      </GlassCard>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
