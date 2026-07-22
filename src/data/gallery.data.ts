import g1 from '../assets/gallery/g1.webp'
import g2 from '../assets/gallery/g2.webp'
import g3 from '../assets/gallery/g3.webp'
import g4 from '../assets/gallery/g4.webp'
import g5 from '../assets/gallery/g5.webp'
import g6 from '../assets/gallery/g6.webp'
import g7 from '../assets/gallery/g7.webp'
import g8 from '../assets/gallery/g8.webp'
import g9 from '../assets/gallery/g9.webp'
import g10 from '../assets/gallery/g10.webp'
import g11 from '../assets/gallery/g11.webp'
import g12 from '../assets/gallery/g12.webp'

export type GalleryCategory = 'Damskie' | 'Męskie' | 'Koloryzacje' | 'Barber'

export interface GalleryItem {
  id: string
  src: string
  alt: string
  category: GalleryCategory
  aspectRatio: 'square' | 'portrait' | 'landscape'
}

export const galleryData: GalleryItem[] = [
  {
    id: 'g1',
    src: g1,
    alt: 'Fryzura damska - cięcie bob',
    category: 'Damskie',
    aspectRatio: 'portrait',
  },
  {
    id: 'g2',
    src: g2,
    alt: 'Koloryzacja - balayage',
    category: 'Koloryzacje',
    aspectRatio: 'landscape',
  },
  {
    id: 'g3',
    src: g3,
    alt: 'Strzyżenie męskie - fade',
    category: 'Barber',
    aspectRatio: 'square',
  },
  {
    id: 'g4',
    src: g4,
    alt: 'Fryzura damska - długie fale',
    category: 'Damskie',
    aspectRatio: 'portrait',
  },
  {
    id: 'g5',
    src: g5,
    alt: 'Koloryzacja - ombre',
    category: 'Koloryzacje',
    aspectRatio: 'square',
  },
  {
    id: 'g6',
    src: g6,
    alt: 'Strzyżenie męskie klasyczne',
    category: 'Męskie',
    aspectRatio: 'landscape',
  },
  {
    id: 'g7',
    src: g7,
    alt: 'Pasemka i rozjaśnienia',
    category: 'Koloryzacje',
    aspectRatio: 'portrait',
  },
  {
    id: 'g8',
    src: g8,
    alt: 'Brodogolenie - barber',
    category: 'Barber',
    aspectRatio: 'square',
  },
  {
    id: 'g9',
    src: g9,
    alt: 'Fryzura damska - pixie cut',
    category: 'Damskie',
    aspectRatio: 'landscape',
  },
  {
    id: 'g10',
    src: g10,
    alt: 'Stylizacja i upięcia',
    category: 'Damskie',
    aspectRatio: 'portrait',
  },
  {
    id: 'g11',
    src: g11,
    alt: 'Fade z deseniem',
    category: 'Barber',
    aspectRatio: 'square',
  },
  {
    id: 'g12',
    src: g12,
    alt: 'Koloryzacja - pastelowe odcienie',
    category: 'Koloryzacje',
    aspectRatio: 'landscape',
  },
]
