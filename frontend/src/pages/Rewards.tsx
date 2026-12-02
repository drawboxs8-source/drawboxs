import { motion } from 'motion/react';
import {
  ArrowLeft,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Gift,
  HelpCircle,
  Trash2,
  X,
} from 'lucide-react';
import Header from '../components/Header';
import { useEffect, useState } from 'react';
import { API } from '../services/api';
import toast from 'react-hot-toast';

type ScratchCard = {
  title?: string;
  description?: string;
  image?: string;
  couponCode?: string;
  couponLink?: string;
};

type Reward = {
  _id: string;
  scratchCardId?: ScratchCard;
  expiresAt: string;
  isUsed: boolean;
};

const formatRewardDate = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function Rewards() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

  useEffect(() => {
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    try {
      const res = await API.get('/rewards/my-cards');
      setRewards(res.data);
    } catch (err) {
      console.log(err);
      toast.error('Failed to load rewards');
    } finally {
      setLoading(false);
    }
  };

  const handleReveal = async (rewardId: string) => {
    const toastId = toast.loading('Revealing your reward...');
    try {
      const res = await API.post(`/rewards/reveal/${rewardId}`);
      toast.dismiss(toastId);
      toast.success('Reward revealed!');

      setRewards((prev) => prev.map((reward) => (reward._id === rewardId ? res.data.reward : reward)));
      if (selectedReward?._id === rewardId) {
        setSelectedReward(res.data.reward);
      }
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err.response?.data?.message || 'Failed to reveal');
    }
  };

  const handleDelete = async (rewardId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this reward?')) return;
    const toastId = toast.loading('Deleting reward...');
    try {
      await API.delete(`/rewards/${rewardId}`);
      toast.dismiss(toastId);
      toast.success('Reward deleted!');
      setSelectedReward(null);
      fetchRewards();
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen pb-20 flex items-center justify-center"
        style={{ backgroundColor: 'var(--palette-60)' }}
      >
        <div
          className="w-16 h-16 rounded-full border-4 border-t-transparent animate-spin"
          style={{ borderColor: 'var(--palette-10)', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  const getCardInfo = (reward: Reward) => {
    const card = reward?.scratchCardId ?? {};
    const isExpired = new Date(reward.expiresAt) < new Date();
    const isUsed = reward.isUsed;
    const hasCode = Boolean(card.couponCode && card.couponCode !== 'NO');
    const displayCode = hasCode ? card.couponCode : 'NO CODE NEEDED';
    return { card, isExpired, isUsed, hasCode, displayCode };
  };

  const openRewardLink = (couponLink?: string) => {
    if (couponLink) {
      window.open(couponLink, '_blank');
      return;
    }

    toast.success('Offer noted! Check your email or retailer for details.');
  };

  return (
    <div
      className="min-h-screen pb-20 font-sans"
      style={{ backgroundColor: 'var(--palette-60)', color: 'var(--text-main)' }}
    >
      <Header />

      <div className="relative overflow-hidden pt-8 px-4 sm:px-6">
        <div className="relative max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 sm:mb-10 rounded-[28px] p-6 sm:p-8 shadow-lg"
            style={{
              backgroundColor: 'var(--palette-30)',
              border: '1px solid var(--palette-30-border)',
            }}
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div
                  className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em]"
                  style={{
                    backgroundColor: 'var(--palette-10-soft)',
                    border: '1px solid var(--palette-10-border)',
                    color: 'var(--palette-10)',
                  }}
                >
                  <Gift className="h-3.5 w-3.5" />
                  Weekly Offers
                </div>
                <h1 className="flex items-center gap-3 text-3xl font-black tracking-tight sm:text-4xl" style={{ color: 'var(--text-main)' }}>
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg"
                    style={{ backgroundColor: 'var(--palette-10)', color: '#ffffff' }}
                  >
                    <Gift className="h-6 w-6 text-white" />
                  </span>
                  My Rewards
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-6 sm:text-base" style={{ color: 'var(--text-sub)' }}>
                  Tap any coupon to view the uploaded offer details, coupon code, expiry date, and store link in
                  one readable reward screen.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:flex">
                <div
                  className="rounded-2xl px-4 py-3"
                  style={{
                    backgroundColor: 'var(--palette-60)',
                    border: '1px solid var(--palette-30-border)',
                  }}
                >
                  <div className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--text-muted)' }}>
                    Total
                  </div>
                  <div className="mt-1 text-2xl font-bold" style={{ color: 'var(--text-main)' }}>
                    {rewards.length}
                  </div>
                </div>
                <div
                  className="rounded-2xl px-4 py-3"
                  style={{
                    backgroundColor: 'var(--palette-10-soft)',
                    border: '1px solid var(--palette-10-border)',
                  }}
                >
                  <div className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--palette-10)' }}>
                    Unlocked
                  </div>
                  <div className="mt-1 text-2xl font-bold" style={{ color: 'var(--palette-10)' }}>
                    {rewards.filter((reward) => reward.isUsed).length}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {rewards.length === 0 ? (
            <div
              className="rounded-[28px] px-6 py-20 text-center shadow-sm"
              style={{
                backgroundColor: 'var(--palette-30)',
                border: '1px solid var(--palette-30-border)',
                color: 'var(--text-muted)',
              }}
            >
              <Gift className="mx-auto mb-4 h-16 w-16 opacity-50" style={{ color: 'var(--palette-10)' }} />
              <p className="text-lg font-semibold" style={{ color: 'var(--text-main)' }}>
                No rewards assigned yet.
              </p>
              <p className="mt-2 text-sm">Wait for the admin to upload new weekly rewards.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {rewards.map((reward, index) => {
                const { card, isExpired, isUsed } = getCardInfo(reward);

                return (
                  <motion.div
                    key={reward._id}
                    role="button"
                    tabIndex={0}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    onClick={() => setSelectedReward(reward)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelectedReward(reward);
                      }
                    }}
                    className={`group relative overflow-hidden rounded-[18px] text-left shadow-md transition-all duration-300 ${
                      isExpired ? 'opacity-65' : 'hover:-translate-y-0.5'
                    }`}
                    style={{
                      backgroundColor: 'var(--palette-30)',
                      border: '1px solid var(--palette-30-border)',
                    }}
                  >
                    <div className="relative flex h-full flex-col">
                      <div className="flex items-center justify-between gap-2 px-2.5 pt-2.5 sm:px-3 sm:pt-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] sm:text-[10px] ${
                            isExpired
                              ? 'bg-red-500/15 text-red-600'
                              : isUsed
                                ? 'bg-green-500/15 text-green-600'
                                : 'bg-blue-500/15 text-blue-600'
                          }`}
                        >
                          {isExpired ? 'Expired' : isUsed ? 'Unlocked' : 'Locked'}
                        </span>
                        <button
                          type="button"
                          aria-label="Remove reward"
                          onClick={(event) => handleDelete(reward._id, event)}
                          className="shrink-0 rounded-full p-1 text-red-600 transition hover:bg-red-500/15 cursor-pointer"
                          style={{ backgroundColor: 'var(--palette-60)' }}
                        >
                          <X className="h-5 w-5 stroke-[3]" />
                        </button>
                      </div>

                      <div className="px-2.5 pt-2.5 sm:px-3 sm:pt-3">
                        <div
                          className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-inner"
                          style={{
                            backgroundColor: 'var(--palette-60)',
                            border: '1px solid var(--palette-30-border)',
                          }}
                        >
                          {card.image ? (
                            <img
                              src={card.image}
                              alt={card.title || 'Reward'}
                              className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center" style={{ color: 'var(--text-muted)' }}>
                              <Gift className="h-8 w-8" />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col px-2.5 pb-3 pt-2.5 sm:px-3 sm:pb-3 sm:pt-3">
                        <h3 className="line-clamp-2 text-[13px] font-bold leading-snug sm:text-sm" style={{ color: 'var(--text-main)' }}>
                          {card.title || 'Untitled reward'}
                        </h3>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {selectedReward && (() => {
        const { card, isExpired, isUsed, hasCode, displayCode } = getCardInfo(selectedReward);

        return (
          <div
            className="fixed inset-0 z-[2147483600] overflow-y-auto"
            style={{ backgroundColor: 'var(--palette-60)', color: 'var(--text-main)' }}
          >
            <div
              className="mx-auto flex min-h-full w-full max-w-6xl flex-col"
              style={{ backgroundColor: 'var(--palette-60)', color: 'var(--text-main)' }}
            >
              <div
                className="sticky top-0 z-10 flex shrink-0 items-center justify-between px-4 py-4 shadow-sm sm:px-6"
                style={{
                  backgroundColor: 'var(--palette-60)',
                  borderBottom: '1px solid var(--palette-30-border)',
                }}
              >
                <button
                  onClick={() => setSelectedReward(null)}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold palette-btn-outline cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleDelete(selectedReward._id, e)}
                    className="rounded-full p-2.5 transition hover:text-red-600 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--palette-30)',
                      border: '1px solid var(--palette-30-border)',
                      color: 'var(--text-sub)',
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    className="rounded-full p-2.5 transition cursor-pointer"
                    style={{
                      backgroundColor: 'var(--palette-30)',
                      border: '1px solid var(--palette-30-border)',
                      color: 'var(--text-sub)',
                    }}
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid flex-1 lg:grid-cols-[1.05fr_0.95fr]" style={{ backgroundColor: 'var(--palette-60)' }}>
                <div
                  className="p-4 sm:p-6"
                  style={{
                    backgroundColor: 'var(--palette-30)',
                    borderBottom: '1px solid var(--palette-30-border)',
                  }}
                >
                  <div
                    className="overflow-hidden rounded-[28px] p-4 shadow-sm"
                    style={{
                      backgroundColor: 'var(--palette-60)',
                      border: '1px solid var(--palette-30-border)',
                    }}
                  >
                    <div className="overflow-hidden rounded-[24px] p-4" style={{ backgroundColor: 'var(--palette-60)' }}>
                      {card.image ? (
                        <img
                          src={card.image}
                          alt={card.title || 'Reward'}
                          className="h-[180px] w-full rounded-[18px] object-contain sm:h-[260px] lg:h-[320px]"
                        />
                      ) : (
                        <div className="flex h-[180px] items-center justify-center rounded-[18px] sm:h-[260px] lg:h-[320px]" style={{ backgroundColor: 'var(--palette-30)', color: 'var(--text-muted)' }}>
                          <Gift className="h-12 w-12" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div
                      className="rounded-2xl p-4"
                      style={{ backgroundColor: 'var(--palette-60)', border: '1px solid var(--palette-30-border)' }}
                    >
                      <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>Status</div>
                      <div className="mt-2 text-base font-semibold" style={{ color: 'var(--text-main)' }}>
                        {isExpired ? 'Expired' : isUsed ? 'Unlocked' : 'Ready to unlock'}
                      </div>
                    </div>
                    <div
                      className="rounded-2xl p-4"
                      style={{ backgroundColor: 'var(--palette-60)', border: '1px solid var(--palette-30-border)' }}
                    >
                      <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>Code Type</div>
                      <div className="mt-2 text-base font-semibold" style={{ color: 'var(--text-main)' }}>
                        {hasCode ? 'Coupon code' : 'No code needed'}
                      </div>
                    </div>
                    <div
                      className="rounded-2xl p-4"
                      style={{ backgroundColor: 'var(--palette-60)', border: '1px solid var(--palette-30-border)' }}
                    >
                      <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>Expires</div>
                      <div className="mt-2 text-base font-semibold" style={{ color: 'var(--text-main)' }}>
                        {formatRewardDate(selectedReward.expiresAt)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col p-4 pb-10 sm:p-6 sm:pb-10" style={{ backgroundColor: 'var(--palette-60)' }}>
                  <div className="mb-6">
                    <div
                      className="inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]"
                      style={{
                        backgroundColor: 'var(--palette-10-soft)',
                        border: '1px solid var(--palette-10-border)',
                        color: 'var(--palette-10)',
                      }}
                    >
                      Reward details
                    </div>
                    <h2 className="mt-4 text-2xl font-black leading-tight sm:text-3xl" style={{ color: 'var(--text-main)' }}>
                      {card.title || 'Untitled reward'}
                    </h2>
                    <p className="mt-3 text-sm leading-7 sm:text-base" style={{ color: 'var(--text-sub)' }}>
                      {card.description || 'No detailed description has been added for this reward yet.'}
                    </p>
                  </div>

                  {isExpired ? (
                    <div className="rounded-[24px] border border-red-500/30 bg-red-500/10 p-5 text-red-600">
                      This offer expired on {formatRewardDate(selectedReward.expiresAt)}.
                    </div>
                  ) : (
                    <div
                      className="rounded-[28px] p-5"
                      style={{ backgroundColor: 'var(--palette-30)', border: '1px solid var(--palette-30-border)' }}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>
                            Coupon access
                          </div>
                          <div className="mt-2 break-all text-2xl font-black tracking-[0.12em]" style={{ color: 'var(--text-main)' }}>
                            {isUsed ? displayCode : '********'}
                          </div>
                        </div>
                        {isUsed && hasCode ? (
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(displayCode || '');
                              toast.success('Coupon code copied!');
                            }}
                            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold palette-btn-outline cursor-pointer"
                          >
                            <Copy className="h-4 w-4" />
                            Copy
                          </button>
                        ) : null}
                      </div>

                      <p className="mt-3 text-sm leading-6" style={{ color: 'var(--text-sub)' }}>
                        {isUsed
                          ? 'Use this code at checkout, or tap the button below to open the offer page.'
                          : 'Unlock the reward first, then copy the code or open the retailer page.'}
                      </p>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {!isUsed ? (
                          <button
                            onClick={() => handleReveal(selectedReward._id)}
                            className="rounded-2xl px-5 py-4 text-sm font-bold palette-btn-primary cursor-pointer"
                          >
                            Unlock Reward
                          </button>
                        ) : (
                          <button
                            onClick={() => openRewardLink(card.couponLink)}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-4 text-sm font-bold palette-btn-primary cursor-pointer"
                          >
                            Open Offer
                            <ExternalLink className="h-4 w-4" />
                          </button>
                        )}

                        <button
                          onClick={() => openRewardLink(card.couponLink)}
                          className="rounded-2xl px-5 py-4 text-sm font-semibold palette-btn-outline cursor-pointer"
                        >
                          {isUsed ? 'Visit Store' : 'Preview Offer'}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 space-y-3">
                    <div
                      className="rounded-2xl p-4"
                      style={{ backgroundColor: 'var(--palette-30)', border: '1px solid var(--palette-30-border)' }}
                    >
                      <div className="flex items-center gap-3 text-sm font-semibold" style={{ color: 'var(--text-main)' }}>
                        <Clock className="h-4 w-4" style={{ color: 'var(--palette-10)' }} />
                        {isExpired ? 'Expired on' : 'Expires on'} {formatRewardDate(selectedReward.expiresAt)}
                      </div>
                    </div>

                    <div
                      className="rounded-2xl p-4"
                      style={{ backgroundColor: 'var(--palette-30)', border: '1px solid var(--palette-30-border)' }}
                    >
                      <div className="flex items-center gap-3 text-sm font-semibold" style={{ color: 'var(--text-main)' }}>
                        <FileText className="h-4 w-4" style={{ color: 'var(--palette-10)' }} />
                        Coupon description
                      </div>
                      <p className="mt-2 text-sm leading-6" style={{ color: 'var(--text-sub)' }}>
                        {card.description || 'No extra offer details are available right now.'}
                      </p>
                    </div>

                    <div
                      className="rounded-2xl p-4"
                      style={{ backgroundColor: 'var(--palette-30)', border: '1px solid var(--palette-30-border)' }}
                    >
                      <div className="flex items-center gap-3 text-sm font-semibold" style={{ color: 'var(--text-main)' }}>
                        <ExternalLink className="h-4 w-4" style={{ color: 'var(--palette-10)' }} />
                        URL link
                      </div>
                      {card.couponLink ? (
                        <button
                          onClick={() => openRewardLink(card.couponLink)}
                          className="mt-2 break-all text-left text-sm font-semibold leading-6 underline-offset-4 hover:underline cursor-pointer"
                          style={{ color: 'var(--palette-10)' }}
                        >
                          {card.couponLink}
                        </button>
                      ) : (
                        <p className="mt-2 text-sm leading-6" style={{ color: 'var(--text-muted)' }}>
                          No URL was uploaded for this coupon.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
