import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, User, Phone, ShieldCheck, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [poster, setPoster] = useState(null);
  const [proof, setProof] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    const { data } = await supabase.from('items').select('*').eq('id', id).single();
    if (data) {
      setItem(data);
      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, department, student_id')
        .eq('id', data.user_id)
        .single();
      setPoster(profileData);
    }
  };

  const handleClaim = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login first to submit a claim');
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from('claims').insert([
        {
          item_id: item.id,
          claimant_id: user.id,
          proof_description: proof,
        },
      ]);
      if (error) throw error;
      toast.success('Claim submitted! The reporter will review your proof.');
      setProof('');
    } catch (err) {
      toast.error(err.message || 'Failed to submit claim');
    } finally {
      setSubmitting(false);
    }
  };

  if (!item) {
    return <div className="text-center py-20 text-slate-500">Loading item details...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <Link to="/items" className="inline-flex items-center gap-1.5 text-sm font-semibold text-iiuc-green mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Feed
      </Link>

      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2">
        <div className="bg-iiuc-sand min-h-[300px] flex items-center justify-center">
          {item.image_url ? (
            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-slate-400 text-sm">No Photo Uploaded</span>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  item.type === 'lost' ? 'bg-red-600 text-white' : 'bg-iiuc-green text-white'
                }`}
              >
                {item.type}
              </span>
              <span className="text-xs font-bold text-iiuc-green uppercase">{item.category}</span>
            </div>

            <h1 className="text-2xl font-extrabold text-iiuc-dark mt-3">{item.title}</h1>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">{item.description}</p>

            <div className="mt-6 space-y-2.5 text-sm text-slate-700 border-t border-slate-100 pt-4">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-iiuc-green" />
                <strong>Location:</strong> {item.location}
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-iiuc-green" />
                <strong>Date:</strong> {item.date_occurred}
              </p>
              <p className="flex items-center gap-2">
                <User className="w-4 h-4 text-iiuc-green" />
                <strong>Reported by:</strong> {poster?.full_name || 'IIUC Student'} ({poster?.department})
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-iiuc-green" />
                <strong>Contact:</strong> {item.contact_info}
              </p>
            </div>
          </div>

          {user && user.id !== item.user_id && item.status !== 'resolved' && (
            <form onSubmit={handleClaim} className="mt-6 pt-5 border-t border-slate-200">
              <label className="block text-xs font-bold uppercase text-iiuc-dark mb-1.5 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-iiuc-green" />
                {item.type === 'found' ? 'Claim Ownership (Provide Proof)' : 'Found This? Send Details'}
              </label>
              <textarea
                rows={2}
                required
                value={proof}
                onChange={(e) => setProof(e.target.value)}
                placeholder="Describe unique marks, wallpaper, ID number, or where to meet..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-iiuc-green"
              />
              <button
                type="submit"
                disabled={submitting}
                className="mt-2.5 w-full bg-iiuc-green hover:bg-iiuc-dark text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                {submitting ? 'Sending...' : 'Submit Verification Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}