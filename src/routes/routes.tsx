import { Home, Services, Booking, Gallery, Team, Contact } from './lazyPages'

export const routes = [
  { path: '/', component: Home, label: 'Start' },
  { path: '/uslugi', component: Services, label: 'Usługi' },
  { path: '/rezerwacja', component: Booking, label: 'Rezerwacja' },
  { path: '/galeria', component: Gallery, label: 'Galeria' },
  { path: '/zespol', component: Team, label: 'Zespół' },
  { path: '/kontakt', component: Contact, label: 'Kontakt' },
]
