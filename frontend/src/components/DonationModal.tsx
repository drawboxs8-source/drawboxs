import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, Heart, X } from 'lucide-react';
import donationScannerImg from '../assets/donation-scanner.jpg';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DonationModal({ isOpen, onClose }: DonationModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="donation-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="donation-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(event) => event.stopPropagation()}
            className="donation-modal-card"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close donation dialog"
              className="donation-modal-close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center" style={{ paddingTop: '0.25rem' }}>
              <div
                className="inline-flex items-center justify-center rounded-full text-xs font-semibold mb-3"
                style={{
                  gap: '0.375rem',
                  padding: '0.3rem 0.75rem',
                  backgroundColor: 'var(--palette-10-soft)',
                  color: 'var(--palette-10)',
                  border: '1px solid var(--palette-10-border)',
                }}
              >
                <Heart
                  className="w-4 h-4 flex-shrink-0"
                  style={{ color: '#ef4444', fill: '#ef4444' }}
                />
                <span>Support Our Cause</span>
              </div>

              <h2
                id="donation-modal-title"
                className="text-xl font-bold mb-4"
                style={{ color: 'var(--text-main)' }}
              >
                Drawboxs.in - Helping hands
              </h2>

              <div
                className="rounded-2xl overflow-hidden shadow-lg mb-4 bg-white"
                style={{
                  width: '100%',
                  maxWidth: '280px',
                  border: '1px solid var(--palette-30-border)',
                }}
              >
                <img
                  src={donationScannerImg}
                  alt="Drawboxs BHIM UPI QR Scanner - Google Pay, PhonePe, Paytm"
                  className="w-full h-auto block"
                />
              </div>

              <a
                href="https://razorpay.me/@Drawboxs"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full text-sm font-semibold mb-4 transition-colors"
                style={{
                  gap: '0.4rem',
                  padding: '0.45rem 1.1rem',
                  backgroundColor: 'var(--palette-10-soft)',
                  border: '1px solid var(--palette-10-border)',
                  color: 'var(--palette-10)',
                  textDecoration: 'none',
                }}
              >
                <span>https://razorpay.me/@Drawboxs</span>
                <ExternalLink className="w-4 h-4 flex-shrink-0" />
              </a>

              <div
                className="w-full rounded-2xl p-4 text-sm space-y-2"
                style={{
                  lineHeight: 1.6,
                  backgroundColor: 'var(--palette-30)',
                  border: '1px solid var(--palette-30-border)',
                  color: 'var(--text-sub)',
                }}
              >
                <p>🙏 A small donation from anyone can change someone&apos;s life.</p>
                <p className="font-medium" style={{ color: 'var(--palette-10)' }}>
                  God&apos;s blessings will always be upon you.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
