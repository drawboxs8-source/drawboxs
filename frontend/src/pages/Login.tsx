import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router';
import { Mail, Lock, LogIn, Eye, EyeOff, Phone } from 'lucide-react';
import Header from '../components/Header';
import GlassCard from '../components/GlassCard';
import GlowButton from '../components/GlowButton';
import { useState } from 'react';
import { API } from '../services/api';
import toast from 'react-hot-toast';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    phone: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await API.post('/auth/login', formData);

      if (typeof res.data === 'string') {
        if (res.data === 'User not found') {
          toast.error('User not registered');
          return;
        }

        if (res.data === 'Wrong password') {
          toast.error('Incorrect password');
          return;
        }
      }

      if (res.data.token) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('role', res.data.user.role);

        if (res.data.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (error) {
      console.log(error);
      toast.error('Login Failed');
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <div className="relative z-10">
                  <h2 className="text-5xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                    Welcome Back!
                  </h2>
                  <p className="text-xl mb-8" style={{ color: 'var(--text-sub)' }}>
                    Continue your journey with Drawboxs and keep earning coins
                  </p>

                  <div className="space-y-4">
                    {[
                      { icon: LogIn, text: 'Secure login' },
                      { icon: Mail, text: 'Account protection' },
                      { icon: Lock, text: 'Data protection' },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                        className="flex items-center gap-3"
                      >
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: 'var(--palette-10)', color: '#ffffff' }}
                        >
                          <item.icon className="w-6 h-6" />
                        </div>
                        <span className="text-lg" style={{ color: 'var(--text-main)' }}>
                          {item.text}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Side - Login Form */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <GlassCard neonBorder className="p-8 md:p-12">
                <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: 'var(--text-main)' }}>
                  Login
                </h1>
                <p className="mb-8" style={{ color: 'var(--text-muted)' }}>
                  Sign in to your Drawboxs account
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        type="text"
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

                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer" style={{ color: 'var(--text-sub)' }}>
                      <input type="checkbox" className="rounded" />
                      <span>Remember me</span>
                    </label>
                    <Link
                      to="/forgot-password"
                      className="hover:underline font-medium"
                      style={{ color: 'var(--palette-10)' }}
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <GlowButton type="submit" variant="primary" className="w-full">
                    Sign In
                  </GlowButton>

                  <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                    Don't have an account?{' '}
                    <Link
                      to="/register"
                      className="font-semibold hover:underline"
                      style={{ color: 'var(--palette-10)' }}
                    >
                      Sign up
                    </Link>
                  </p>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
