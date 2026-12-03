import { motion, AnimatePresence } from 'motion/react';
import { Coins, Upload, Wallet, Clock, Users, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import Header from '../components/Header';
import GlassCard from '../components/GlassCard';
import { useEffect, useRef, useState } from 'react';
import { API } from '../services/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showScratchCard, setShowScratchCard] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [assignedReward, setAssignedReward] = useState<any>(null);
  const [billId, setBillId] = useState('');

  const stats = [
    {
      icon: Coins,
      label: 'Total Coins',
      value: user?.coins ?? 0,
      change: `+${user?.coinsEarnedToday ?? 0} today`,
      highlight: true,
    },
    {
      icon: Upload,
      label: 'Bills Uploaded',
      value: user?.totalBillsUploaded ?? 0,
      change: `${user?.billsUploadedToday ?? 0} today`,
      highlight: false,
    },
    {
      icon: Clock,
      label: 'Today Limit Left',
      value: `${Math.max(0, (user?.dailyLimit ?? 3) - (user?.billsUploadedToday ?? 0))}/${user?.dailyLimit ?? 3}`,
      change: user?.planPurchased ? 'Premium Plan' : 'Free Plan',
      highlight: false,
    },
    {
      icon: Wallet,
      label: 'Withdrawable',
      value: `₹${((user?.coins ?? 0) * 0.2).toFixed(1).replace(/\.0$/, '')}`,
      change: (user?.coins ?? 0) >= 5000 ? 'Ready' : 'Min 5000 coins',
      highlight: true,
    },
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }

    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await API.get('/user/me');
      setUser(res.data);
    } catch (err) {
      console.log('Error:', err);
      toast.error('Failed to load user data');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size > 5 * 1024 * 1024) {
        toast.error('File must be smaller than 5MB');
        return;
      }

      setSelectedFile(file);
      toast.success('Bill selected! Click upload to proceed');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    if (!user) {
      toast.error('Loading your account details, please try again');
      return;
    }

    const isPlanExpired = Boolean(
      user.planExpiry && new Date(user.planExpiry).getTime() < Date.now()
    );

    if (!user.planPurchased || isPlanExpired) {
      toast(
        isPlanExpired
          ? 'Your plan has expired. Please choose a plan.'
          : 'Please purchase a plan to upload bills'
      );
      navigate('/pricing');
      return;
    }

    if (!user.canUploadBills) {
      toast.error("You don't have permission to upload bills. Contact admin.");
      return;
    }

    if (user.billsUploadedToday >= (user.dailyLimit || 3)) {
      toast.error('Daily upload limit reached. Upgrade plan or try tomorrow.');
      return;
    }

    setUploading(true);
    const uploadToast = toast.loading('Uploading bill...');

    const formData = new FormData();
    formData.append('bill', selectedFile);

    try {
      const res = await API.post('/bill/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.dismiss(uploadToast);

      if (!res.data.billId) {
        if (res.data.requiresPlan) {
          toast(res.data.message || 'Please purchase a plan to upload bills');
          navigate('/pricing');
          setUploading(false);
          return;
        }
        toast.error(res.data.message || 'Upload failed');
        setUploading(false);
        setSelectedFile(null);
        const fileInput = document.getElementById('file-upload') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        return;
      }

      const earned = res.data.coinsRewarded || 3;
      setCoinsEarned(earned);
      setBillId(res.data.billId);
      setAssignedReward(res.data.reward);

      toast.success('Bill uploaded successfully!');
      setShowScratchCard(true);
      setSelectedFile(null);

      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (err: any) {
      console.log('Upload error:', err);
      toast.dismiss(uploadToast);
      toast.error(err.response?.data?.message || 'Upload failed');
      setSelectedFile(null);
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }

    setUploading(false);
  };

  const handleScratchComplete = async () => {
    setShowScratchCard(false);
    await fetchUserData();
    toast.success(`+${coinsEarned} coins added!`);
  };

  return (
    <div className="min-h-screen pb-20">
      <Header />

      <AnimatePresence>
        {showScratchCard && (
          <ScratchCardOverlay
            key={billId}
            coinsEarned={coinsEarned}
            assignedReward={assignedReward}
            onComplete={handleScratchComplete}
          />
        )}
      </AnimatePresence>

      <div className="pt-8 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-main)' }}>
              Hi, {user?.name || 'User'}
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Here's your earnings overview</p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard hover neonBorder={stat.highlight} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                      style={{
                        backgroundColor: stat.highlight ? 'var(--palette-10)' : 'var(--palette-60)',
                        border: stat.highlight ? 'none' : '1px solid var(--palette-30-border)',
                        color: stat.highlight ? '#ffffff' : 'var(--palette-10)',
                      }}
                    >
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <span
                      className="text-xs px-2 py-1 rounded-full font-medium"
                      style={{
                        backgroundColor: 'var(--palette-10-soft)',
                        color: 'var(--palette-10)',
                      }}
                    >
                      {stat.change}
                    </span>
                  </div>
                  <div className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>
                    {stat.label}
                  </div>
                  <div className="text-3xl font-bold" style={{ color: 'var(--text-main)' }}>
                    {stat.value}
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <GlassCard neonBorder className="p-6">
                  <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                    Upload Bill & Earn Coins
                  </h2>

                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-sub)' }}>
                      Upload Bill Image
                    </h3>
                    <div
                      className="border-2 border-dashed rounded-2xl p-8 text-center"
                      style={{
                        borderColor: 'var(--palette-30-border)',
                        backgroundColor: 'var(--palette-60)',
                      }}
                    >
                      <input
                        type="file"
                        id="file-upload"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <label htmlFor="file-upload" className="cursor-pointer">
                        {selectedFile ? (
                          <div className="flex flex-col items-center gap-3">
                            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                              <Upload className="w-8 h-8 text-green-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-green-600">{selectedFile.name}</p>
                              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                                Click to change
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-3">
                            <div
                              className="w-16 h-16 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: 'var(--palette-10)', color: '#ffffff' }}
                            >
                              <Upload className="w-8 h-8" />
                            </div>
                            <div>
                              <p className="font-semibold" style={{ color: 'var(--text-main)' }}>
                                Click to upload
                              </p>
                              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                                PNG, JPG up to 5MB
                              </p>
                            </div>
                          </div>
                        )}
                      </label>
                    </div>
                  </div>

                  <button
                    onClick={handleUpload}
                    disabled={!selectedFile || uploading}
                    className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
                      selectedFile && !uploading
                        ? 'palette-btn-primary cursor-pointer'
                        : 'opacity-50 cursor-not-allowed'
                    }`}
                    style={
                      selectedFile && !uploading
                        ? undefined
                        : {
                            backgroundColor: 'var(--palette-30-strong)',
                            color: 'var(--text-muted)',
                          }
                    }
                  >
                    {uploading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Uploading...
                      </span>
                    ) : (
                      'Upload Bill & Get Scratch Card'
                    )}
                  </button>
                </GlassCard>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <GlassCard neonBorder className="p-6 text-center">
                  <div
                    className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                    style={{ backgroundColor: 'var(--palette-10)' }}
                  >
                    <span className="text-3xl text-white font-bold">
                      {user?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--text-main)' }}>
                    {user?.name}
                  </h3>
                  <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                    {user?.phone}
                  </p>
                  <div
                    className="px-4 py-2 rounded-full text-white text-sm font-semibold inline-block"
                    style={{ backgroundColor: 'var(--palette-10)' }}
                  >
                    {user?.planPurchased ? 'Premium Member' : 'Free Member'}
                  </div>
                </GlassCard>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <GlassCard className="p-6">
                  <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
                    Plan Status
                  </h3>
                  <div className="space-y-3" style={{ color: 'var(--text-sub)' }}>
                    <div className="flex justify-between">
                      <span>Current Plan</span>
                      <span className="font-semibold" style={{ color: 'var(--text-main)' }}>
                        {user?.planPurchased ? user.planName : 'Free'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Daily Limit</span>
                      <span className="font-semibold" style={{ color: 'var(--text-main)' }}>
                        {user?.dailyLimit ?? 3} bills
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Plan Validity</span>
                      <span className="font-semibold" style={{ color: 'var(--text-main)' }}>
                        {user?.planExpiry ? new Date(user.planExpiry).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/pricing"
                    className="mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full palette-btn-outline font-semibold"
                  >
                    Upgrade Plan
                  </Link>
                </GlassCard>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <GlassCard className="p-6">
                  <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
                    Quick Actions
                  </h3>

                  <div className="space-y-3">
                    <Link
                      to="/coins-history"
                      className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                      style={{ color: 'var(--text-main)' }}
                    >
                      <Coins className="w-5 h-5" style={{ color: 'var(--palette-10)' }} />
                      <span className="font-semibold">View History</span>
                    </Link>

                    <Link
                      to="/withdrawal"
                      className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                      style={{ color: 'var(--text-main)' }}
                    >
                      <Wallet className="w-5 h-5" style={{ color: 'var(--palette-10)' }} />
                      <span className="font-semibold">Withdraw Coins</span>
                    </Link>
                  </div>

                  <div
                    className="mt-6 p-4 rounded-xl"
                    style={{
                      backgroundColor: 'var(--palette-10-soft)',
                      border: '1px solid var(--palette-10-border)',
                    }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="w-5 h-5" style={{ color: 'var(--palette-10)' }} />
                      <span className="font-semibold" style={{ color: 'var(--palette-10)' }}>
                        Refer & Earn 100 Coins
                      </span>
                    </div>
                    <p className="text-xs mb-3" style={{ color: 'var(--text-sub)' }}>
                      Share this referral code with your friends.
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={user?.referralCode || ''}
                        className="flex-1 rounded-lg px-3 py-2 text-sm palette-input font-mono font-bold tracking-widest text-center"
                      />
                      <button
                        onClick={() => {
                          const code = user?.referralCode || '';
                          if (code) {
                            navigator.clipboard.writeText(code);
                            toast.success('Referral code copied!');
                          }
                        }}
                        className="px-3 py-2 rounded-lg text-sm font-semibold palette-btn-primary cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScratchCardOverlay({
  coinsEarned,
  assignedReward,
  onComplete,
}: {
  coinsEarned: number;
  assignedReward: any;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [scratchPercentage, setScratchPercentage] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 300;
    canvas.height = 300;

    const gradient = ctx.createLinearGradient(0, 0, 300, 300);
    gradient.addColorStop(0, '#cbd5e1');
    gradient.addColorStop(1, '#94a3b8');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 300, 300);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch Here!', 150, 140);
    ctx.font = '48px sans-serif';
    ctx.fillText('❓', 150, 190);
  }, []);

  const scratch = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const canvasX = (x - rect.left) * scaleX;
    const canvasY = (y - rect.top) * scaleY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(canvasX, canvasY, 60, 0, Math.PI * 2);
    ctx.fill();

    checkScratchPercentage();
  };

  const checkScratchPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;

    let transparentPixels = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 128) {
        transparentPixels++;
      }
    }

    const percentage = (transparentPixels / (pixels.length / 4)) * 100;
    setScratchPercentage(percentage);

    if (percentage > 40 && !isRevealed) {
      setIsRevealed(true);
      setTimeout(() => {
        onComplete();
      }, 1800);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-6 pointer-events-auto"
    >
      <motion.div
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        className="relative max-w-md w-full"
      >
        <GlassCard className="p-8 relative">
          <button
            onClick={onComplete}
            className="absolute top-4 right-4 p-2 rounded-full transition-colors z-10 cursor-pointer"
            style={{ color: 'var(--text-sub)' }}
            title="Close"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="text-center mb-6">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="inline-block text-5xl mb-3"
            >
              🎉
            </motion.div>
            <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-main)' }}>
              Bill Uploaded!
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>Scratch to reveal your reward</p>
          </div>

          <div
            className="relative mx-auto rounded-3xl overflow-hidden shadow-2xl mb-6"
            style={{ width: '300px', height: '300px' }}
          >
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ backgroundColor: 'var(--palette-10)' }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={isRevealed ? { scale: 1 } : { scale: 0 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="text-center cursor-pointer select-none px-4"
                onClick={() => (window.location.href = '/rewards')}
              >
                {assignedReward ? (
                  <>
                    {assignedReward.image && (
                      <img
                        src={assignedReward.image}
                        alt={assignedReward.title}
                        className="w-20 h-20 mx-auto object-contain mb-2 drop-shadow-md rounded-xl bg-white p-1"
                      />
                    )}
                    <div className="text-xl font-bold text-white mb-1 leading-tight">{assignedReward.title}</div>
                    {coinsEarned > 0 && (
                      <div className="text-md text-white/90 mb-2 font-semibold">+{coinsEarned} Coins</div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="text-6xl mb-2">🪙</div>
                    <div className="text-4xl font-bold text-white mb-2">{coinsEarned} Coins</div>
                    <div className="text-xl text-white/90 font-semibold mb-2">Added</div>
                  </>
                )}
                <div
                  className="inline-block px-4 py-2 mt-2 bg-white text-sm font-bold rounded-full shadow-lg hover:scale-105 transition-transform cursor-pointer"
                  style={{ color: '#2563eb' }}
                >
                  See Rewards 🎁
                </div>
              </motion.div>
            </div>

            {!isRevealed && (
              <canvas
                ref={canvasRef}
                className="absolute inset-0 cursor-crosshair"
                style={{ touchAction: 'none' }}
                onPointerDown={(e) => {
                  setIsScratching(true);
                  scratch(e.clientX, e.clientY);
                }}
                onPointerUp={() => setIsScratching(false)}
                onPointerLeave={() => setIsScratching(false)}
                onPointerMove={(e) => {
                  if (isScratching) {
                    scratch(e.clientX, e.clientY);
                  }
                }}
                onMouseDown={(e) => {
                  setIsScratching(true);
                  scratch(e.clientX, e.clientY);
                }}
                onMouseUp={() => setIsScratching(false)}
                onMouseLeave={() => setIsScratching(false)}
                onMouseMove={(e) => {
                  if (isScratching) scratch(e.clientX, e.clientY);
                }}
                onTouchStart={(e) => {
                  setIsScratching(true);
                  if (e.touches[0]) scratch(e.touches[0].clientX, e.touches[0].clientY);
                }}
                onTouchEnd={() => setIsScratching(false)}
                onTouchMove={(e) => {
                  if (isScratching && e.touches[0]) {
                    e.preventDefault();
                    scratch(e.touches[0].clientX, e.touches[0].clientY);
                  }
                }}
              />
            )}
          </div>

          {!isRevealed && scratchPercentage > 5 && (
            <div className="text-center mb-4">
              <div className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                {Math.round(scratchPercentage)}% scratched
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--palette-30-strong)' }}>
                <motion.div
                  className="h-full"
                  style={{ width: `${scratchPercentage}%`, backgroundColor: 'var(--palette-10)' }}
                />
              </div>
            </div>
          )}

          {isRevealed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center font-semibold mb-2"
              style={{ color: 'var(--palette-10)' }}
            >
              ✓ Coins will be added to your wallet!
            </motion.div>
          )}
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
