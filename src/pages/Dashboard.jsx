import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  Package,
  Trash2,
  Clock,
  ShieldCheck,
  Edit3,
  Camera,
  User,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user, profile, loading: authLoading, fetchProfile } = useAuth();
  const navigate = useNavigate();

  const [myItems, setMyItems] = useState([]);
  const [incomingClaims, setIncomingClaims] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [editForm, setEditForm] = useState({
    full_name: '',
    student_id: '',
    department: 'CSE',
    phone: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    } else if (user) {
      fetchDashboardData();
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (profile) {
      setEditForm({
        full_name: profile.full_name || '',
        student_id: profile.student_id || '',
        department: profile.department || 'CSE',
        phone: profile.phone || '',
      });
      setAvatarPreview(profile.avatar_url || null);
    }
  }, [profile]);

  const fetchDashboardData = async () => {
    setLoading(true);
    const { data: itemsData } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setMyItems(itemsData || []);

    if (itemsData && itemsData.length > 0) {
      const itemIds = itemsData.map((i) => i.id);
      const { data: claimsOnMyItems } = await supabase
        .from('claims')
        .select('*, items(title), profiles(full_name, student_id, department, phone)')
        .in('item_id', itemIds)
        .order('created_at', { ascending: false });
      setIncomingClaims(claimsOnMyItems || []);
    } else {
      setIncomingClaims([]);
    }

    const { data: submittedClaims } = await supabase
      .from('claims')
      .select('*, items(title, type, location, contact_info)')
      .eq('claimant_id', user.id)
      .order('created_at', { ascending: false });
    setMyClaims(submittedClaims || []);

    setLoading(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);

    let avatarUrl = profile?.avatar_url || null;

    if (avatarFile) {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, avatarFile, { upsert: true });

      if (uploadError) {
        toast.error('Photo upload failed: ' + uploadError.message);
        setSavingProfile(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);
      avatarUrl = urlData.publicUrl;
    }

    const { error } = await supabase
      .from('profiles')
      .upsert([
        {
          id: user.id,
          full_name: editForm.full_name.trim(),
          student_id: editForm.student_id.trim().toUpperCase(),
          department: editForm.department,
          phone: editForm.phone.trim(),
          avatar_url: avatarUrl,
        },
      ]);

    setSavingProfile(false);

    if (error) {
      toast.error('Failed to update profile: ' + error.message);
    } else {
      toast.success('Profile updated successfully!');
      if (fetchProfile) await fetchProfile();
      setAvatarFile(null);
      setIsEditingProfile(false);
    }
  };

  const handleMarkResolved = async (itemId) => {
    const { error } = await supabase
      .from('items')
      .update({ status: 'resolved' })
      .eq('id', itemId);

    if (error) {
      toast.error('Failed to update status');
    } else {
      toast.success('Item marked as Returned!');
      fetchDashboardData();
    }
  };

  const handleDeleteItem = async (itemId) => {
    const { error } = await supabase.from('items').delete().eq('id', itemId);
    if (error) {
      toast.error('Failed to delete report');
    } else {
      toast.success('Report deleted');
      fetchDashboardData();
    }
  };

  const handleClaimAction = async (claimId, itemId, newStatus) => {
    const { error } = await supabase
      .from('claims')
      .update({ status: newStatus })
      .eq('id', claimId);

    if (error) {
      toast.error('Failed to update claim');
      return;
    }

    if (newStatus === 'approved') {
      await supabase.from('items').update({ status: 'resolved' }).eq('id', itemId);
    }

    toast.success(`Claim ${newStatus}!`);
    fetchDashboardData();
  };

  if (authLoading || loading) {
    return (
      <div className="text-center py-20 text-slate-600 dark:text-slate-300 font-medium">
        Loading your dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-iiuc-dark text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-md">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative shrink-0">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-iiuc-gold shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-iiuc-green/60 border-2 border-iiuc-gold/60 flex items-center justify-center text-white">
                <User className="w-10 h-10 text-iiuc-gold" />
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsEditingProfile(true)}
              className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-iiuc-gold text-iiuc-dark hover:scale-105 transition-transform shadow-md cursor-pointer"
              title="Change Profile Photo"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-iiuc-gold">
              IIUC Student Profile
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">
              {profile?.full_name || 'Student Dashboard'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
              ID: <span className="font-bold text-white">{profile?.student_id}</span> • Dept:{' '}
              <span className="font-bold text-white">{profile?.department}</span> • Phone:{' '}
              <span className="font-bold text-white">{profile?.phone}</span>
            </p>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold px-4 py-3 rounded-xl text-sm border border-white/20 transition-colors cursor-pointer"
          >
            <Edit3 className="w-4 h-4 text-iiuc-gold" />
            {isEditingProfile ? 'Close Editor' : 'Edit Profile'}
          </button>

          <Link
            to="/report"
            className="inline-flex items-center justify-center bg-iiuc-emerald hover:bg-iiuc-green text-white font-bold px-5 py-3 rounded-xl text-sm shadow-sm transition-colors"
          >
            + Post New Report
          </Link>
        </div>
      </div>

      {isEditingProfile && (
        <div className="mt-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-iiuc-green/25 dark:border-slate-800 shadow-md">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h2 className="text-xl font-extrabold text-iiuc-dark dark:text-white">
                Edit Student Profile & Photo
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update your personal information and profile picture
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingProfile(false)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="flex items-center gap-5">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Preview"
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-iiuc-green"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-iiuc-sand dark:bg-slate-800 flex items-center justify-center text-iiuc-green">
                  <User className="w-9 h-9" />
                </div>
              )}

              <div>
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-iiuc-sand dark:bg-slate-800 text-iiuc-dark dark:text-emerald-400 font-bold text-xs cursor-pointer hover:bg-iiuc-green hover:text-white transition-colors">
                  <Camera className="w-4 h-4" />
                  Choose Profile Picture
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                  JPG, PNG or WebP (Recommended square photo)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                  Student ID *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.student_id}
                  onChange={(e) => setEditForm({ ...editForm, student_id: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white uppercase focus:outline-none focus:border-iiuc-green"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                  Department
                </label>
                <select
                  value={editForm.department}
                  onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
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
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 rounded-xl text-sm font-bold bg-iiuc-green hover:bg-iiuc-dark text-white shadow-xs transition-colors cursor-pointer"
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-iiuc-dark dark:text-white flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-iiuc-green dark:text-emerald-400" />
          Incoming Verification Claims ({incomingClaims.length})
        </h2>

        {incomingClaims.length === 0 ? (
          <div className="bg-white/95 dark:bg-slate-900/95 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400">
            No one has submitted a claim on your reported items yet.
          </div>
        ) : (
          <div className="space-y-4">
            {incomingClaims.map((claim) => (
              <div
                key={claim.id}
                className="bg-white/95 dark:bg-slate-900/95 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold uppercase text-iiuc-green dark:text-emerald-400">
                    Item: {claim.items?.title}
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    Claimant: {claim.profiles?.full_name} ({claim.profiles?.student_id} —{' '}
                    {claim.profiles?.department})
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Phone: {claim.profiles?.phone}
                  </p>
                  <div className="mt-2 bg-iiuc-sand dark:bg-slate-800 p-3 rounded-xl text-sm text-slate-700 dark:text-slate-200">
                    <strong>Proof Provided:</strong> {claim.proof_description}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {claim.status === 'pending' ? (
                    <>
                      <button
                        onClick={() => handleClaimAction(claim.id, claim.item_id, 'approved')}
                        className="inline-flex items-center gap-1.5 bg-iiuc-green hover:bg-iiuc-dark text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4" /> Approve & Resolve
                      </button>
                      <button
                        onClick={() => handleClaimAction(claim.id, claim.item_id, 'rejected')}
                        className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        claim.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {claim.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-iiuc-dark dark:text-white flex items-center gap-2 mb-4">
          <Package className="w-5 h-5 text-iiuc-green dark:text-emerald-400" />
          My Reported Items ({myItems.length})
        </h2>

        {myItems.length === 0 ? (
          <div className="bg-white/95 dark:bg-slate-900/95 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400">
            You haven’t posted any lost or found items yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myItems.map((item) => (
              <div
                key={item.id}
                className="bg-white/95 dark:bg-slate-900/95 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex justify-between items-start gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                        item.type === 'lost'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                      {item.status}
                    </span>
                  </div>
                  <Link
                    to={`/items/${item.id}`}
                    className="text-base font-bold text-slate-900 dark:text-white hover:text-iiuc-green block mt-1.5"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {item.location} • {item.date_occurred}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {item.status !== 'resolved' && (
                    <button
                      onClick={() => handleMarkResolved(item.id)}
                      className="text-xs font-bold bg-iiuc-sand dark:bg-slate-800 hover:bg-iiuc-green hover:text-white text-iiuc-dark dark:text-slate-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      title="Mark as Returned"
                    >
                      Mark Returned
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                    title="Delete Post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-iiuc-dark dark:text-white flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-iiuc-green dark:text-emerald-400" />
          Claims I Submitted ({myClaims.length})
        </h2>

        {myClaims.length === 0 ? (
          <div className="bg-white/95 dark:bg-slate-900/95 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400">
            You haven’t submitted any ownership or recovery claims yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myClaims.map((c) => (
              <div
                key={c.id}
                className="bg-white/95 dark:bg-slate-900/95 rounded-2xl p-5 border border-slate-200 dark:border-slate-800"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900 dark:text-white">{c.items?.title}</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                      c.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : c.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                  <strong>Your Proof:</strong> {c.proof_description}
                </p>
                {c.status === 'approved' && (
                  <p className="text-xs font-bold text-iiuc-green dark:text-emerald-400 mt-2">
                    Approved! Contact Reporter: {c.items?.contact_info}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
