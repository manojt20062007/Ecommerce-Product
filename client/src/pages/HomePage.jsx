import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getFeaturedProducts, getProducts, getPublicBanners } from '../services/productService';
import ProductCard from '../components/ProductCard';

function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await getFeaturedProducts();
        const data = res.data.data || [];
        if (data.length > 0) {
          setFeatured(data);
        } else {
          // Fallback to top products if none are explicitly set as featured
          const fallbackRes = await getProducts({ limit: 4 });
          const fallbackData = fallbackRes.data.data || fallbackRes.data.data?.data || [];
          setFeatured(Array.isArray(fallbackData) ? fallbackData : fallbackData.data || []);
        }
      } catch (err) {
        console.error('Failed to load featured products', err);
      }
      
      try {
        const bannerRes = await getPublicBanners();
        setBanners(bannerRes.data.data || []);
      } catch (err) {
        console.error('Failed to load banners', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const categories = [
    {
      name: 'T-Shirts',
      desc: 'Comfortable everyday cotton basics',
      image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=928&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      path: '/products?category=T-Shirts'
    },
    {
      name: 'Shirts',
      desc: 'Classic button-downs and casual woven styles',
      image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
      path: '/products?category=Shirts'
    },
    {
      name: 'Jackets',
      desc: 'Sleek layers and denim statements',
      image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
      path: '/products?category=Jackets'
    },
    {
      name: 'Bottoms',
      desc: 'Joggers and casual pants engineered for comfort',
      image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80',
      path: '/products?category=Bottoms'
    },
    {
      name: 'SHOES',
      desc: 'Shoes for everyone',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      path: '/products?category=SHOES'
    },
    {
      name: 'Accessories',
      desc: 'Watches, bags, and essential add-ons',
      image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
      path: '/products?category=Accessories'
    },
    {
      name: 'Activewear',
      desc: 'Performance gear for your active lifestyle',
      image: 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=600&q=80',
      path: '/products?category=Activewear'
    },
    {
      name: 'Hoodies',
      desc: 'Cozy layers for everyday wear',
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80',
      path: '/products?category=Hoodies'
    },
    {
      name: 'Hats',
      desc: 'Caps and beanies to top off your look',
      image: 'https://images.unsplash.com/photo-1521369909029-2afed882baee?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      path: '/products?category=Hats'
    }
  ];

  return (
    <div className="space-y-16 pb-12 animate-fade-in-up">
      {/* Premium Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white">
        {/* Decorative background grid and gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(245,158,11,0.15),transparent)] pointer-events-none" />
        <div className="absolute right-0 bottom-0 top-0 w-1/2 bg-[radial-gradient(circle_at_70%_70%,rgba(99,102,241,0.15),transparent)] pointer-events-none hidden lg:block" />

        <div className="mx-auto max-w-7xl px-8 py-16 sm:px-12 sm:py-24 lg:grid lg:grid-cols-12 lg:gap-8 lg:px-16">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-500 ring-1 ring-inset ring-yellow-500/20 w-fit">
              New Summer Release
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-white">
              {banners.length > 0 ? banners[0].title : (
                <>
                  Redefining Modern <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">Everyday Fashion</span>
                </>
              )}
            </h1>
            <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
              Discover curated organic apparel collections built for durability, styled for elegance, and tailored to fit your dynamic lifestyle.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to={banners.length > 0 ? banners[0].link : "/products"}
                className="rounded-full bg-yellow-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-yellow-400 transition shadow-lg shadow-yellow-500/10"
              >
                Shop New Arrivals
              </Link>
              <a
                href="#categories"
                className="rounded-full border border-slate-700 bg-slate-800/40 backdrop-blur px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition"
              >
                Explore Categories
              </a>
            </div>
          </div>

          {/* Hero Visual Card Showcase */}
          <div className="hidden lg:col-span-5 lg:flex items-center justify-center relative">
            <div className="w-80 h-96 relative">
              {/* Back card overlay */}
              <div className="absolute -left-6 -top-6 w-full h-full rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 shadow-2xl opacity-60 rotate-[-4deg]" />
              {/* Main premium showcase card */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col p-5 space-y-4 rotate-[2deg] transition hover:rotate-0 duration-500">
                <div className="flex-1 rounded-xl bg-slate-950 overflow-hidden relative group">
                  <img
                    src={banners.length > 0 ? banners[0].imageUrl : "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80"}
                    alt="Hero fashion showcase"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 rounded bg-white/10 backdrop-blur-sm border border-white/20 px-2 py-1 text-[10px] text-white tracking-widest uppercase font-semibold">
                    {banners.length > 0 ? 'Featured' : 'Exclusive'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <div>
                    <h4 className="font-semibold text-slate-200">Minimalist Bomber</h4>
                    <p className="text-xs text-slate-400">Premium Leather Jacket</p>
                  </div>
                  <span className="font-bold text-yellow-400 text-base">$129.99</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges section */}
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 px-2">
        <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm">
          <div className="p-2.5 rounded-xl bg-yellow-50 text-yellow-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.02-1.106L3 12.75h14.25M17.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125a1.125 1.125 0 001.107-1.012l.701-6.305a1.125 1.125 0 00-1.107-1.243h-2.72m.547 9h-9M12 3v13.5M12 3L8.25 6.75M12 3l3.75 3.75" />
            </svg>
          </div>
          <div>
            <h4 className="font-semibold text-sm text-slate-900">Free Worldwide Delivery</h4>
            <p className="text-xs text-slate-500 mt-0.5">Complimentary shipping on orders over $500</p>
          </div>
        </div>
        <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0110 21a3.745 3.745 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.745 3.745 0 013.296-1.043A3.745 3.745 0 0114 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
            </svg>
          </div>
          <div>
            <h4 className="font-semibold text-sm text-slate-900">Secure Payments</h4>
            <p className="text-xs text-slate-500 mt-0.5">Fully certified SSL encrypted transaction gateways</p>
          </div>
        </div>
        <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.656 48.656 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l-3 3m3-3l3 3" />
            </svg>
          </div>
          <div>
            <h4 className="font-semibold text-sm text-slate-900">Hassle-Free Returns</h4>
            <p className="text-xs text-slate-500 mt-0.5">30-day simplified product exchanges</p>
          </div>
        </div>
        <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
            </svg>
          </div>
          <div>
            <h4 className="font-semibold text-sm text-slate-900">24/7 Priority Support</h4>
            <p className="text-xs text-slate-500 mt-0.5">Instant chat assistance and ticketing</p>
          </div>
        </div>
      </section>

      {/* Categories Showcase */}
      <section id="categories" className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Browse by Category</h2>
          <p className="text-sm text-slate-500">Pick from our carefully curated clothing lines made for versatility.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={cat.path}
              className="group relative h-96 overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm block zoom-container"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover zoom-img brightness-[0.8] group-hover:brightness-[0.7]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">
                <h3 className="text-2xl font-bold">{cat.name}</h3>
                <p className="text-slate-200 text-xs line-clamp-2">{cat.desc}</p>
                <div className="pt-2 flex items-center gap-1.5 text-yellow-400 text-xs font-semibold group-hover:gap-2.5 transition-all">
                  <span>Explore Collection</span>
                  <span>→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Featured Releases</h2>
            <p className="text-sm text-slate-500 max-w-md">Our highest rated items, handpicked for you based on current season trends.</p>
          </div>
          <Link
            to="/products"
            className="text-sm font-bold text-slate-900 hover:text-yellow-600 transition flex items-center gap-1 w-fit group"
          >
            <span>View all products</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 animate-pulse">
                <div className="h-48 w-full bg-slate-100 rounded-xl" />
                <div className="space-y-2">
                  <div className="h-4 bg-slate-100 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="h-4 bg-slate-100 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-white border border-slate-200/60">
            <p className="text-slate-500 text-sm">No featured products cataloged.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HomePage;
