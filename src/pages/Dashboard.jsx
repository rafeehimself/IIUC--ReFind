import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

function Dashboard() {
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyItemsWithClaims();
  }, []);

  const fetchMyItemsWithClaims = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    // আমার পোস্ট করা জিনিসগুলো আনবো, সাথে তাদের উপর আসা ক্লেইমগুলোও (Join)
    const { data, error } = await supabase
      .from('items')
      .select(`
        *,
        claims (
          id,
          claimer_id,
          status
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.log(error);
    } else {
      setMyItems(data);
    }
    setLoading(false);
  };

  // ক্লেইম Accept করার ফাংশন
  const handleAcceptClaim = async (itemId, claimId) => {
    await supabase.from('claims').update({ status: 'accepted' }).eq('id', claimId);
    await supabase.from('items').update({ status: 'returned' }).eq('id', itemId);

    alert("Claim accepted! Item marked as returned. 🎉");
    fetchMyItemsWithClaims(); 
  };

  // ক্লেইম Reject করার ফাংশন
  const handleRejectClaim = async (claimId) => {
    await supabase.from('claims').update({ status: 'rejected' }).eq('id', claimId);
    
    alert("Claim rejected.");
    fetchMyItemsWithClaims(); 
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'Arial, sans-serif', minHeight: '80vh', backgroundColor: '#f4f7f6' }}>
      <h2 style={{ color: '#0F5132', borderBottom: '2px solid #0F5132', paddingBottom: '10px' }}>
        My Dashboard
      </h2>
      <p style={{ color: '#666', marginBottom: '30px' }}>Manage your reported items and review incoming claims.</p>

      {loading && <p>Loading your reports...</p>}

      {!loading && myItems.length === 0 && (
        <p style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '5px' }}>You haven't reported any items yet.</p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {myItems.map((item) => (
          <div key={item.id} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '15px' }}>
              {item.image_url ? (
                <img src={item.image_url} alt={item.title} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '5px', marginRight: '15px' }} />
              ) : (
                <div style={{ width: '60px', height: '60px', backgroundColor: '#eee', borderRadius: '5px', marginRight: '15px' }}></div>
              )}
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 5px 0' }}>{item.title}</h3>
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>📍 {item.location}</p>
              </div>
              <div>
                <span style={{ backgroundColor: item.status === 'pending' ? '#D4AF37' : '#198754', color: 'white', padding: '5px 15px', borderRadius: '15px', fontSize: '14px', fontWeight: 'bold' }}>
                  {item.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* ক্লেইম রিকোয়েস্ট লিস্ট */}
            <div>
              <h4 style={{ margin: '0 0 10px 0', color: '#555' }}>Claim Requests ({item.claims?.length || 0})</h4>
              
              {(!item.claims || item.claims.length === 0) ? (
                <p style={{ color: '#999', fontSize: '14px' }}>No claims yet.</p>
              ) : (
                item.claims.map((claim) => (
                  <div key={claim.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '14px' }}><strong>Claimer ID:</strong> {claim.claimer_id.substring(0,8)}...</p>
                      <p style={{ margin: 0, fontSize: '12px', color: claim.status === 'pending' ? '#D4AF37' : (claim.status === 'accepted' ? '#198754' : '#dc3545') }}>Status: {claim.status.toUpperCase()}</p>
                    </div>
                    
                    {/* যদি ক্লেইম pending থাকে, তবেই Accept/Reject বাটন দেখাবে */}
                    {claim.status === 'pending' && item.status !== 'returned' && (
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={() => handleAcceptClaim(item.id, claim.id)} style={{ padding: '8px 15px', backgroundColor: '#198754', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Accept</button>
                        <button onClick={() => handleRejectClaim(claim.id)} style={{ padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Reject</button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;