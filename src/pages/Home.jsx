import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, PlusCircle, ShieldCheck, MapPin, Clock, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [recentItems, setRecentItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0, resolved: 0 });

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    const { data } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(6);

    if (data) {
      setRecentItems(data);
    }

    const { data: allItems } = await supabase.from('items').select('type, status');
    if (allItems) {
      setStats({
        total: allItems.length,
        lost: allItems.filter((i) => i.type === 'lost').length,
        found: allItems.filter((i) => i.type === 'found').length,
        resolved: allItems.filter((i) => i.status === 'resolved').length,
      });
    }
  };

  return (
    <div>
      {/* Hero Section with Crystal-Clear IIUC Campus Video */}
      <section className="relative h-[540px] flex items-center overflow-hidden bg-slate-900">
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/images/iiuc-campus-poster.jpg"
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        >
          <source src="/videos/iiuc-campus.mp4" type="video/mp4" />
        </video>

        {/* Subtle Dark-Neutral Gradient (Minimal Green Tint) */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-emerald-300 text-xs font-semibold mb-4">
              <ShieldCheck className="w-4 h-4" />
              Verified IIUC Campus Recovery Network
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight drop-shadow-sm">
              Lost Something at <span className="text-iiuc-gold">IIUC Campus?</span> Let’s Bring It Back.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-100 leading-relaxed drop-shadow-xs">
              From the Central Library and CSE Building to the Central Mosque and Cafeteria — report lost belongings or help return found items to fellow students securely.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 bg-iiuc-green hover:bg-iiuc-emerald text-white font-bold px-6 py-3.5 rounded-xl shadow-lg transition-all"
              >
                <PlusCircle className="w-5 h-5" />
                Report Lost / Found
              </Link>
              <Link
                to="/items"
                className="inline-flex items-center gap-2 bg-black/40 hover:bg-black/60 backdrop-blur-md text-white border border-white/30 font-semibold px-6 py-3.5 rounded-xl transition-all"
              >
                <Search className="w-5 h-5" />
                Browse All Items
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Campus Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Reports', value: stats.total, color: 'text-iiuc-dark' },
            { label: 'Lost Items', value: stats.lost, color: 'text-red-600' },
            { label: 'Found Items', value: stats.found, color: 'text-iiuc-green' },
            { label: 'Successfully Returned', value: stats.resolved, color: 'text-iiuc-gold' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-md border border-slate-100 text-center"
            >
              <p className={`text-3xl font-extrabold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Reports Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex justify-between items-end mb-8 bg-white/85 backdrop-blur-md p-5 rounded-2xl border border-white/60">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-iiuc-dark">
              Recent Campus Reports
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Latest lost and found items reported across IIUC buildings
            </p>
          </div>
          <Link
            to="/items"
            className="inline-flex items-center gap-1 text-sm font-bold text-iiuc-green hover:text-iiuc-dark"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentItems.length === 0 ? (
          <div className="bg-white/95 backdrop-blur-md rounded-2xl p-12 text-center border border-slate-200">
            <p className="text-slate-600 font-medium">
              No items reported yet. Be the first to post a lost or found item!
            </p>
            <Link
              to="/report"
              className="inline-block mt-4 bg-iiuc-green text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
            >
              Post First Report
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentItems.map((item) => (
              <Link
                key={item.id}
                to={`/items/${item.id}`}
                className="group bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="h-48 bg-iiuc-sand relative overflow-hidden">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm font-medium">
                      No Image Provided
                    </div>
                  )}
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                      item.type === 'lost'
                        ? 'bg-red-600 text-white'
                        : 'bg-iiuc-green text-white'
                    }`}
                  >
                    {item.type}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-xs font-semibold text-iiuc-green uppercase">
                    {item.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 group-hover:text-iiuc-green line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 flex-1">
                    {item.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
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
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 sm:p-12 border border-iiuc-green/15 shadow-sm">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-iiuc-dark text-center">
            How IIUC ReFind Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
            {[
              {
                step: '01',
                title: 'Post a Report',
                desc: 'Upload a photo, mention the IIUC building or spot (e.g., Central Library, Academic Building 2), and submit details.',
              },
              {
                step: '02',
                title: 'Verify Ownership',
                desc: 'Legitimate owners submit a claim with unique proof (serial number, wallpaper, ID details) to prevent false claims.',
              },
              {
                step: '03',
                title: 'Safe Handover',
                desc: 'Once verified, connect directly or meet at the IIUC Proctor/Security desk for a safe return.',
              },
            ].map((box) => (
              <div key={box.step} className="bg-iiuc-sand/80 rounded-2xl p-6 shadow-xs">
                <span className="text-xs font-extrabold text-iiuc-green bg-iiuc-green/10 px-3 py-1 rounded-full">
                  STEP {box.step}
                </span>
                <h3 className="text-lg font-bold text-iiuc-dark mt-4">{box.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{box.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}