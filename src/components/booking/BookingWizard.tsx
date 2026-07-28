import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { servicesData } from '../../data/services.data'
import type { ServiceCategory } from '../../data/services.data'
import { staffData } from '../../data/staff.data'
import { useBookingStore } from '../../store/bookingStore'
import { useDemoModal } from '../../hooks/useDemoModal'
import { DaySlider } from './DaySlider'

const clientSchema = z.object({
  imię: z.string().min(2, 'Imię musi mieć co najmniej 2 znaki'),
  telefon: z.string().regex(/^[0-9+\s-]{9,15}$/, 'Nieprawidłowy numer telefonu'),
  email: z.string().email('Nieprawidłowy adres email'),
  notatka: z.string().optional(),
})

type ClientFormData = z.infer<typeof clientSchema>

const STEPS = ['Usługa', 'Stylista', 'Termin', 'Dane']

const availabilityStyle: Record<string, string> = {
  available: 'text-salon-sage-light-text bg-salon-sage-light border-salon-sage-light-text/30 dark:text-salon-sage-dark-text dark:bg-salon-sage-dark dark:border-salon-sage-dark-text/30',
  limited: 'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-900/30 dark:border-amber-800',
  unavailable: 'text-gray-400 bg-gray-50 border-gray-200 dark:text-gray-500 dark:bg-gray-800/50 dark:border-gray-700',
}
const availabilityLabel: Record<string, string> = {
  available: 'Dostępny dzisiaj',
  limited: 'Ostatnie miejsca',
  unavailable: 'Brak miejsc',
}

const categories: ServiceCategory[] = ['Damskie', 'Męskie', 'Koloryzacja', 'Barber', 'Pielęgnacja']

export function BookingWizard() {
  const { step, service, stylist, day, time, setService, setStylist, nextStep, prevStep } = useBookingStore()
  const { triggerDemo } = useDemoModal()
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | 'Wszystkie'>('Wszystkie')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    mode: 'onChange',
  })

  const filteredServices = servicesData.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = activeCategory === 'Wszystkie' || s.category === activeCategory
    return matchesSearch && matchesCategory
  })

  const onSubmit = () => {
    triggerDemo()
  }

  return (
    <div className="max-w-3xl mx-auto">
      <ol className="flex items-center gap-2 mb-8" aria-label="Postęp rezerwacji">
        {STEPS.map((label, i) => {
          const stepNum = i + 1
          const done = step > stepNum
          const active = step === stepNum
          return (
            <li key={label} className="flex items-center gap-2" aria-current={active ? 'step' : undefined}>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-all ${
                  done
                    ? 'bg-[var(--color-espresso)] border-[var(--color-espresso)] text-[var(--color-cream)]'
                    : active
                    ? 'border-[var(--color-gold)] text-[var(--color-text)]'
                    : 'border-[var(--color-taupe)]/30 text-salon-taupe-light-text dark:text-salon-taupe-dark-text'
                }`}
                aria-hidden="true"
              >
                {done ? <Check size={14} /> : stepNum}
              </div>
              <span className={`text-sm hidden sm:inline ${active ? 'text-[var(--color-text)] font-medium' : 'text-salon-taupe-light-text dark:text-salon-taupe-dark-text'}`}>
                {label}
                <span className="sr-only">{done ? ' (ukończony)' : active ? ' (aktualny krok)' : ''}</span>
              </span>
              {i < STEPS.length - 1 && (
                <div className={`h-px w-8 sm:w-16 ${step > stepNum ? 'bg-[var(--color-espresso)]' : 'bg-[var(--color-taupe)]/30'}`} aria-hidden="true" />
              )}
            </li>
          )
        })}
      </ol>
      <p aria-live="polite" className="sr-only">
        Krok {step} z {STEPS.length}: {STEPS[step - 1]}
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-[var(--color-text)]">Wybierz usługę</h2>
              <div className="relative">
                <label htmlFor="service-search" className="sr-only">
                  Szukaj usługi
                </label>
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-salon-taupe-light-text dark:text-salon-taupe-dark-text" aria-hidden="true" />
                <input
                  id="service-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Szukaj usługi..."
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-[var(--color-taupe)]/30 bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-gold)]"
                />
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filtruj wg kategorii">
                {(['Wszystkie', ...categories] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    aria-pressed={activeCategory === cat}
                    className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                      activeCategory === cat
                        ? 'bg-[var(--color-espresso)] text-[var(--color-cream)] border-[var(--color-espresso)]'
                        : 'border-[var(--color-taupe)]/30 text-salon-taupe-light-text dark:text-salon-taupe-dark-text hover:border-[var(--color-gold)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {filteredServices.map((svc) => (
                  <button
                    key={svc.id}
                    onClick={() => { setService(svc); nextStep() }}
                    aria-pressed={service?.id === svc.id}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      service?.id === svc.id
                        ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/5'
                        : 'border-[var(--color-taupe)]/20 hover:border-[var(--color-gold)]/50 bg-[var(--color-surface)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium text-[var(--color-text)]">{svc.name}</div>
                        <div className="text-sm text-salon-taupe-light-text dark:text-salon-taupe-dark-text mt-0.5">{svc.duration} min</div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="font-semibold text-[var(--color-text)]">
                          {svc.price} zł{svc.priceMax ? ` – ${svc.priceMax} zł` : ''}
                        </div>
                        <div className="flex gap-1 mt-1 justify-end flex-wrap">
                          {svc.badges.map((badge) => (
                            <span key={badge} className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-gold)]/20 text-[var(--color-text)]">
                              {badge}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-[var(--color-text)]">Wybierz stylistę</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => { setStylist(null); nextStep() }}
                  aria-pressed={stylist === null}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    stylist === null
                      ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/5'
                      : 'border-[var(--color-taupe)]/20 hover:border-[var(--color-gold)]/50 bg-[var(--color-surface)]'
                  }`}
                >
                  <div className="font-medium text-[var(--color-text)]">Dowolny stylista</div>
                  <div className="text-sm text-salon-taupe-light-text dark:text-salon-taupe-dark-text mt-0.5">Przydzielimy najlepszego dostępnego</div>
                </button>
                {staffData.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => { if (member.availability !== 'unavailable') { setStylist(member); nextStep() } }}
                    disabled={member.availability === 'unavailable'}
                    aria-pressed={stylist?.id === member.id}
                    aria-label={`${member.name}, ${member.role} - ${availabilityLabel[member.availability]}`}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      stylist?.id === member.id
                        ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/5'
                        : member.availability === 'unavailable'
                        ? 'border-[var(--color-taupe)]/10 opacity-50 cursor-not-allowed bg-[var(--color-surface)]'
                        : 'border-[var(--color-taupe)]/20 hover:border-[var(--color-gold)]/50 bg-[var(--color-surface)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img src={member.image} alt={member.name} className="w-10 h-10 rounded-full object-cover" loading="lazy" />
                      <div>
                        <div className="font-medium text-[var(--color-text)]">{member.name}</div>
                        <div className="text-xs text-salon-taupe-light-text dark:text-salon-taupe-dark-text">{member.role}</div>
                      </div>
                    </div>
                    <div className={`mt-2 text-xs px-2 py-0.5 rounded-full border inline-block ${availabilityStyle[member.availability]}`}>
                      {availabilityLabel[member.availability]}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-[var(--color-text)]">Wybierz termin</h2>
              <DaySlider />
              {day && time && (
                <div className="mt-4 p-3 rounded-lg bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/30 text-sm text-[var(--color-text)]">
                  Wybrany termin: <strong>{day}</strong> o <strong>{time}</strong>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-[var(--color-text)]">Twoje dane</h2>
                <div className="mt-3 p-4 rounded-xl bg-[var(--color-surface)] border border-[var(--color-taupe)]/20 text-sm space-y-1">
                  <div className="text-salon-taupe-light-text dark:text-salon-taupe-dark-text">Podsumowanie rezerwacji</div>
                  {service && <div><strong>Usługa:</strong> {service.name} ({service.price} zł)</div>}
                  <div><strong>Stylista:</strong> {stylist ? stylist.name : 'Dowolny stylista'}</div>
                  {day && <div><strong>Termin:</strong> {day} {time && `o ${time}`}</div>}
                </div>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="booking-imie" className="block text-sm font-medium text-[var(--color-text)] mb-1">
                    Imię *
                  </label>
                  <input
                    id="booking-imie"
                    {...register('imię')}
                    aria-invalid={!!errors.imię}
                    aria-describedby={errors.imię ? 'booking-imie-error' : undefined}
                    className="w-full px-4 py-2 rounded-lg border border-[var(--color-taupe)]/30 bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-gold)]"
                    placeholder="Twoje imię"
                  />
                  {errors.imię && (
                    <p id="booking-imie-error" role="alert" className="text-red-500 text-xs mt-1">
                      {errors.imię.message}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="booking-telefon" className="block text-sm font-medium text-[var(--color-text)] mb-1">
                    Telefon *
                  </label>
                  <input
                    id="booking-telefon"
                    {...register('telefon')}
                    type="tel"
                    aria-invalid={!!errors.telefon}
                    aria-describedby={errors.telefon ? 'booking-telefon-error' : undefined}
                    className="w-full px-4 py-2 rounded-lg border border-[var(--color-taupe)]/30 bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-gold)]"
                    placeholder="+48 000 000 000"
                  />
                  {errors.telefon && (
                    <p id="booking-telefon-error" role="alert" className="text-red-500 text-xs mt-1">
                      {errors.telefon.message}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="booking-email" className="block text-sm font-medium text-[var(--color-text)] mb-1">
                    Email *
                  </label>
                  <input
                    id="booking-email"
                    {...register('email')}
                    type="email"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'booking-email-error' : undefined}
                    className="w-full px-4 py-2 rounded-lg border border-[var(--color-taupe)]/30 bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-gold)]"
                    placeholder="twoj@email.pl"
                  />
                  {errors.email && (
                    <p id="booking-email-error" role="alert" className="text-red-500 text-xs mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="booking-notatka" className="block text-sm font-medium text-[var(--color-text)] mb-1">
                    Notatka dla stylisty
                  </label>
                  <textarea
                    id="booking-notatka"
                    {...register('notatka')}
                    rows={3}
                    className="w-full px-4 py-2 rounded-lg border border-[var(--color-taupe)]/30 bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-gold)] resize-none"
                    placeholder="Dodatkowe informacje..."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[var(--color-espresso)] text-[var(--color-cream)] font-medium hover:bg-[var(--color-brown)] transition-colors"
                >
                  Potwierdź rezerwację
                </button>
              </form>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-6">
        {step > 1 && (
          <button
            onClick={prevStep}
            className="flex items-center gap-1 px-4 py-2 rounded-lg border border-[var(--color-taupe)]/30 text-salon-taupe-light-text dark:text-salon-taupe-dark-text hover:border-[var(--color-gold)] transition-colors text-sm"
          >
            <ChevronLeft size={16} />
            Wstecz
          </button>
        )}
        {step < 4 && step !== 1 && (
          <button
            onClick={nextStep}
            disabled={step === 3 && (!day || !time)}
            className="ml-auto flex items-center gap-1 px-4 py-2 rounded-lg bg-[var(--color-espresso)] text-[var(--color-cream)] hover:bg-[var(--color-brown)] transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Dalej
            <ChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
