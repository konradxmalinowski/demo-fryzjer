import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Link, Music, Calendar } from 'lucide-react'
import type { StaffMember } from '../../data/staff.data'
import { useBookingStore } from '../../store/bookingStore'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import recentWork1 from '../../assets/staff/anna-kowalska.webp'
import recentWork2 from '../../assets/staff/marta-nowak.webp'
import recentWork3 from '../../assets/staff/julia-wisniowska.webp'

const recentWorks = [recentWork1, recentWork2, recentWork3]

interface Props {
  member: StaffMember | null
  onClose: () => void
}

export function StaffDrawer({ member, onClose }: Props) {
  const navigate = useNavigate()
  const { setStylist, goToStep } = useBookingStore()
  const containerRef = useFocusTrap<HTMLElement>(member !== null)

  const handleBook = () => {
    if (!member) return
    setStylist(member)
    goToStep(3)
    navigate('/rezerwacja')
    onClose()
  }

  useEffect(() => {
    if (!member) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [member, onClose])

  return (
    <AnimatePresence>
      {member && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            aria-hidden="true"
          />
          <motion.aside
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[var(--color-surface)] shadow-2xl flex flex-col overflow-y-auto outline-none"
            aria-label={`Profil: ${member.name}`}
          >
            <div className="flex items-center justify-between p-4 border-b border-[var(--color-taupe)]/20">
              <h2 className="text-lg font-semibold text-[var(--color-text)]">
                {member.name}
              </h2>
              <button
                onClick={onClose}
                aria-label="Zamknij panel"
                className="p-2 rounded-full hover:bg-[var(--color-taupe)]/20 transition-colors text-[var(--color-text)]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-[var(--color-gold)]"
                  loading="lazy"
                />
                <div>
                  <div className="text-[var(--color-taupe)] text-sm">{member.role}</div>
                  <div className="text-sm mt-1 text-[var(--color-text)]">
                    Doświadczenie: <strong>{member.experience}</strong>
                  </div>
                  <div className="flex gap-3 mt-2">
                    <a
                      href={member.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="text-[var(--color-taupe)] hover:text-[var(--color-gold)] transition-colors"
                    >
                      <Link size={18} />
                    </a>
                    <a
                      href={member.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="TikTok"
                      className="text-[var(--color-taupe)] hover:text-[var(--color-gold)] transition-colors"
                    >
                      <Music size={18} />
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-[var(--color-taupe)] leading-relaxed">{member.bio}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--color-text)] mb-2 uppercase tracking-wide">
                  Specjalizacje
                </h3>
                <div className="flex flex-wrap gap-2">
                  {member.specializations.map((spec) => (
                    <span
                      key={spec}
                      className="text-xs px-3 py-1 rounded-full bg-[var(--color-gold)]/20 text-[var(--color-text)] border border-[var(--color-gold)]/30"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--color-text)] mb-3 uppercase tracking-wide">
                  Ostatnie realizacje
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {recentWorks.map((src, i) => (
                    <div
                      key={src}
                      className="aspect-square rounded-lg bg-[var(--color-taupe)]/20 overflow-hidden"
                    >
                      <img
                        src={src}
                        alt={`Realizacja ${i + 1}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleBook}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--color-espresso)] text-[var(--color-cream)] font-medium hover:bg-[var(--color-brown)] transition-colors"
              >
                <Calendar size={16} />
                Zarezerwuj u {member.name.split(' ')[0]}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
