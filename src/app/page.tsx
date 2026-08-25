import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Wifi, Coffee, Car, Dumbbell, Utensils, Shield } from 'lucide-react';

const ROOM_TYPES = [
  {
    type: 'Standard',
    price: 45000,
    description: 'Comfortable and elegantly appointed for the modern traveler.',
    features: ['King Bed', 'City View', 'Free WiFi', 'Room Service'],
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80',
  },
  {
    type: 'Deluxe',
    price: 80000,
    description: 'Elevated comfort with premium furnishings and panoramic views.',
    features: ['King Bed', 'Pool View', 'Minibar', 'Lounge Access'],
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=600&q=80',
  },
  {
    type: 'Suite',
    price: 150000,
    description: 'A sanctuary of space and sophistication with separate living areas.',
    features: ['Master Bedroom', 'Living Room', 'Jacuzzi', 'Butler Service'],
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80',
  },
  {
    type: 'Presidential',
    price: 350000,
    description: 'The pinnacle of luxury. A residence within the hotel.',
    features: ['2 Bedrooms', 'Private Pool', 'Personal Chef', 'Limo Service'],
    image: 'https://images.unsplash.com/photo-1602872030490-4a484a7b3ba6?w=600&q=80',
  },
];

const AMENITIES = [
  { icon: Wifi, label: 'High-Speed WiFi' },
  { icon: Coffee, label: 'Rooftop Café' },
  { icon: Car, label: 'Valet Parking' },
  { icon: Dumbbell, label: 'Fitness Center' },
  { icon: Utensils, label: 'Fine Dining' },
  { icon: Shield, label: '24/7 Concierge' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <span className="font-display text-2xl font-bold text-stone-900 tracking-tight">
            Zen<span className="text-amber-700">vira</span>
          </span>
          <div className="hidden md:flex items-center gap-8 text-sm text-stone-600">
            <a href="#rooms" className="hover:text-stone-900 transition-colors">Rooms</a>
            <a href="#amenities" className="hover:text-stone-900 transition-colors">Amenities</a>
            <a href="#about" className="hover:text-stone-900 transition-colors">About</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/auth/signup">
              <Button size="sm">Book Now</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920&q=90)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        <div className="relative text-center text-white px-4 max-w-4xl mx-auto">
          <Badge variant="outline" className="border-amber-400 text-amber-300 mb-6 text-xs tracking-widest uppercase">
            Lagos, Nigeria
          </Badge>
          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Where Luxury<br />Meets Serenity
          </h1>
          <p className="text-lg md:text-xl text-stone-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            Experience world-class hospitality at Zenvira. Every stay is crafted to exceed your expectations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="px-10 bg-amber-700 hover:bg-amber-800">
                Reserve Your Stay
              </Button>
            </Link>
            <a href="#rooms">
              <Button size="lg" variant="outline" className="px-10 border-white text-white hover:bg-white/10 bg-transparent">
                Explore Rooms
              </Button>
            </a>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 text-white/60 text-sm">
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}
          </div>
          <span>5-Star Luxury Hotel</span>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-amber-700 text-white py-6">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '200+', label: 'Rooms & Suites' },
            { value: '15+', label: 'Years of Excellence' },
            { value: '50K+', label: 'Happy Guests' },
            { value: '4.9/5', label: 'Guest Rating' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="font-display text-3xl font-bold">{stat.value}</div>
              <div className="text-amber-200 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Rooms */}
      <section id="rooms" className="py-24 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4 text-xs tracking-widest uppercase">Accommodations</Badge>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-stone-900 mb-4">Our Rooms & Suites</h2>
          <p className="text-stone-500 max-w-xl mx-auto">Each room is a masterpiece — designed to offer ultimate comfort and elegance.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {ROOM_TYPES.map((room) => (
            <div key={room.type} className="group rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className="relative overflow-hidden h-56">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={room.image}
                  alt={room.type}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <Badge className="bg-white/90 text-stone-800 shadow-sm">{room.type}</Badge>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-stone-900">{room.type} Room</h3>
                    <p className="text-stone-500 text-sm mt-1">{room.description}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <div className="font-display text-xl font-bold text-amber-700">
                      ₦{room.price.toLocaleString()}
                    </div>
                    <div className="text-xs text-stone-400">per night</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  {room.features.map((f) => (
                    <span key={f} className="text-xs bg-stone-100 text-stone-600 px-2.5 py-1 rounded-full">{f}</span>
                  ))}
                </div>
                <Link href="/auth/signup" className="block mt-5">
                  <Button variant="outline" className="w-full">Book This Room</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Amenities */}
      <section id="amenities" className="py-24 bg-stone-900 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="border-amber-400 text-amber-300 mb-4 text-xs tracking-widest uppercase">Facilities</Badge>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">World-Class Amenities</h2>
            <p className="text-stone-400 max-w-xl mx-auto">Everything you need for the perfect stay, all under one roof.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {AMENITIES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-4 p-6 rounded-xl border border-stone-800 hover:border-amber-700 transition-colors">
                <div className="h-12 w-12 rounded-full bg-amber-700/20 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-6 w-6 text-amber-400" />
                </div>
                <span className="font-medium text-stone-200">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 px-4 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <Badge variant="secondary" className="mb-4 text-xs tracking-widest uppercase">Our Story</Badge>
            <h2 className="font-display text-4xl font-bold text-stone-900 mb-6 leading-tight">
              A Legacy of Luxury<br />Since 2010
            </h2>
            <p className="text-stone-500 leading-relaxed mb-6">
              Zenvira was founded on a single vision: to create a sanctuary where every guest feels like royalty.
              Nestled in the heart of Lagos, we have been delivering unparalleled luxury experiences for over a decade.
            </p>
            <p className="text-stone-500 leading-relaxed mb-8">
              Our award-winning team of hospitality professionals works tirelessly to ensure your stay exceeds every expectation —
              from the moment you arrive to the moment you depart.
            </p>
            <div className="flex items-center gap-2 text-stone-400 text-sm">
              <MapPin className="h-4 w-4 text-amber-700" />
              <span>Victoria Island, Lagos, Nigeria</span>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden h-96 shadow-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80"
              alt="Hotel lobby"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-to-r from-amber-900 to-amber-700 text-white text-center px-4">
        <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">Ready to Experience Zenvira?</h2>
        <p className="text-amber-200 text-lg mb-10 max-w-xl mx-auto">
          Join thousands of guests who have made unforgettable memories with us.
        </p>
        <Link href="/auth/signup">
          <Button size="lg" className="bg-white text-amber-900 hover:bg-stone-100 px-12">
            Book Your Stay Today
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <span className="font-display text-2xl font-bold text-white">
            Zen<span className="text-amber-500">vira</span>
          </span>
          <p className="text-sm">© {new Date().getFullYear()} Zenvira Hotel. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <Link href="/auth/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link href="/auth/signup" className="hover:text-white transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
