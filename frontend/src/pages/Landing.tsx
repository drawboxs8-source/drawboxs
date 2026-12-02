import { motion } from 'motion/react';
import { Link } from 'react-router';
import {
  Upload,
  Ticket,
  Coins,
  Wallet,
  ShieldCheck,
  Zap,
  TrendingUp,
  ChevronDown,
  CheckCircle,
  Mail,
  MapPin,
  Phone,
  Send,
  Receipt,
  ArrowRight,
  CreditCard,
} from 'lucide-react';
import Header from '../components/Header';
import GlassCard from '../components/GlassCard';
import GlowButton from '../components/GlowButton';
import LiquidChrome from '../components/LiquidChrome';
import { useTheme } from '../context/ThemeContext';
import { useState, FormEvent } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API } from '../services/api';

export default function Landing() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const [contactData, setContactData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sendingMessage, setSendingMessage] = useState(false);

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactData.name || !contactData.email || !contactData.message) {
      toast.error('Please fill in the required fields');
      return;
    }

    setSendingMessage(true);
    const toastId = toast.loading('Sending message...');
    try {
      await API.post('/contact/submit', contactData);
      toast.dismiss(toastId);
      toast.success('Message sent successfully!');
      setContactData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.dismiss(toastId);
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || 'Failed to send message. Please try again later.'
        : 'Failed to send message. Please try again later.';
      toast.error(message);
    } finally {
      setSendingMessage(false);
    }
  };

  const features = [
    {
      icon: Upload,
      title: 'Easy Upload',
      description: 'Simply upload your bills and receipts in seconds',
    },
    {
      icon: ShieldCheck,
      title: 'Secure & Safe',
      description: 'Your data is encrypted and protected',
    },
    {
      icon: Zap,
      title: 'Instant Rewards',
      description: 'Get coins immediately after verification',
    },
    {
      icon: TrendingUp,
      title: 'Growing Returns',
      description: 'Unlock higher multipliers with premium plans',
    },
  ];

  const steps = [
    {
      icon: Upload,
      title: 'Upload Bills',
      description: 'Upload your shopping bills or receipts',
      accent: false,
    },
    {
      icon: Ticket,
      title: 'Scratch Card',
      description: 'Get scratch cards for each upload',
      accent: true,
    },
    {
      icon: Coins,
      title: 'Earn Coins',
      description: 'Win coins from scratch cards',
      accent: false,
    },
    {
      icon: Wallet,
      title: 'Withdraw',
      description: 'Convert coins to money and withdraw',
      accent: true,
    },
  ];

  const plans = [
    {
      name: '3 Months',
      price: '₹99',
      period: '/plan',
      duration: 3,
      uploads: '3 bills/day',
      features: [
        '3 uploads per day',
        'Scratch cards enabled',
        'Coin rewards',
        'Valid for 3 months',
      ],
    },
    {
      name: '6 Months',
      icon: Zap,
      price: '₹159',
      period: '/plan',
      duration: 6,
      uploads: '3 bills/day',
      popular: true,
      features: [
        '3 uploads per day',
        'Scratch cards enabled',
        'Coin rewards',
        'Valid for 6 months',
      ],
    },
    {
      name: '12 Months',
      price: '₹199',
      period: '/plan',
      duration: 12,
      uploads: '3 bills/day',
      features: [
        '3 uploads per day',
        'Scratch cards enabled',
        'Coin rewards',
        'Valid for 12 months',
      ],
    },
  ];

  const faqs = [
    {
      question: 'How do I earn coins?',
      answer: 'Upload your bills, scratch cards to reveal coins, and accumulate them in your wallet.',
    },
    {
      question: 'What bills can I upload?',
      answer: 'Any shopping bills, receipts, or invoices from retail stores, restaurants, or online purchases.',
    },
    {
      question: 'How do I withdraw my earnings?',
      answer: 'Once you reach the minimum threshold, request a withdrawal and receive money directly to your bank account.',
    },
    {
      question: 'Are there daily limits?',
      answer: 'Yes, daily limits depend on your plan. Check the Pricing page for current plan allowances.',
    },
  ];

  const partners = ['Amazon', 'Flipkart', 'BigBasket', 'Swiggy', 'Zomato', 'DMart'];

  const testimonials = [
    {
      initials: 'PS',
      name: 'Priya Sharma',
      role: '6 Months Member',
      text: 'I earn extra money just by uploading my grocery bills. Simple and reliable.',
    },
    {
      initials: 'RV',
      name: 'Rahul Verma',
      role: '12 Months Member',
      text: 'I have earned over ₹5000 in just a month!',
    },
    {
      initials: 'SP',
      name: 'Sneha Patel',
      role: '3 Months Member',
      text: 'Easy to use on my phone. The scratch cards make everyday shopping rewarding.',
    },
  ];

  return (
    <div className="min-h-screen" style={{ color: 'var(--text-main)' }}>
      <Header />

      {/* Hero Section: LiquidChrome + Cool Steel Glassmorphism + Royal Blue CTA */}
      <section
        className="relative overflow-hidden px-4 sm:px-6"
        style={{
          minHeight: '92vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: '8rem',
          paddingBottom: '5rem',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            zIndex: 0,
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)',
          }}
        >
          <LiquidChrome
            color={isLight ? '#93c5fd' : '#60a5fa'}
            speed={0.2}
            amplitude={0.3}
            detail={4}
            thickness={1}
            depth={1}
            roughness={0.25}
            exposure={isLight ? 1 : 1.05}
            interactive={true}
            rippleStrength={1}
            rippleSize={1}
            tilt={1}
            lightMode={isLight}
          />
        </div>

        <div className="max-w-3xl mx-auto w-full text-center relative" style={{ zIndex: 10 }}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div
              className="p-8 md:p-12 rounded-3xl"
              style={{
                background: isLight ? 'rgba(241, 245, 249, 0.42)' : 'rgba(20, 27, 41, 0.48)',
                backdropFilter: 'blur(16px) saturate(140%)',
                WebkitBackdropFilter: 'blur(16px) saturate(140%)',
                border: isLight
                  ? '1px solid rgba(255, 255, 255, 0.65)'
                  : '1px solid rgba(148, 163, 184, 0.22)',
                boxShadow: isLight
                  ? '0 24px 64px -16px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.75)'
                  : '0 24px 64px -16px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
              }}
            >
              <div
                className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full"
                style={{
                  background: isLight ? 'rgba(255, 255, 255, 0.7)' : 'rgba(11, 15, 23, 0.6)',
                  border: '1px solid var(--palette-10-border)',
                  backdropFilter: 'blur(10px)',
                }}
              >
                <Receipt className="w-4 h-4" style={{ color: 'var(--palette-10)' }} />
                <span className="text-sm font-semibold" style={{ color: 'var(--palette-10)' }}>
                  Turn Your Bills Into Cash
                </span>
              </div>

              <h1 className="text-6xl md:text-8xl mb-6 leading-tight brand-curly">
                Drawboxs
              </h1>

              <p
                className="text-xl md:text-2xl font-semibold mb-4 max-w-3xl mx-auto"
                style={{ color: 'var(--text-main)' }}
              >
                Earn Coins by Uploading Bills
              </p>

              <p
                className="text-lg mb-8 max-w-2xl mx-auto"
                style={{ color: 'var(--text-sub)' }}
              >
                Upload your shopping bills, scratch cards for instant rewards, earn coins, and withdraw real money straight to your bank.
              </p>

              <div className="flex flex-wrap gap-4 justify-center mb-8">
                <Link to="/register">
                  <GlowButton variant="primary" className="inline-flex items-center gap-2">
                    <span>Get Started Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </GlowButton>
                </Link>
                <Link to="/pricing">
                  <GlowButton variant="outline" className="inline-flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    <span>View Plans</span>
                  </GlowButton>
                </Link>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {[
                  { icon: Upload, label: 'Upload Receipts' },
                  { icon: Ticket, label: 'Scratch & Win' },
                  { icon: Wallet, label: 'Bank Withdrawals' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
                    style={{
                      background: isLight ? 'rgba(255, 255, 255, 0.72)' : 'rgba(11, 15, 23, 0.55)',
                      border: '1px solid var(--palette-30-border)',
                      color: 'var(--text-sub)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <item.icon className="w-4 h-4" style={{ color: 'var(--palette-10)' }} />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
              How It Works
            </h2>
            <p className="text-xl" style={{ color: 'var(--text-muted)' }}>
              Four simple steps to start earning
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard hover className="p-8 text-center h-full">
                  <div
                    className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center shadow-lg"
                    style={{
                      backgroundColor: step.accent ? 'var(--palette-10)' : 'var(--palette-60)',
                      border: step.accent ? 'none' : '1px solid var(--palette-30-border)',
                      color: step.accent ? '#ffffff' : 'var(--palette-10)',
                    }}
                  >
                    <step.icon className="w-10 h-10" />
                  </div>
                  <div className="mb-4 text-4xl font-bold" style={{ color: 'var(--palette-30-border)' }}>
                    {index + 1}
                  </div>
                  <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--text-main)' }}>
                    {step.title}
                  </h3>
                  <p style={{ color: 'var(--text-muted)' }}>{step.description}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
              Why Choose Drawboxs?
            </h2>
            <p className="text-xl" style={{ color: 'var(--text-muted)' }}>
              Built for fast uploads and reliable payouts
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard hover neonBorder className="p-8 text-center h-full">
                  <feature.icon className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--palette-10)' }} />
                  <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--text-main)' }}>
                    {feature.title}
                  </h3>
                  <p style={{ color: 'var(--text-muted)' }}>{feature.description}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
              Choose Your Plan
            </h2>
            <p className="text-xl" style={{ color: 'var(--text-muted)' }}>
              Unlock higher earnings with premium plans
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard
                  hover
                  neonBorder={plan.popular}
                  className="p-8 relative"
                >
                  {plan.popular && (
                    <div
                      className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 text-white text-sm font-bold rounded-full"
                      style={{ backgroundColor: 'var(--palette-10)' }}
                    >
                      Popular
                    </div>
                  )}
                  <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-main)' }}>
                    {plan.name}
                  </h3>
                  <div className="text-4xl font-bold mb-4" style={{ color: 'var(--palette-10)' }}>
                    {plan.price}
                  </div>
                  <div className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                    Coin Multiplier • {plan.uploads}
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5" style={{ color: 'var(--palette-10)' }} />
                        <span style={{ color: 'var(--text-sub)' }}>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/pricing">
                    <GlowButton variant={plan.popular ? 'primary' : 'outline'} className="w-full">
                      Choose Plan
                    </GlowButton>
                  </Link>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners */}
      <section className="py-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-xl mb-12" style={{ color: 'var(--text-muted)' }}>
            Trusted by users from
          </h3>

          <div className="relative w-full overflow-hidden">
            <motion.div
              className="flex gap-8 w-max"
              animate={{ x: ['0%', '-50%'] }}
              transition={{
                duration: 20,
                ease: 'linear',
                repeat: Infinity,
              }}
            >
              {[...partners, ...partners].map((partner, index) => (
                <div
                  key={index}
                  className="px-8 py-4 rounded-2xl palette-glass shadow-lg text-lg font-bold whitespace-nowrap"
                  style={{ color: 'var(--palette-10)' }}
                >
                  {partner}
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
              What Users Say
            </h2>
            <p className="text-xl" style={{ color: 'var(--text-muted)' }}>
              Join thousands of active earners
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard className="p-8 h-full">
                  <div className="flex items-center gap-4 mb-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: 'var(--palette-10)' }}
                    >
                      {testimonial.initials}
                    </div>
                    <div>
                      <h4 className="font-bold" style={{ color: 'var(--text-main)' }}>{testimonial.name}</h4>
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{testimonial.role}</p>
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-sub)' }}>{testimonial.text}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
              Frequently Asked Questions
            </h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard className="overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full p-6 text-left flex justify-between items-center transition-colors cursor-pointer"
                    style={{ color: 'var(--text-main)' }}
                  >
                    <span className="font-bold text-lg">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 transition-transform ${openFaq === index ? 'rotate-180' : ''}`}
                      style={{ color: 'var(--palette-10)' }}
                    />
                  </button>
                  {openFaq === index && (
                    <div className="px-6 pb-6" style={{ color: 'var(--text-sub)' }}>
                      {faq.answer}
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
              Get In Touch
            </h2>
            <p className="text-xl" style={{ color: 'var(--text-muted)' }}>
              Questions about plans, rewards, or payouts? Reach out.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <GlassCard className="p-8 h-full">
                <h3 className="text-2xl font-bold mb-8" style={{ color: 'var(--text-main)' }}>
                  Contact Information
                </h3>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: 'var(--palette-10-soft)',
                        border: '1px solid var(--palette-10-border)',
                      }}
                    >
                      <Mail className="w-6 h-6" style={{ color: 'var(--palette-10)' }} />
                    </div>
                    <div>
                      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Email</div>
                      <a
                        href="mailto:drawboxs8@gmail.com"
                        className="font-medium"
                        style={{ color: 'var(--text-main)' }}
                      >
                        support@drawboxs.in
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: 'var(--palette-10-soft)',
                        border: '1px solid var(--palette-10-border)',
                      }}
                    >
                      <MapPin className="w-6 h-6" style={{ color: 'var(--palette-10)' }} />
                    </div>
                    <div>
                      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Location</div>
                      <div className="font-medium" style={{ color: 'var(--text-main)' }}>Hyderabad, India</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: 'var(--palette-10-soft)',
                        border: '1px solid var(--palette-10-border)',
                      }}
                    >
                      <Phone className="w-6 h-6" style={{ color: 'var(--palette-10)' }} />
                    </div>
                    <div>
                      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Phone</div>
                      <div className="font-medium" style={{ color: 'var(--text-main)' }}>Available on request</div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <GlassCard className="p-8">
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <input
                    type="text"
                    required
                    value={contactData.name}
                    onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
                    placeholder="Your Name"
                    className="w-full px-4 py-3 rounded-xl palette-input"
                  />
                  <input
                    type="email"
                    required
                    value={contactData.email}
                    onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                    placeholder="Your Email"
                    className="w-full px-4 py-3 rounded-xl palette-input"
                  />
                  <input
                    type="text"
                    value={contactData.subject}
                    onChange={(e) => setContactData({ ...contactData, subject: e.target.value })}
                    placeholder="Subject"
                    className="w-full px-4 py-3 rounded-xl palette-input"
                  />
                  <textarea
                    required
                    value={contactData.message}
                    onChange={(e) => setContactData({ ...contactData, message: e.target.value })}
                    placeholder="Your Message"
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl palette-input resize-none"
                  ></textarea>
                  <GlowButton type="submit" disabled={sendingMessage} className="w-full flex items-center justify-center gap-2">
                    <Send className="w-4 h-4" />
                    {sendingMessage ? 'Sending...' : 'Send Message'}
                  </GlowButton>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <GlassCard neonBorder className="p-12 text-center">
              <h2 className="text-4xl md:text-5xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                Ready to Start Earning?
              </h2>
              <p className="text-xl mb-8" style={{ color: 'var(--text-sub)' }}>
                Join Drawboxs today and turn your bills into cash
              </p>
              <Link to="/register">
                <GlowButton variant="primary" className="inline-flex items-center gap-2">
                  <span>Get Started Now</span>
                  <ArrowRight className="w-4 h-4" />
                </GlowButton>
              </Link>
            </GlassCard>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6" style={{ borderTop: '1px solid var(--palette-30-border)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold mb-4" style={{ color: 'var(--text-main)' }}>Drawboxs</h4>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Earn coins by uploading bills
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4" style={{ color: 'var(--text-main)' }}>Product</h4>
              <ul className="space-y-2 text-sm" style={{ color: 'var(--text-sub)' }}>
                <li><Link to="/pricing" className="hover:underline">Pricing</Link></li>
                <li><Link to="/dashboard" className="hover:underline">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4" style={{ color: 'var(--text-main)' }}>Company</h4>
              <ul className="space-y-2 text-sm" style={{ color: 'var(--text-sub)' }}>
                <li><a href="#" className="hover:underline">About</a></li>
                <li><a href="#" className="hover:underline">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4" style={{ color: 'var(--text-main)' }}>Legal</h4>
              <ul className="space-y-2 text-sm" style={{ color: 'var(--text-sub)' }}>
                <li><Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link></li>
                <li><Link to="/terms-and-conditions" className="hover:underline">Terms & Conditions</Link></li>
                <li><Link to="/disclaimer" className="hover:underline">Disclaimer</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            © 2026 Drawboxs. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
