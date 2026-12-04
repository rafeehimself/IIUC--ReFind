import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, BadgeCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    department: 'CSE',
    phone: '',
    password: '',
  });

  // ইমেইলের @-এর আগের অংশ অটোমেটিক Student ID হিসেবে বের করা
  const extractedId = formData.email.includes('@')
    ? formData.email.split('@')[0].trim().toUpperCase()
    : '';

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!extractedId) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: formData.email.trim(),
      password: formData.password,
      options: {
        data: {
          full_name: formData.full_name,
          student_id: extractedId,
          department: formData.department,
          phone: formData.phone,
        },
      },
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    if (data?.user) {
      await supabase.from('profiles').upsert([
        {
          id: data.user.id,
          full_name: formData.full_name,
          student_id: extractedId,
          department: formData.department,
          phone: formData.phone,
        },
      ]);
    }

    setLoading(false);
    toast.success(`Welcome ${formData.full_name}! ID (${extractedId}) registered.`);
    navigate('/dashboard');
  };

  return (
    <div className="max-w-md mx-auto my-12 px-4">
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-iiuc-green/10 text-iiuc-green dark:text-emerald-400 flex items-center justify-center mb-4">
          <UserPlus className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-iiuc-dark dark:text-white">
          Student Registration
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Your Student ID is automatically generated from your email prefix.
        </p>

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Arrafi Rahman"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
              Student / Personal Email *
            </label>
            <input
              type="email"
              required
              placeholder="e.g., c243168@ugrad.iiuc.ac.bd"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
            />
            {extractedId && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-iiuc-sand dark:bg-slate-800 text-xs font-bold text-iiuc-green dark:text-emerald-400">
                <BadgeCheck className="w-4 h-4" />
                Auto Student ID: {extractedId}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                Department
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
              >
                <option>CSE</option>
                <option>EEE</option>
                <option>CCE</option>
                <option>BBA</option>
                <option>Pharmacy</option>
                <option>Law</option>
                <option>ELL</option>
                <option>QSIS / DIS</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                Phone / WhatsApp *
              </label>
              <input
                type="text"
                required
                placeholder="01XXXXXXXXX"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
              Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-iiuc-green hover:bg-iiuc-dark text-white font-bold py-3 rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            {loading ? 'Creating Profile...' : 'Create Student Profile'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 dark:text-slate-400 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-iiuc-green dark:text-emerald-400 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}