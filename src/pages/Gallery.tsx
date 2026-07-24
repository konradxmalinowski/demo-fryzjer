import { MasonryGallery } from '../components/gallery/MasonryGallery'
import { PageMeta } from '../components/seo/PageMeta'

export default function Gallery() {
  return (
    <div className="pt-24 pb-16 px-4">
      <PageMeta
        title="Galeria realizacji"
        description="Galeria realizacji Studio Fryzjerskie Elegance - strzyżenia, koloryzacje i stylizacje barberskie z podziałem na kategorie."
        path="/galeria"
      />
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-serif font-semibold text-[var(--color-text)] mb-2">
          Galeria
        </h1>
        <p className="text-[var(--color-taupe)] mb-8">
          Odkryj nasze realizacje - od klasycznych stylizacji po nowoczesne transformacje.
        </p>
        <MasonryGallery />
      </div>
    </div>
  )
}
