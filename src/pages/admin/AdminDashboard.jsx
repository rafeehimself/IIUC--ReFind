import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldAlert,
  Package,
  Users,
  CheckCircle,
  XCircle,
  Trash2,
  Search,
  Award,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('items');
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login');
      } else if (profile && profile.role !== 'admin') {
        toast.error('Access Denied! Admin privileges required.');
        navigate('/dashboard');
      } else if (profile?.role === 'admin') {
        fetchAllAdminData();
      }
    }
  }, [user, profile, authLoading]);

  const fetchAllAdminData = async () => {
    setLoading(true);
    const [itemsRes, claimsRes, profilesRes] = await Promise.all([
      supabase
        .from('items')
        .select('*, profiles(full_name, student_id)')
        .order('created_at', { ascending: false }),
      supabase
        .from('claims')
        .select('*, items(title), profiles(full_name, student_id, department, phone)')
        .order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('*')
        .order('student_id', { ascending: true }),
    ]);

    setItems(itemsRes.data || []);
    setClaims(claimsRes.data || []);
    setStudents(profilesRes.data || []);
    setLoading(false);
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this post?')) return;
    const { error } = await supabase.from('items').delete().eq('id', id);
    if (error) toast.error('Delete failed: ' + error.message);
    else {
      toast.success('Post removed by Admin');
      fetchAllAdminData();
    }
  };

  const handleResolveItem = async (id) => {
    const { error } = await supabase.from('items').update({ status: 'resolved' }).eq('id', id);
    if (error) toast.error('Update failed');
    else {
      toast.success('Marked as Resolved');
      fetchAllAdminData();
    }
  };

  const handleClaimDecision = async (claimId, itemId, status) => {
    const { error } = await supabase.from('claims').update({ status }).eq('id', claimId);
    if (error) {
      toast.error('Failed to update claim');
      return;
    }
    if (status === 'approved') {
      await supabase.from('items').update({ status: 'resolved' }).eq('id', itemId);
    }
    toast.success(`Claim ${status} by Admin!`);
    fetchAllAdminData();
  };

  const toggleUserRole = async (targetUser) => {
    const newRole = targetUser.role === 'admin' ? 'student' : 'admin';
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', targetUser.id);
    if (error) toast.error('Role update failed');
    else {
      toast.success(`${targetUser.student_id} is now ${newRole.toUpperCase()}`);
      fetchAllAdminData();
    }
  };

  if (authLoading || loading) {
    return (
      <div className="text-center py-20 text-slate-600 dark:text-slate-300 font-semibold">
        Verifying Admin Access & Loading Control Panel...
      </div>
    );
  }

  const filteredItems = items.filter(
    (i) =>
      i.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.profiles?.student_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resolvedCount = items.filter((i) => i.status === 'resolved').length;
  const pendingClaimsCount = claims.filter((c) => c.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-iiuc-dark via-iiuc-green to-iiuc-dark text-white rounded-3xl p-6 sm:p-8 shadow-lg border border-iiuc-gold/30">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-iiuc-gold text-iiuc-dark px-3 py-1 rounded-full">
              <ShieldAlert className="w-3.5 h-3.5" /> Proctor & Security Admin Panel
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
              IIUC ReFind Central Control
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">
              Logged in as Admin: <strong>{profile?.full_name}</strong> ({user?.email})
            </p>
          </div>
          <Link
            to="/dashboard"
            className="bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-white/20 transition-colors"
          >
            Switch to Student View
          </Link>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15">
            <p className="text-xs text-slate-300">Total Reports</p>
            <p className="text-2xl font-extrabold text-white mt-1">{items.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15">
            <p className="text-xs text-slate-300">Items Returned</p>
            <p className="text-2xl font-extrabold text-iiuc-gold mt-1">{resolvedCount}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15">
            <p className="text-xs text-slate-300">Pending Claims</p>
            <p className="text-2xl font-extrabold text-amber-300 mt-1">{pendingClaimsCount}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15">
            <p className="text-xs text-slate-300">Registered Students</p>
            <p className="text-2xl font-extrabold text-emerald-300 mt-1">{students.length}</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs & Search */}
      <div className="mt-8 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('items')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'items'
                ? 'bg-iiuc-green text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Package className="w-4 h-4" /> All Campus Items ({items.length})
          </button>
          <button
            onClick={() => setActiveTab('claims')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'claims'
                ? 'bg-iiuc-green text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Award className="w-4 h-4" /> Verification Claims ({claims.length})
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'students'
                ? 'bg-iiuc-green text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Users className="w-4 h-4" /> Students & Roles ({students.length})
          </button>
        </div>

        {activeTab === 'items' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search title, spot, or Student ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-iiuc-green"
            />
          </div>
        )}
      </div>

      {/* TAB 1: ALL ITEMS */}
      {activeTab === 'items' && (
        <div className="mt-6 bg-white/95 dark:bg-slate-900/95 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-iiuc-sand dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase">
                <th className="p-4">Type</th>
                <th className="p-4">Item Title</th>
                <th className="p-4">Posted By</th>
                <th className="p-4">Location</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        item.type === 'lost'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-slate-900 dark:text-white">
                    <Link to={`/items/${item.id}`} className="hover:text-iiuc-green">
                      {item.title}
                    </Link>
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">
                    {item.profiles?.full_name} ({item.profiles?.student_id})
                  </td>
                  <td className="p-4 text-slate-500 dark:text-slate-400">{item.location}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        item.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {item.status !== 'resolved' && (
                      <button
                        onClick={() => handleResolveItem(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-iiuc-green text-white font-bold hover:bg-iiuc-dark cursor-pointer"
                      >
                        Resolve
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                      title="Delete Post"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: ALL CLAIMS */}
      {activeTab === 'claims' && (
        <div className="mt-6 space-y-4">
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="bg-white/95 dark:bg-slate-900/95 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between gap-4"
            >
              <div>
                <span className="text-xs font-bold uppercase text-iiuc-green dark:text-emerald-400">
                  Item: {claim.items?.title}
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  Claimant: {claim.profiles?.full_name} ({claim.profiles?.student_id} •{' '}
                  {claim.profiles?.department})
                </p>
                <p className="text-xs text-slate-500">Phone: {claim.profiles?.phone}</p>
                <div className="mt-2 bg-iiuc-sand dark:bg-slate-800 p-3 rounded-xl text-xs text-slate-700 dark:text-slate-200">
                  <strong>Proof:</strong> {claim.proof_description}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {claim.status === 'pending' ? (
                  <>
                    <button
                      onClick={() => handleClaimDecision(claim.id, claim.item_id, 'approved')}
                      className="inline-flex items-center gap-1 bg-iiuc-green hover:bg-iiuc-dark text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4" /> Approve
                    </button>
                    <button
                      onClick={() => handleClaimDecision(claim.id, claim.item_id, 'rejected')}
                      className="inline-flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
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

      {/* TAB 3: STUDENTS & ROLES */}
      {activeTab === 'students' && (
        <div className="mt-6 bg-white/95 dark:bg-slate-900/95 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-iiuc-sand dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase">
                <th className="p-4">Student ID</th>
                <th className="p-4">Full Name</th>
                <th className="p-4">Department</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Role</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="p-4 font-extrabold text-iiuc-dark dark:text-emerald-400">
                    {st.student_id}
                  </td>
                  <td className="p-4 font-semibold text-slate-900 dark:text-white">
                    {st.full_name}
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">{st.department}</td>
                  <td className="p-4 text-slate-500">{st.phone}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        st.role === 'admin'
                          ? 'bg-iiuc-gold text-iiuc-dark'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {st.role || 'student'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {st.id !== user.id && (
                      <button
                        onClick={() => toggleUserRole(st)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-iiuc-green hover:text-white font-bold cursor-pointer transition-colors"
                      >
                        {st.role === 'admin' ? 'Demote to Student' : 'Make Admin'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
