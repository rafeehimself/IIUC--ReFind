import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ReportItem() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [formData, setFormData] = useState({
    type: 'lost',
    title: '',
    category: 'Electronics',
    location: 'Central Library',
    date_occurred: new Date().toISOString().split('T')[0],
    description: '',
    contact_info: profile?.phone || '',
  });

  if (!user) {
    return (
      <div className="max-w-lg mx-auto my-20 bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-iiuc-dark">Login Required</h2>
        <p className="text-sm text-slate-600 mt-2">
          Please sign in with your student account to post a lost or found report.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="mt-5 bg-iiuc-green text-white font-semibold px-6 py-2.5 rounded-xl"
        >
          Go to Login
        </button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let imageUrl = null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('item-images')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('item-images')
          .getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from('items').insert([
        {
          ...formData,
          user_id: user.id,
          image_url: imageUrl,
        },
      ]);

      if (error) throw error;

      toast.success('Report published successfully!');
      navigate('/items');
    } catch (err) {
      toast.error(err.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-iiuc-dark">Report Lost or Found Item</h1>
        <p className="text-sm text-slate-500 mt-1">
          Provide accurate details so the rightful owner can identify the item quickly.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Type Switcher */}
          <div className="grid grid-cols-2 gap-3">
            {['lost', 'found'].map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setFormData({ ...formData, type: t })}
                className={`py-3 rounded-xl font-bold uppercase text-sm border-2 transition-all ${
                  formData.type === t
                    ? t === 'lost'
                      ? 'border-red-600 bg-red-50 text-red-700'
                      : 'border-iiuc-green bg-iiuc-green/10 text-iiuc-dark'
                    : 'border-slate-200 text-slate-500'
                }`}
              >
                I {t} an Item
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Item Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Black Casio Scientific Calculator / IIUC Student ID Card"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-iiuc-green text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              >
                <option value="Electronics">Electronics & Gadgets</option>
                <option value="ID & Documents">ID Cards & Documents</option>
                <option value="Books & Notes">Books, Files & Calculators</option>
                <option value="Wallets & Keys">Wallets, Bags & Keys</option>
                <option value="Accessories">Watches, Glasses & Accessories</option>
                <option value="Others">Others</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Campus Location</label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              >
                <option value="Central Library">Central Library</option>
                <option value="CSE / Engineering Building">CSE / Engineering Building</option>
                <option value="Academic Building 1">Academic Building 1</option>
                <option value="Academic Building 2">Academic Building 2</option>
                <option value="Central Mosque">Central Mosque</option>
                <option value="Central Cafeteria">Central Cafeteria</option>
                <option value="BBA Building">BBA Building</option>
                <option value="Female Academic Zone">Female Academic Zone</option>
                <option value="University Bus / Transport">University Bus / Transport</option>
                <option value="Main Gate / Gol Chattar">Main Gate / Gol Chattar</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={formData.date_occurred}
                onChange={(e) => setFormData({ ...formData, date_occurred: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Contact Phone / WhatsApp</label>
              <input
                type="text"
                required
                value={formData.contact_info}
                onChange={(e) => setFormData({ ...formData, contact_info: e.target.value })}
                placeholder="018XXXXXXXX"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Detailed Description</label>
            <textarea
              rows={4}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Color, brand, room number, or any identifiable marks..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-iiuc-green text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Upload Photo (Optional)</label>
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-iiuc-green rounded-xl p-5 cursor-pointer bg-slate-50">
              <Upload className="w-5 h-5 text-iiuc-green" />
              <span className="text-sm text-slate-600">
                {imageFile ? imageFile.name : 'Click to attach an image (JPG, PNG)'}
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
            className="w-full bg-iiuc-green hover:bg-iiuc-dark text-white font-bold py-3.5 rounded-xl shadow-sm transition-colors disabled:opacity-60"
          >
            {loading ? 'Submitting Report...' : 'Publish Report'}
          </button>
        </form>
      </div>
    </div>
  );
}