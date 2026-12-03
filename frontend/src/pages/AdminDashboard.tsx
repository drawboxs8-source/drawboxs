import { motion } from 'motion/react';
import { Users, FileCheck, CreditCard, Wallet, CheckCircle, X, Eye, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import Header from '../components/Header';
import GlassCard from '../components/GlassCard';
import { useState, useEffect } from 'react';
import { API } from '../services/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'approvals' | 'screenshots' | 'withdrawals' | 'rewards' | 'settings'>('approvals');
  const [users, setUsers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    approvedUsers: 0,
    pendingApprovals: 0,
    pendingPayments: 0,
    pendingWithdrawals: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const [rewardData, setRewardData] = useState({
    title: '',
    description: '',
    couponCode: '',
    couponLink: '',
    expiryDays: 7,
  });
  const [rewardImage, setRewardImage] = useState<File | null>(null);
  const [uploadingReward, setUploadingReward] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handleAdminPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword) return toast.error('Please enter a new password');

    const toastId = toast.loading('Updating password...');
    setChangingPassword(true);
    try {
      await API.put('/admin/change-password', { newPassword });
      toast.dismiss(toastId);
      toast.success('Password updated successfully!');
      setNewPassword('');
    } catch {
      toast.dismiss(toastId);
      toast.error('Failed to update password');
    } finally {
      setChangingPassword(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const loadingToast = toast.loading('Loading admin data...');

    try {
      const [usersRes, paymentsRes, withdrawalsRes] = await Promise.all([
        API.get('/admin/users'),
        API.get('/admin/payments'),
        API.get('/admin/withdrawals'),
      ]);

      setUsers(usersRes.data);
      setPayments(paymentsRes.data);
      setWithdrawals(withdrawalsRes.data);

      const pendingUsers = usersRes.data.filter((u: any) => !u.isApproved).length;
      const pendingPay = paymentsRes.data.filter((p: any) => p.status !== 'Approved').length;
      const pendingWith = withdrawalsRes.data.filter((w: any) => w.status !== 'Paid').length;

      setStats({
        totalUsers: usersRes.data.length,
        approvedUsers: usersRes.data.filter((u: any) => u.isApproved).length,
        pendingApprovals: pendingUsers,
        pendingPayments: pendingPay,
        pendingWithdrawals: pendingWith,
      });

      toast.dismiss(loadingToast);
      toast.success('Data loaded successfully!');
    } catch (err: any) {
      console.error(err);
      toast.dismiss(loadingToast);
      toast.error('Failed to load admin data');
    }

    setLoading(false);
  };

  const handleApproveUser = async (userId: string) => {
    const approveToast = toast.loading('Approving user...');
    try {
      await API.put(`/admin/approve-user/${userId}`);
      toast.dismiss(approveToast);
      toast.success('User approved successfully!');
      fetchData();
    } catch {
      toast.dismiss(approveToast);
      toast.error('Failed to approve user');
    }
  };

  const handleRejectUser = async (userId: string) => {
    const toastId = toast.loading('Rejecting user...');
    try {
      await API.put(`/admin/reject-user/${userId}`);
      toast.dismiss(toastId);
      toast.success('User rejected');
      fetchData();
    } catch {
      toast.dismiss(toastId);
      toast.error('Reject failed');
    }
  };

  const handleToggleUpload = async (userId: string) => {
    const toggleToast = toast.loading('Updating permissions...');
    try {
      const res = await API.put(`/admin/toggle-upload/${userId}`);
      toast.dismiss(toggleToast);
      toast.success(res.data.message);
      fetchData();
    } catch {
      toast.dismiss(toggleToast);
      toast.error('Failed to update permissions');
    }
  };

  const handleApprovePayment = async (paymentId: string) => {
    const approveToast = toast.loading('Approving payment...');
    try {
      await API.put(`/admin/approve-payment/${paymentId}`);
      toast.dismiss(approveToast);
      toast.success('Payment approved! Plan activated and bill upload enabled.');
      setSelectedPayment((prev: any) => (prev?._id === paymentId ? null : prev));
      fetchData();
    } catch {
      toast.dismiss(approveToast);
      toast.error('Failed to approve payment');
    }
  };

  const handleRejectPayment = async (paymentId: string) => {
    const toastId = toast.loading('Rejecting payment...');
    try {
      await API.put(`/admin/reject-payment/${paymentId}`);
      toast.dismiss(toastId);
      toast.success('Payment rejected');
      setSelectedPayment((prev: any) => (prev?._id === paymentId ? null : prev));
      fetchData();
    } catch {
      toast.dismiss(toastId);
      toast.error('Reject failed');
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    const toastId = toast.loading('Deleting payment...');
    try {
      await API.delete(`/admin/delete-payment/${paymentId}`);
      toast.dismiss(toastId);
      toast.success('Payment deleted');
      setSelectedPayment((prev: any) => (prev?._id === paymentId ? null : prev));
      fetchData();
    } catch {
      toast.dismiss(toastId);
      toast.error('Delete failed');
    }
  };

  const handleApproveWithdrawal = async (withdrawalId: string) => {
    const approveToast = toast.loading('Processing withdrawal...');
    try {
      await API.put(`/admin/approve-withdrawal/${withdrawalId}`);
      toast.dismiss(approveToast);
      toast.success('Withdrawal processed successfully!');
      fetchData();
    } catch {
      toast.dismiss(approveToast);
      toast.error('Failed to process withdrawal');
    }
  };

  const handleRejectWithdrawal = async (id: string) => {
    const toastId = toast.loading('Rejecting withdrawal...');
    try {
      await API.put(`/admin/reject-withdrawal/${id}`);
      toast.dismiss(toastId);
      toast.success('Withdrawal rejected');
      fetchData();
    } catch {
      toast.dismiss(toastId);
      toast.error('Reject failed');
    }
  };

  const handleRewardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardImage) {
      toast.error('Please select an image');
      return;
    }

    const toastId = toast.loading('Uploading reward...');
    setUploadingReward(true);

    try {
      const formData = new FormData();
      formData.append('title', rewardData.title);
      formData.append('description', rewardData.description);
      formData.append('couponCode', rewardData.couponCode);
      formData.append('couponLink', rewardData.couponLink);
      formData.append('expiryDays', rewardData.expiryDays.toString());
      formData.append('image', rewardImage);

      await API.post('/admin/rewards/add-reward', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.dismiss(toastId);
      toast.success('Reward uploaded successfully!');
      setRewardData({ title: '', description: '', couponCode: '', couponLink: '', expiryDays: 7 });
      setRewardImage(null);
    } catch {
      toast.dismiss(toastId);
      toast.error('Failed to upload reward');
    } finally {
      setUploadingReward(false);
    }
  };

  const statCards = [
    { icon: Users, label: 'Total Users', value: stats.totalUsers, change: `${stats.approvedUsers} approved`, accent: true },
    { icon: FileCheck, label: 'Pending Approvals', value: stats.pendingApprovals, change: 'User registrations', accent: false },
    { icon: CreditCard, label: 'Payments Pending', value: stats.pendingPayments, change: 'Screenshots to verify', accent: false },
    { icon: Wallet, label: 'Withdrawals Pending', value: stats.pendingWithdrawals, change: 'Ready to process', accent: true },
  ];

  const pendingUsers = users.filter((u: any) => !u.isApproved);
  const pendingScreenshots = payments.filter((p: any) => p.status !== 'Approved');
  const pendingWithdrawalsList = withdrawals.filter((w: any) => w.status !== 'Paid');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--palette-60)' }}>
        <div className="text-center">
          <div
            className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4"
            style={{ borderColor: 'var(--palette-10)', borderTopColor: 'transparent' }}
          />
          <p style={{ color: 'var(--text-muted)' }}>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <Header />

      <div className="pt-8 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-main)' }}>
              Admin Dashboard
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Manage users, payments, and withdrawals</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard hover neonBorder={stat.accent} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                      style={{
                        backgroundColor: stat.accent ? 'var(--palette-10)' : 'var(--palette-60)',
                        border: stat.accent ? 'none' : '1px solid var(--palette-30-border)',
                        color: stat.accent ? '#ffffff' : 'var(--palette-10)',
                      }}
                    >
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>
                    {stat.label}
                  </div>
                  <div className="text-3xl font-bold mb-1" style={{ color: 'var(--text-main)' }}>
                    {stat.value}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-sub)' }}>
                    {stat.change}
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-8"
          >
            <GlassCard className="p-2 overflow-hidden">
              <div className="flex gap-2 overflow-x-auto pb-2 -mb-2">
                {[
                  { id: 'approvals', label: `User Approvals (${pendingUsers.length})` },
                  { id: 'screenshots', label: `Payment Screenshots (${pendingScreenshots.length})` },
                  { id: 'withdrawals', label: `Withdrawals (${pendingWithdrawalsList.length})` },
                  { id: 'rewards', label: 'Upload Reward' },
                  { id: 'settings', label: 'Settings' },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className="flex-1 shrink-0 whitespace-nowrap px-6 py-3 rounded-xl font-semibold transition-all cursor-pointer"
                      style={
                        active
                          ? { backgroundColor: 'var(--palette-10)', color: '#ffffff' }
                          : { color: 'var(--text-sub)' }
                      }
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </GlassCard>
          </motion.div>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <GlassCard className="p-6">
              {activeTab === 'approvals' && (
                <>
                  <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                    Pending User Approvals
                  </h2>
                  {pendingUsers.length === 0 ? (
                    <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                      <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">No pending user approvals</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingUsers.map((user) => (
                        <div
                          key={user._id}
                          className="p-6 rounded-2xl"
                          style={{ backgroundColor: 'var(--palette-60)', border: '1px solid var(--palette-30-border)' }}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div
                                className="w-12 h-12 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: 'var(--palette-10)' }}
                              >
                                <span className="text-white font-bold text-lg">
                                  {user.name?.charAt(0).toUpperCase() || 'U'}
                                </span>
                              </div>
                              <div>
                                <div className="font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                                  {user.name || 'N/A'}
                                </div>
                                <div className="text-sm" style={{ color: 'var(--text-sub)' }}>
                                  {user.phone || 'N/A'}
                                </div>
                                <div className="text-sm" style={{ color: 'var(--palette-10)' }}>
                                  Entered referral code: {user.usedReferralCode?.trim() ? user.usedReferralCode : 'None'}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                              </span>
                              <button
                                onClick={() => handleApproveUser(user._id)}
                                className="palette-btn-success cursor-pointer"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Approve
                              </button>
                              <button
                                onClick={() => handleRejectUser(user._id)}
                                className="palette-btn-danger cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                                Reject
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-12">
                    <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                      All Users ({users.length})
                    </h2>
                    {users.length === 0 ? (
                      <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                        <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p className="text-lg">No users found</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {users.map((user) => (
                          <div
                            key={user._id}
                            className="p-6 rounded-2xl"
                            style={{ backgroundColor: 'var(--palette-60)', border: '1px solid var(--palette-30-border)' }}
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div className="flex items-center gap-4">
                                <div
                                  className="w-12 h-12 rounded-full flex items-center justify-center"
                                  style={{ backgroundColor: 'var(--palette-10)' }}
                                >
                                  <span className="text-white font-bold text-lg">
                                    {user.name?.charAt(0).toUpperCase() || 'U'}
                                  </span>
                                </div>
                                <div>
                                  <div className="font-bold text-lg flex items-center gap-2" style={{ color: 'var(--text-main)' }}>
                                    {user.name || 'N/A'}
                                    {user.isApproved && (
                                      <span className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-600">
                                        Approved
                                      </span>
                                    )}
                                    {user.planPurchased && (
                                      <span
                                        className="px-2 py-1 text-xs rounded-full"
                                        style={{ backgroundColor: 'var(--palette-10-soft)', color: 'var(--palette-10)' }}
                                      >
                                        {user.planName || 'Premium'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-sm" style={{ color: 'var(--text-sub)' }}>
                                    {user.phone || 'N/A'}
                                  </div>
                                  <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                                    Coins: {user.coins || 0} | Bills: {user.totalBillsUploaded || 0}
                                  </div>
                                  <div className="text-sm" style={{ color: 'var(--palette-10)' }}>
                                    Entered referral code: {user.usedReferralCode?.trim() ? user.usedReferralCode : 'None'}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 flex-wrap">
                                <button
                                  onClick={() => handleToggleUpload(user._id)}
                                  className={`cursor-pointer ${
                                    user.canUploadBills
                                      ? 'palette-btn-success'
                                      : 'palette-btn-neutral'
                                  }`}
                                >
                                  {user.canUploadBills ? (
                                    <>
                                      <ToggleRight className="w-5 h-5" />
                                      Upload: ON
                                    </>
                                  ) : (
                                    <>
                                      <ToggleLeft className="w-5 h-5" />
                                      Upload: OFF
                                    </>
                                  )}
                                </button>
                                <button
                                  onClick={() => handleRejectUser(user._id)}
                                  className="palette-btn-danger cursor-pointer"
                                  title="Delete User"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'screenshots' && (
                <>
                  <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                    Payment Screenshots to Verify
                  </h2>
                  {pendingScreenshots.length === 0 ? (
                    <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                      <CreditCard className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">No pending payment screenshots</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingScreenshots.map((payment) => (
                        <div
                          key={payment._id}
                          className="p-6 rounded-2xl"
                          style={{ backgroundColor: 'var(--palette-60)', border: '1px solid var(--palette-30-border)' }}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div
                                className="w-12 h-12 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: 'var(--palette-10)' }}
                              >
                                <CreditCard className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <div className="font-bold text-lg flex items-center gap-2 flex-wrap" style={{ color: 'var(--text-main)' }}>
                                  <span>{payment.userId?.name || 'Unknown'}</span>
                                  <span
                                    className="px-2 py-1 text-xs rounded-full font-semibold"
                                    style={
                                      payment.status === 'Rejected'
                                        ? { backgroundColor: 'rgba(217, 119, 6, 0.14)', color: '#d97706' }
                                        : { backgroundColor: 'var(--palette-10-soft)', color: 'var(--palette-10)' }
                                    }
                                  >
                                    {payment.status || 'Pending'}
                                  </span>
                                </div>
                                <div className="text-sm" style={{ color: 'var(--text-sub)' }}>
                                  {payment.userId?.phone || payment.userId?.email || 'N/A'}
                                </div>
                                <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                                  {payment.planName || 'N/A'} Plan • ₹{payment.amount || 0}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <button
                                onClick={() => setSelectedPayment(payment)}
                                className="px-4 py-2 rounded-xl palette-btn-outline inline-flex items-center gap-2 cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                                View
                              </button>
                              <button
                                onClick={() => handleApprovePayment(payment._id)}
                                className="palette-btn-success cursor-pointer"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Approve
                              </button>
                              {payment.status !== 'Rejected' && (
                                <button
                                  onClick={() => handleRejectPayment(payment._id)}
                                  className="palette-btn-warning cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                  Reject
                                </button>
                              )}
                              <button
                                onClick={() => handleDeletePayment(payment._id)}
                                className="palette-btn-danger cursor-pointer"
                                title="Delete Payment"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeTab === 'withdrawals' && (
                <>
                  <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                    Pending Withdrawal Requests
                  </h2>
                  {pendingWithdrawalsList.length === 0 ? (
                    <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                      <Wallet className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">No pending withdrawal requests</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingWithdrawalsList.map((withdrawal) => (
                        <div
                          key={withdrawal._id}
                          className="p-6 rounded-2xl"
                          style={{ backgroundColor: 'var(--palette-60)', border: '1px solid var(--palette-30-border)' }}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div
                                className="w-12 h-12 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: 'var(--palette-10)' }}
                              >
                                <Wallet className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <div className="font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                                  {withdrawal.userId?.name || 'Unknown User'}
                                </div>
                                <div className="text-sm" style={{ color: 'var(--text-sub)' }}>
                                  {withdrawal.coins || 0} coins → ₹{withdrawal.amount || withdrawal.rupees || 0}
                                </div>
                                <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                                  {withdrawal.bankName || 'N/A'} •{' '}
                                  {withdrawal.createdAt ? new Date(withdrawal.createdAt).toLocaleDateString() : 'N/A'}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <button
                                onClick={() => handleApproveWithdrawal(withdrawal._id)}
                                className="palette-btn-success cursor-pointer"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Process Payment
                              </button>
                              <button
                                onClick={() => handleRejectWithdrawal(withdrawal._id)}
                                className="palette-btn-danger cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                                Reject
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeTab === 'rewards' && (
                <div className="max-w-2xl mx-auto">
                  <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                    Upload Weekly Reward
                  </h2>
                  <form onSubmit={handleRewardSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                        Title
                      </label>
                      <input
                        type="text"
                        value={rewardData.title}
                        onChange={(e) => setRewardData({ ...rewardData, title: e.target.value })}
                        placeholder="e.g. 50% Off Swiggy"
                        required
                        className="w-full px-4 py-3 rounded-2xl palette-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                        Description
                      </label>
                      <textarea
                        value={rewardData.description}
                        onChange={(e) => setRewardData({ ...rewardData, description: e.target.value })}
                        placeholder="Details about the reward..."
                        required
                        className="w-full px-4 py-3 rounded-2xl palette-input h-24"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                          Coupon Code
                        </label>
                        <input
                          type="text"
                          value={rewardData.couponCode}
                          onChange={(e) => setRewardData({ ...rewardData, couponCode: e.target.value })}
                          placeholder="SWIGGY50"
                          className="w-full px-4 py-3 rounded-2xl palette-input"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                          Reward URL/Link
                        </label>
                        <input
                          type="url"
                          value={rewardData.couponLink}
                          onChange={(e) => setRewardData({ ...rewardData, couponLink: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-4 py-3 rounded-2xl palette-input"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                          Valid For (Days)
                        </label>
                        <input
                          type="number"
                          value={rewardData.expiryDays}
                          onChange={(e) => setRewardData({ ...rewardData, expiryDays: parseInt(e.target.value) || 7 })}
                          min="1"
                          required
                          className="w-full px-4 py-3 rounded-2xl palette-input"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                        Reward Image
                      </label>
                      <div
                        className="border-2 border-dashed rounded-2xl p-6 text-center"
                        style={{ borderColor: 'var(--palette-30-border)', backgroundColor: 'var(--palette-60)' }}
                      >
                        <input
                          type="file"
                          id="reward-upload"
                          accept="image/*"
                          onChange={(e) => setRewardImage(e.target.files ? e.target.files[0] : null)}
                          className="hidden"
                          required
                        />
                        <label htmlFor="reward-upload" className="cursor-pointer">
                          {rewardImage ? (
                            <div className="text-green-600 font-semibold">{rewardImage.name}</div>
                          ) : (
                            <div style={{ color: 'var(--text-muted)' }}>Click to upload image</div>
                          )}
                        </label>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={uploadingReward}
                      className="w-full py-3 rounded-2xl font-bold palette-btn-primary disabled:opacity-70 cursor-pointer"
                    >
                      {uploadingReward ? 'Uploading...' : 'Upload Reward'}
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="max-w-2xl mx-auto">
                  <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-main)' }}>
                    Admin Settings
                  </h2>
                  <GlassCard className="p-6">
                    <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-main)' }}>
                      Change Admin Password
                    </h3>
                    <form onSubmit={handleAdminPasswordChange} className="space-y-6">
                      <div>
                        <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-main)' }}>
                          New Password
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Enter strong new password"
                          required
                          className="w-full px-4 py-3 rounded-2xl palette-input"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={changingPassword}
                        className="w-full py-3 rounded-2xl palette-btn-danger disabled:opacity-70 cursor-pointer"
                      >
                        {changingPassword ? 'Updating...' : 'Update Password'}
                      </button>
                    </form>
                  </GlassCard>
                </div>
              )}
            </GlassCard>
          </motion.div>
        </div>
      </div>

      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-6"
          style={{
            backgroundColor: 'rgba(2, 6, 23, 0.78)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
          onClick={() => setSelectedPayment(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <GlassCard className="p-6" style={{ backgroundColor: 'var(--palette-60)' }}>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xl font-bold" style={{ color: 'var(--text-main)' }}>
                    Payment Screenshot &mdash; {selectedPayment.userId?.name || 'User'}
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    {selectedPayment.planName || 'N/A'} Plan • ₹{selectedPayment.amount || 0}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedPayment(null)}
                  className="p-2 rounded-full cursor-pointer"
                  style={{ color: 'var(--text-main)' }}
                  aria-label="Close screenshot preview"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <img
                src={selectedPayment.screenshot}
                alt="Payment Screenshot"
                className="w-full rounded-2xl mb-4"
                style={{ maxHeight: '62vh', objectFit: 'contain' }}
              />
              <div className="flex items-center justify-end gap-3 flex-wrap">
                <button
                  onClick={() => handleApprovePayment(selectedPayment._id)}
                  className="palette-btn-success cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </button>
                {selectedPayment.status !== 'Rejected' && (
                  <button
                    onClick={() => handleRejectPayment(selectedPayment._id)}
                    className="palette-btn-warning cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                )}
                <button
                  onClick={() => handleDeletePayment(selectedPayment._id)}
                  className="palette-btn-danger cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </div>
  );
}
