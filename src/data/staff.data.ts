import annaKowalska from '../assets/staff/anna-kowalska.webp'
import martaNowak from '../assets/staff/marta-nowak.webp'
import juliaWisniowska from '../assets/staff/julia-wisniowska.webp'
import piotrZielinski from '../assets/staff/piotr-zielinski.webp'
import karolinaDabrowska from '../assets/staff/karolina-dabrowska.webp'

export interface StaffMember {
  id: string
  name: string
  role: string
  bio: string
  specializations: string[]
  experience: string
  instagram: string
  tiktok: string
  lastWorks: string[]
  availability: 'available' | 'limited' | 'unavailable'
  image: string
}

export const staffData: StaffMember[] = [
  {
    id: 'anna-kowalska',
    name: 'Anna Kowalska',
    role: 'Senior Stylistka',
    bio: 'Anna specjalizuje się w nowoczesnych technikach koloryzacji i stylizacji. Z pasją do fryzjerstwa od ponad 10 lat, jej prace zdobyły nagrody na ogólnopolskich konkursach.',
    specializations: ['Balayage', 'Koloryzacja', 'Strzyżenie damskie', 'Keratynowe prostowanie'],
    experience: '10 lat',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    lastWorks: ['balayage1', 'color1', 'cut1'],
    availability: 'available',
    image: annaKowalska,
  },
  {
    id: 'marta-nowak',
    name: 'Marta Nowak',
    role: 'Stylistka',
    bio: 'Marta to mistrzyni cięć geometrycznych i stylizacji na specjalne okazje. Uwielbia pracować z długimi włosami, tworząc ponadczasowe fryzury.',
    specializations: ['Cięcia geometryczne', 'Stylizacja ślubna', 'Upięcia', 'Przedłużanie włosów'],
    experience: '7 lat',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    lastWorks: ['updo1', 'geometric1', 'wedding1'],
    availability: 'limited',
    image: martaNowak,
  },
  {
    id: 'julia-wisniowska',
    name: 'Julia Wiśniewska',
    role: 'Kolorystka',
    bio: 'Julia jest ekspertką w dziedzinie koloryzacji. Jej specjalnością jest color correction i zaawansowane techniki blondu.',
    specializations: ['Color correction', 'Rozjaśnianie', 'Pasemka', 'Ombre'],
    experience: '8 lat',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    lastWorks: ['ombre1', 'blonde1', 'highlights1'],
    availability: 'available',
    image: juliaWisniowska,
  },
  {
    id: 'piotr-zielinski',
    name: 'Piotr Zieliński',
    role: 'Barber',
    bio: 'Piotr to nasz specjalista od męskich fryzur i brodogolenia. Łączy tradycyjne techniki barberskie z nowoczesnymi trendami.',
    specializations: ['Strzyżenie męskie', 'Fade', 'Brodogolenie', 'Hot towel shave'],
    experience: '6 lat',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    lastWorks: ['fade1', 'beard1', 'mens1'],
    availability: 'available',
    image: piotrZielinski,
  },
  {
    id: 'karolina-dabrowska',
    name: 'Karolina Dąbrowska',
    role: 'Stylistka & Kosmetyczka',
    bio: 'Karolina łączy fryzjerstwo z zabiegami pielęgnacyjnymi. Specjalizuje się w terapii włosów oraz naturalnych metodach pielęgnacji.',
    specializations: ['Terapia włosów', 'Keratyna', 'Pielęgnacja', 'Botox do włosów'],
    experience: '5 lat',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    lastWorks: ['treatment1', 'keratin1', 'care1'],
    availability: 'unavailable',
    image: karolinaDabrowska,
  },
]
