import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Headphones,
  Shirt,
  Lamp,
  Watch,
  Dumbbell,
} from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=85';

const CATEGORY_CARDS = [
  {
    name: 'Electronics',
    subtitle: 'Audio & Desk',
    icon: Headphones,
    tone: 'from-slate-800/75 to-slate-950/90',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Fashion',
    subtitle: 'Timeless Layers',
    icon: Shirt,
    tone: 'from-stone-700/70 to-stone-900/90',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Home & Living',
    subtitle: 'Warm Objects',
    icon: Lamp,
    tone: 'from-amber-900/65 to-neutral-950/85',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Accessories',
    subtitle: 'Daily Carry',
    icon: Watch,
    tone: 'from-teal-900/70 to-neutral-950/90',
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Fitness',
    subtitle: 'Mindful Motion',
    icon: Dumbbell,
    tone: 'from-emerald-900/70 to-neutral-950/90',
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/products?featured=true&limit=8'),
      api.get('/products?isNewArrival=true&limit=4'),
    ])
      .then(([featRes, newRes]) => {
        if (!active) return;
        setFeatured(featRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="container-page pt-6 pb-14 sm:pt-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink text-white shadow-card">
          <div className="grid min-h-[460px] items-center lg:grid-cols-12">
            <div className="relative z-10 flex flex-col justify-center px-8 py-14 sm:px-14 lg:col-span-7">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium tracking-wide text-white/90 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-teal-300" />
                Winter 2026 Collection
              </span>

              <h1 className="mt-6 font-serif text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Objects built for <em className="text-teal-200">quiet</em> everyday rituals.
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-relaxed text-neutral-300 sm:text-base">
                A curated marketplace of precision audio, tailored layers, stoneware homeware,
                and everyday carry designed to endure.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-ink transition hover:bg-neutral-100 active:scale-[0.98]"
                >
                  Explore Collection <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/shop?featured=true"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  Featured Picks
                </Link>
              </div>
            </div>

            <div className="relative h-64 lg:col-span-5 lg:h-full">
              <img
                src={HERO_IMAGE}
                alt="Kova Studio Headphones"
                className="h-full w-full object-cover object-center opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent lg:bg-gradient-to-r lg:from-ink lg:via-ink/30 lg:to-transparent" />
            </div>
          </div>
        </div>

        {/* Value Props */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: Truck,
              title: 'Free Express Shipping',
              desc: 'On all orders over $100 with live tracking updates.',
            },
            {
              icon: ShieldCheck,
              title: '2-Year Quality Guarantee',
              desc: 'Every product is inspected and backed against defects.',
            },
            {
              icon: RotateCcw,
              title: 'Effortless 30-Day Returns',
              desc: 'No questions asked. Prepaid return labels included.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-4 rounded-2xl border border-neutral-200/70 bg-white px-5 py-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="container-page py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Browse Departments
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent sm:inline-flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-neutral-900"
            >
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className={`absolute inset-0 bg-gradient-to-t ${cat.tone}`} />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="text-[11px] font-medium text-white/75">{cat.subtitle}</p>
                <h3 className="mt-0.5 text-base font-bold">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container-page py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Curated Selection
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Featured Essentials
            </h2>
          </div>
          <Link
            to="/shop?featured=true"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent"
          >
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
            : featured.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>

      {/* Editorial Promo Split */}
      <section className="container-page py-10">
        <div className="overflow-hidden rounded-[2rem] bg-stone-150">
          <div className="grid items-center lg:grid-cols-2">
            <div className="p-8 sm:p-14">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                New Season Drop
              </span>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
                Designed to move effortlessly between desk, street &amp; home.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600">
                Every piece in our collection is paired with transparent specs, verified buyer
                reviews, and a clean modular warranty.
              </p>
              <Link to="/shop?sort=rating" className="btn-primary mt-8">
                Shop Top Rated <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:h-full">
              <img
                src="https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80"
                alt="Minimal mechanical keyboard workspace"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="container-page py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Just Landed
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/shop?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent"
          >
            Shop newest <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : newArrivals.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>
    </div>
  );
}
