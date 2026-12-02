import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { Lock, User, Phone } from 'lucide-react';
import Header from '../components/Header';
import GlassCard from '../components/GlassCard';
import GlowButton from '../components/GlowButton';
import { useState } from 'react';
import { API } from "../services/api";
import { Eye, EyeOff } from "lucide-react";



export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    password: "",
    referralCode: new URLSearchParams(window.location.search).get("ref") || ""
  });
  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/register", formData);

      if (res.data && res.data.token) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.user?.role || "user");
        toast.success("Account created successfully! Welcome to Drawboxs.");
        navigate("/dashboard");
      } else {
        toast.success("Account created! Please log in.");
        navigate("/login");
      }
    } catch (error: any) {
      console.log(error);
      const msg = error.response?.data?.message || "Registration Failed";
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
                <h1 className="text-3xl md:text-4xl font-bold mb-2">Create Account</h1>
                <p className="text-slate-600 dark:text-slate-400 mb-8">
                  Join Drawboxs and start earning coins today
                </p>

                
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Social Signup */}

                    {/* Name */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="text"
                          name="name"
                          onChange={handleChange}
                          placeholder="Enter your Name"
                          className="w-full pl-12 pr-4 py-3 rounded-2xl backdrop-blur-xl bg-white/60 dark:bg-slate-800/60 border border-white/20 dark:border-slate-700/50"
                        />

                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="tel"
                          name="phone"
                          onChange={handleChange}
                          className="w-full pl-12 pr-4 py-3 rounded-2xl backdrop-blur-xl bg-white/60 dark:bg-slate-800/60 border border-white/20 dark:border-slate-700/50 focus:ring-2 focus:ring-cyan-500 dark:focus:ring-violet-500 outline-none transition-all"
                          required
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Password
                      </label>

                      <div className="flex items-center w-full rounded-2xl backdrop-blur-xl bg-white/60 dark:bg-slate-800/60 border border-white/20 dark:border-slate-700/50 focus-within:ring-2 focus-within:ring-cyan-500 dark:focus-within:ring-violet-500 transition-all overflow-hidden">
                        
                        {/* LOCK ICON */}
                        <div className="pl-4 shrink-0 text-slate-400 flex items-center justify-center">
                          <Lock className="w-5 h-5 shrink-0" />
                        </div>

                        {/* PASSWORD INPUT */}
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          onChange={handleChange}
                          placeholder="••••••••"
                          className="w-full pl-3 py-3 bg-transparent outline-none [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden"
                          required
                        />

                        {/* EYE ICON */}
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="px-4 h-full shrink-0 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-cyan-500 dark:hover:text-violet-400 transition-colors outline-none"
                        >
                          {showPassword ? (
                            <EyeOff className="w-5 h-5 shrink-0" />
                          ) : (
                            <Eye className="w-5 h-5 shrink-0" />
                          )}
                        </button>

                      </div>
                    </div>

                    {/* Referral Code (Optional) */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Referral Code (Optional)
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="text"
                          name="referralCode"
                          onChange={handleChange}
                          value={formData.referralCode}
                          placeholder="Referral Code (if you have one)"
                          className="w-full pl-12 pr-4 py-3 rounded-2xl backdrop-blur-xl bg-white/60 dark:bg-slate-800/60 border border-white/20 dark:border-slate-700/50 focus:ring-2 focus:ring-cyan-500 dark:focus:ring-violet-500 outline-none transition-all"
                        />
                      </div>
                    </div>


                    <label className="flex items-start gap-2 cursor-pointer text-sm">
                      <input type="checkbox" className="mt-1 rounded" required />
                      <span className="text-slate-600 dark:text-slate-400">
                        I agree to the Terms of Service and Privacy Policy
                      </span>
                    </label>

                    <GlowButton type="submit" variant="primary" className="w-full">
                      Create Account
                    </GlowButton>

                    <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                      Already have an account?{' '}
                      <Link to="/login" className="text-cyan-600 dark:text-violet-400 font-semibold hover:underline">
                        Sign in
                      </Link>
                    </p>
                  </form>
              </GlassCard>
            </motion.div>

            {/* Right Side - Illustration */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <motion.div
                  className="absolute top-0 right-0 w-64 h-64 rounded-full bg-gradient-to-br from-purple-400/30 to-pink-600/30 blur-3xl"
                  animate={{
                    scale: [1, 1.2, 1],
                    rotate: [360, 180, 0],
                  }}
                  transition={{ duration: 10, repeat: Infinity }}
                />
                <div className="relative z-10">
                  <h2 className="text-5xl font-bold mb-6">Start Your Journey</h2>
                  <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">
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
                          <div className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-violet-600 dark:from-cyan-400 dark:to-violet-400 bg-clip-text text-transparent mb-2">
                            {stat.value}
                          </div>
                          <div className="text-slate-600 dark:text-slate-400">{stat.label}</div>
                        </GlassCard>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
