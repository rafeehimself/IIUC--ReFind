import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import CampusMap from '../components/CampusMap';
import toast from 'react-hot-toast';

export default function ReportItem() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [formData, setFormData] = useState({
    type: 'lost',
    title: '',
    category: 'Electronics',
    location: searchParams.get('location') || 'Central Library',
    date_occurred: new Date().toISOString().split('T')[0],
    description: '',
    contact_info: profile?.phone || '',
  });

  if (!user) {
    return (
      <div className="max-w-lg mx-auto my-20 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-iiuc-dark dark:text-white">Login Required</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Please sign in with your student account to post a lost or found report.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="mt-5 bg-iiuc-green text-white font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
        >
          Go to Login
        </button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    let imageUrl = null;
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('item-images')
        .upload(fileName, imageFile);

      if (uploadError) {
        toast.error('Image upload failed: ' + uploadError.message);
        setLoading(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('item-images')
        .getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    const { error } = await supabase.from('items').insert([
      {
        user_id: user.id,
        type: formData.type,
        title: formData.title,
        category: formData.category,
        location: formData.location,
        date_occurred: formData.date_occurred,
        description: formData.description,
        contact_info: formData.contact_info,
        image_url: imageUrl,
      },
    ]);

    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Report published successfully!');
      navigate('/items');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-iiuc-dark dark:text-white">
          Report Lost or Found Item
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Provide accurate details and pin the exact IIUC campus spot on the map below.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Type Selector */}
          <div className="grid grid-cols-2 gap-3">
            {['lost', 'found'].map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setFormData({ ...formData, type: t })}
                className={`py-3 rounded-xl font-bold text-sm uppercase tracking-wide border transition-all cursor-pointer ${
                  formData.type === t
                    ? t === 'lost'
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-iiuc-green text-white border-iiuc-green'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                I {t} an Item
              </button>
            ))}
          </div>

          {/* Item Title */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
              Item Name / Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Black Leather Wallet / IIUC Student ID Card"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
            />
          </div>

          {/* Category & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
              >
                <option>Electronics</option>
                <option>ID Cards & Documents</option>
                <option>Wallets, Bags & Keys</option>
                <option>Books & Stationery</option>
                <option>Accessories & Others</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                Date
              </label>
              <input
                type="date"
                required
                value={formData.date_occurred}
                onChange={(e) => setFormData({ ...formData, date_occurred: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
              />
            </div>
          </div>

          {/* Campus Location + Interactive Pin-Drop Map */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
              Campus Location (Type or Pin on Map Below) *
            </label>
            <input
              type="text"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., Central Library or click on the map below"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
            />

            <div className="mt-3">
              <CampusMap
                compact={true}
                onSelectLocation={(loc) =>
                  setFormData((prev) => ({
                    ...prev,
                    location: `${loc.label} [GPS: ${loc.lat}, ${loc.lng}]`,
                  }))
                }
              />
            </div>
          </div>

          {/* Contact Phone */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
              Contact Phone / WhatsApp *
            </label>
            <input
              type="text"
              required
              placeholder="01XXXXXXXXX"
              value={formData.contact_info}
              onChange={(e) => setFormData({ ...formData, contact_info: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
            />
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
              Detailed Description *
            </label>
            <textarea
              rows="3"
              required
              placeholder="Describe color, brand, unique marks, or exact floor/room..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
            />
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
              Upload Photo (Optional)
            </label>
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 cursor-pointer hover:border-iiuc-green transition-colors">
              <Upload className="w-5 h-5 text-iiuc-green" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {imageFile ? imageFile.name : 'Click to select an image'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-iiuc-green hover:bg-iiuc-dark text-white font-bold py-3.5 rounded-xl shadow-md transition-colors cursor-pointer"
          >
            {loading ? 'Publishing Report...' : 'Publish Report'}
          </button>
        </form>
      </div>
    </div>
  );
}