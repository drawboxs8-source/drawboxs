import { motion } from 'motion/react';
import { IndianRupee, Coins, AlertCircle, ArrowRight, CheckCircle, Clock } from 'lucide-react';
import Header from '../components/Header';
import GlassCard from '../components/GlassCard';
import GlowButton from '../components/GlowButton';
import { useState, useEffect } from 'react';
import { API } from '../services/api';
import toast from 'react-hot-toast';

interface WithdrawalType {
  _id: string;
  coins: number;
  rupees: number;
  status: string;
  createdAt: string;
}

export default function Withdrawal() {
  const [coinAmount, setCoinAmount] = useState('');
  const conversionRate = 0.2;
  const minWithdrawal = 5000;
  const [availableCoins, setAvailableCoins] = useState(0);
  const [history, setHistory] = useState<WithdrawalType[]>([]);

  const rupeeAmount = coinAmount ? (parseFloat(coinAmount) * conversionRate).toFixed(2) : '0.00';
  const isValidAmount =
    Boolean(coinAmount) &&
    parseFloat(coinAmount) >= minWithdrawal &&
    parseFloat(coinAmount) <= availableCoins;

  useEffect(() => {
    API.get('/user/me').then((res) => {
      setAvailableCoins(res.data.coins ?? 0);
    });

    API.get('/withdrawals')
      .then((res) => {
        setHistory(res.data);
      })
      .catch(() => {});
  }, []);

  const handleWithdraw = async () => {
    if (!isValidAmount) return;

    await API.post('/withdrawal/request', {
      coins: coinAmount,
    });

    toast.success('Withdrawal Requested');
    setCoinAmount('');

    const res = await API.get('/user/me');
    setAvailableCoins(res.data.coins ?? 0);
  };

  return (
    <div className="min-h-screen pb-20">
      <Header />

      <div className="pt-8 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-main)' }}>
              Withdraw Coins
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Convert your coins to real money</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <GlassCard neonBorder className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <div className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                        Available Balance
                      </div>
                      <div className="text-4xl font-bold" style={{ color: 'var(--palette-10)' }}>
                        {availableCoins.toLocaleString()} Coins
                      </div>
                      <div className="text-lg mt-1" style={{ color: 'var(--text-sub)' }}>
                        ≈ ₹{(availableCoins * conversionRate).toLocaleString()}
                      </div>
                    </div>
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: 'var(--palette-10)', color: '#ffffff' }}
                    >
                      <Coins className="w-10 h-10" />
                    </div>
                  </div>
                </GlassCard>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <GlassCard className="p-8">
                  <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                    Convert Coins to Rupees
                  </h2>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                        Enter Coin Amount
                      </label>
                      <div className="relative">
                        <Coins
                          className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6"
                          style={{ color: 'var(--text-muted)' }}
                        />
                        <input
                          type="number"
                          placeholder="5000"
                          value={coinAmount}
                          onChange={(e) => setCoinAmount(e.target.value)}
                          className="w-full pl-14 pr-20 py-4 rounded-2xl palette-input text-lg font-semibold"
                          min={minWithdrawal}
                          max={availableCoins}
                        />
                        <button
                          onClick={() => setCoinAmount(availableCoins.toString())}
                          className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 rounded-xl text-sm font-semibold palette-btn-primary cursor-pointer"
                        >
                          Max
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-center">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg"
                        style={{ backgroundColor: 'var(--palette-10)', color: '#ffffff' }}
                      >
                        <ArrowRight className="w-6 h-6" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                        You Will Receive
                      </label>
                      <div className="relative">
                        <IndianRupee
                          className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6"
                          style={{ color: 'var(--text-muted)' }}
                        />
                        <input
                          type="text"
                          value={rupeeAmount}
                          readOnly
                          className="w-full pl-14 pr-4 py-4 rounded-2xl palette-input text-lg font-semibold cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div
                      className="flex items-start gap-3 p-4 rounded-2xl"
                      style={{
                        backgroundColor: 'var(--palette-10-soft)',
                        border: '1px solid var(--palette-10-border)',
                      }}
                    >
                      <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--palette-10)' }} />
                      <div className="text-sm">
                        <p className="font-semibold mb-1" style={{ color: 'var(--palette-10)' }}>
                          Conversion Rate
                        </p>
                        <p style={{ color: 'var(--text-sub)' }}>
                          1 Coin = ₹{conversionRate.toFixed(2)} • Minimum withdrawal: {minWithdrawal.toLocaleString()} coins
                        </p>
                      </div>
                    </div>

                    <GlowButton variant="primary" className="w-full" onClick={handleWithdraw}>
                      {isValidAmount ? 'Request Withdrawal' : 'Enter Valid Amount'}
                    </GlowButton>

                    {coinAmount && parseFloat(coinAmount) < minWithdrawal && (
                      <p className="text-sm text-red-600 dark:text-red-400 text-center">
                        Minimum withdrawal is {minWithdrawal.toLocaleString()} coins
                      </p>
                    )}
                    {coinAmount && parseFloat(coinAmount) > availableCoins && (
                      <p className="text-sm text-red-600 dark:text-red-400 text-center">
                        Insufficient balance
                      </p>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            </div>

            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <GlassCard className="p-6">
                  <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
                    Withdrawal Process
                  </h3>
                  <div className="space-y-4">
                    {[
                      { step: 1, title: 'Enter Amount', desc: 'Minimum 5,000 coins required' },
                      { step: 2, title: 'Admin Review', desc: 'Request reviewed within 24 hours' },
                      { step: 3, title: 'Payment Processing', desc: 'Money transferred to your bank' },
                    ].map((item) => (
                      <div key={item.step} className="flex items-start gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-sm"
                          style={{ backgroundColor: 'var(--palette-10)' }}
                        >
                          {item.step}
                        </div>
                        <div>
                          <div className="font-semibold mb-1" style={{ color: 'var(--text-main)' }}>
                            {item.title}
                          </div>
                          <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                            {item.desc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <GlassCard className="p-6">
                  <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
                    Recent Withdrawals
                  </h3>

                  <div className="space-y-4">
                    {history.length === 0 ? (
                      <div className="text-center py-6" style={{ color: 'var(--text-muted)' }}>
                        No withdrawals yet
                      </div>
                    ) : (
                      history.map((withdrawal) => (
                        <div key={withdrawal._id} className="flex items-center gap-3 p-3 rounded-xl">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              withdrawal.status === 'Paid'
                                ? 'bg-green-500/20 text-green-600'
                                : 'bg-orange-500/20 text-orange-600'
                            }`}
                          >
                            {withdrawal.status === 'Paid' ? (
                              <CheckCircle className="w-5 h-5" />
                            ) : (
                              <Clock className="w-5 h-5" />
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="font-semibold" style={{ color: 'var(--text-main)' }}>
                              ₹{withdrawal.rupees}
                            </div>
                            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                              {new Date(withdrawal.createdAt).toDateString()}
                            </div>
                          </div>

                          <div
                            className={`text-xs px-2 py-1 rounded-full font-semibold ${
                              withdrawal.status === 'Paid'
                                ? 'bg-green-500/20 text-green-600'
                                : 'bg-orange-500/20 text-orange-600'
                            }`}
                          >
                            {withdrawal.status}
                          </div>
                        </div>
                      ))
                    )}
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
