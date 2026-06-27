import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../services/productService';
import ProductCard from '../components/ProductCard';

function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Load initial states from URL
  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sortBy') || 'newest';
  const initialMinPrice = searchParams.get('minPrice') || '';
  const initialMaxPrice = searchParams.get('maxPrice') || '';
  const initialPage = Number(searchParams.get('page')) || 1;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Local states for inputs
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);

  // Sync inputs with URL changes (e.g. when clicking header links)
  useEffect(() => {
    setCategory(searchParams.get('category') || '');
    setSearch(searchParams.get('search') || '');
    setSortBy(searchParams.get('sortBy') || 'newest');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  // Trigger fetch when URL changes
  useEffect(() => {
    fetchProducts();
  }, [searchParams]);

  const updateURL = (newParams) => {
    const nextParams = new URLSearchParams(searchParams);
    
    // Merge new parameters
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '') {
        nextParams.delete(key);
      } else {
        nextParams.set(key, val);
      }
    });

    setSearchParams(nextParams);
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        page: searchParams.get('page') || 1,
        limit: 12,
        search: searchParams.get('search') || '',
        category: searchParams.get('category') || '',
        sortBy: searchParams.get('sortBy') || 'newest',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || ''
      };

      const res = await getProducts(params);
      
      const payload = res.data;
      // Handle different api envelopes
      const items = payload.data || payload.data?.data || payload || [];
      const normalizedItems = Array.isArray(items) ? items : items.data || [];
      setProducts(normalizedItems);

      // Extract pagination details
      const pagination = payload.pagination || res.data?.meta || {};
      if (pagination.pages) {
        setTotalPages(pagination.pages);
      } else if (pagination.totalPages) {
        setTotalPages(pagination.totalPages);
      } else {
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Failed to load products list', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    updateURL({
      category,
      search,
      sortBy,
      minPrice,
      maxPrice,
      page: 1 // Reset to first page on filter change
    });
  };

  const handleCategorySelect = (selectedCat) => {
    const nextCat = category === selectedCat ? '' : selectedCat;
    setCategory(nextCat);
    updateURL({ category: nextCat, page: 1 });
  };

  const handleClearFilters = () => {
    setCategory('');
    setSearch('');
    setSortBy('newest');
    setMinPrice('');
    setMaxPrice('');
    setPage(1);
    setSearchParams(new URLSearchParams());
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    setPage(nextPage);
    updateURL({ page: nextPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-12 pb-12 animate-fade-in-up">
      
      {/* Sidebar Filter Panel */}
      <aside className="lg:col-span-3 space-y-6">
        {/* Categories checklist */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <h4 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">Categories</h4>
          <div className="flex flex-col gap-1">
            {['T-Shirts', 'Jackets', 'Bottoms'].map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition-colors flex justify-between items-center ${
                  category === cat
                    ? 'bg-yellow-500/10 text-yellow-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{cat}</span>
                {category === cat && (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Pricing & Filter form options */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
          <h4 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">Price Budget</h4>
          <form onSubmit={handleApplyFilters} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Min Price</label>
                <input
                  type="number"
                  placeholder="$"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:border-slate-400 mt-1"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Max Price</label>
                <input
                  type="number"
                  placeholder="$"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:border-slate-400 mt-1"
                />
              </div>
            </div>
            
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 rounded-full bg-slate-900 text-white py-2 text-xs font-bold hover:bg-slate-800 transition"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                Clear
              </button>
            </div>
          </form>
        </div>
      </aside>

      {/* Product Catalog Grid Panel */}
      <section className="lg:col-span-9 space-y-6">
        
        {/* Top Control Bar (Sort) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-end">
          <div className="flex items-center gap-2 self-end md:self-auto">
            <span className="text-xs text-slate-500 font-medium">Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                updateURL({ sortBy: e.target.value, page: 1 });
              }}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
            </select>
          </div>
        </div>

        {/* Dynamic products list loading */}
        {loading ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, n) => (
              <div key={n} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 animate-pulse">
                <div className="h-44 w-full bg-slate-100 rounded-xl" />
                <div className="space-y-2">
                  <div className="h-4 bg-slate-100 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="h-4 bg-slate-100 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-slate-300 mx-auto">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            <h3 className="font-semibold text-slate-800 text-sm">No items found</h3>
            <p className="text-slate-400 text-xs max-w-xs mx-auto">Try refining your keyword query, tweaking the price filters, or switching category tags.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}

        {/* Polished Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            
            {Array.from({ length: totalPages }).map((_, i) => {
              const pNum = i + 1;
              return (
                <button
                  key={pNum}
                  onClick={() => handlePageChange(pNum)}
                  className={`h-9 w-9 rounded-lg text-xs font-bold transition ${
                    page === pNum
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default ProductListPage;
