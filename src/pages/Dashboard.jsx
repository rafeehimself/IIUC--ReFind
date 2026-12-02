import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Package, Trash2, Clock, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [myItems, setMyItems] = useState([]);
  const [incomingClaims, setIncomingClaims] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    } else if (user) {
      fetchDashboardData();
    }
  }, [user, authLoading]);

  const fetchDashboardData = async () => {
    setLoading(true);
    // ১. ইউজারের নিজের পোস্ট করা আইটেম
    const { data: itemsData } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setMyItems(itemsData || []);

    // ২. ইউজারের পোস্টে অন্যদের পাঠানো ক্লেইম রিকোয়েস্ট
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

    // ৩. ইউজার নিজে যেসব আইটেম ক্লেইম করেছে
    const { data: submittedClaims } = await supabase
      .from('claims')
      .select('*, items(title, type, location, contact_info)')
      .eq('claimant_id', user.id)
      .order('created_at', { ascending: false });
    setMyClaims(submittedClaims || []);

    setLoading(false);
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
    return <div className="text-center py-20 text-slate-500">Loading your dashboard...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Profile Header */}
      <div className="bg-iiuc-dark text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-md">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-iiuc-gold">
            IIUC Student Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            {profile?.full_name || 'Student Dashboard'}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            ID: <span className="font-semibold text-white">{profile?.student_id}</span> • Dept:{' '}
            <span className="font-semibold text-white">{profile?.department}</span> • Phone:{' '}
            <span className="font-semibold text-white">{profile?.phone}</span>
          </p>
        </div>
        <Link
          to="/report"
          className="bg-iiuc-emerald hover:bg-iiuc-green text-white font-bold px-5 py-3 rounded-xl text-sm shadow-sm transition-colors"
        >
          + Post New Report
        </Link>
      </div>

      {/* Incoming Verification Requests */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-iiuc-dark flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-iiuc-green" />
          Incoming Verification Claims ({incomingClaims.length})
        </h2>

        {incomingClaims.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 text-sm text-slate-500">
            No one has submitted a claim on your reported items yet.
          </div>
        ) : (
          <div className="space-y-4">
            {incomingClaims.map((claim) => (
              <div
                key={claim.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col md:flex-row justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold uppercase text-iiuc-green">
                    Item: {claim.items?.title}
                  </span>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    Claimant: {claim.profiles?.full_name} ({claim.profiles?.student_id} —{' '}
                    {claim.profiles?.department})
                  </p>
                  <p className="text-xs text-slate-500">Phone: {claim.profiles?.phone}</p>
                  <div className="mt-2 bg-iiuc-sand p-3 rounded-xl text-sm text-slate-700">
                    <strong>Proof Provided:</strong> {claim.proof_description}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {claim.status === 'pending' ? (
                    <>
                      <button
                        onClick={() => handleClaimAction(claim.id, claim.item_id, 'approved')}
                        className="inline-flex items-center gap-1.5 bg-iiuc-green hover:bg-iiuc-dark text-white px-4 py-2 rounded-xl text-xs font-bold"
                      >
                        <CheckCircle className="w-4 h-4" /> Approve & Resolve
                      </button>
                      <button
                        onClick={() => handleClaimAction(claim.id, claim.item_id, 'rejected')}
                        className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-xs font-bold"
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

      {/* My Reported Items */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-iiuc-dark flex items-center gap-2 mb-4">
          <Package className="w-5 h-5 text-iiuc-green" />
          My Reported Items ({myItems.length})
        </h2>

        {myItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 text-sm text-slate-500">
            You haven’t posted any lost or found items yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 flex justify-between items-start gap-4"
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
                    <span className="text-xs font-semibold text-slate-500 uppercase">
                      {item.status}
                    </span>
                  </div>
                  <Link
                    to={`/items/${item.id}`}
                    className="text-base font-bold text-slate-900 hover:text-iiuc-green block mt-1.5"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-500 mt-1">
                    {item.location} • {item.date_occurred}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {item.status !== 'resolved' && (
                    <button
                      onClick={() => handleMarkResolved(item.id)}
                      className="text-xs font-bold bg-iiuc-sand hover:bg-iiuc-green hover:text-white text-iiuc-dark px-3 py-1.5 rounded-lg transition-colors"
                      title="Mark as Returned"
                    >
                      Mark Returned
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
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

      {/* My Submitted Claims */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-iiuc-dark flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-iiuc-green" />
          Claims I Submitted ({myClaims.length})
        </h2>

        {myClaims.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 text-sm text-slate-500">
            You haven’t submitted any ownership or recovery claims yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myClaims.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl p-5 border border-slate-200">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900">{c.items?.title}</h3>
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
                <p className="text-xs text-slate-600 mt-2">
                  <strong>Your Proof:</strong> {c.proof_description}
                </p>
                {c.status === 'approved' && (
                  <p className="text-xs font-bold text-iiuc-green mt-2">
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