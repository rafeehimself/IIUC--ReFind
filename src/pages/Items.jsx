import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Clock, Filter } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Items() {
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || 'all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });
    setItems(data || []);
    setLoading(false);
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-iiuc-dark">Campus Lost & Found Feed</h1>
        <p className="text-sm text-slate-600 mt-1">
          Search and filter reported belongings across IIUC
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item name, library, CSE building..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-iiuc-green text-sm"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium"
        >
          <option value="all">All Types (Lost & Found)</option>
          <option value="lost">Lost Items Only</option>
          <option value="found">Found Items Only</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium"
        >
          <option value="all">All Categories</option>
          <option value="Electronics">Electronics & Gadgets</option>
          <option value="ID & Documents">ID Cards & Documents</option>
          <option value="Books & Notes">Books, Files & Calculators</option>
          <option value="Wallets & Keys">Wallets, Bags & Keys</option>
          <option value="Accessories">Watches, Glasses & Accessories</option>
          <option value="Others">Others</option>
        </select>
      </div>

      {loading ? (
        <p className="text-center py-12 text-slate-500">Loading campus reports...</p>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <Filter className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="text-slate-600 font-medium">No matching items found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <Link
              key={item.id}
              to={`/items/${item.id}`}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-md transition-all flex flex-col"
            >
              <div className="h-48 bg-iiuc-sand relative">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                    No Image
                  </div>
                )}
                <span
                  className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    item.type === 'lost' ? 'bg-red-600 text-white' : 'bg-iiuc-green text-white'
                  }`}
                >
                  {item.type}
                </span>
                {item.status === 'resolved' && (
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-slate-900 text-iiuc-gold">
                    Returned
                  </span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-iiuc-green uppercase">{item.category}</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1 group-hover:text-iiuc-green">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 flex-1">{item.description}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-iiuc-green" />
                    {item.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {item.date_occurred}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}