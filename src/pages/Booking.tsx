import { BookingWizard } from '../components/booking/BookingWizard'
import { PageMeta } from '../components/seo/PageMeta'

export default function Booking() {
  return (
    <div className="pt-24 pb-16 px-4">
      <PageMeta
        title="Rezerwacja online"
        description="Zarezerwuj wizytę w Studio Fryzjerskie Elegance - wybierz usługę, stylistę i dogodny termin w kilku krokach."
        path="/rezerwacja"
      />
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-serif font-semibold text-[var(--color-text)] mb-2">
          Zarezerwuj wizytę
        </h1>
        <p className="text-[var(--color-taupe)] mb-8">
          Wybierz usługę, stylistę i termin który Ci odpowiada.
        </p>
        <BookingWizard />
      </div>
    </div>
  )
}
