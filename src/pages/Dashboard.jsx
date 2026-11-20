import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

function Dashboard() {
  const [myItems, setMyItems] = useState([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('items').select(`*, claims ( id, claimer_id, status )`).eq('user_id', user.id).order('created_at', { ascending: false });
      if (data) setMyItems(data);
    }
  };

  const updateStatus = async (itemId, claimId, status, itemStatus) => {
    await supabase.from('claims').update({ status }).eq('id', claimId);
    if (itemStatus) await supabase.from('items').update({ status: itemStatus }).eq('id', itemId);
    fetchData();
  };

  return (
    <div className="container">
      <h2 style={{ color: '#0F5132', borderBottom: '2px solid #0F5132', paddingBottom: '10px' }}>My Dashboard</h2>
      {myItems.length === 0 && <p>No items reported yet.</p>}

      {myItems.map((item) => (
        <div key={item.id} className="dash-item">
          <div className="dash-header">
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              {item.image_url && <img src={item.image_url} alt="img" style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />}
              <div>
                <h3 style={{ margin: '0 0 5px 0' }}>{item.title}</h3>
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>📍 {item.location}</p>
              </div>
            </div>
            <span className={`badge ${item.status === 'pending' ? 'badge-gold' : 'badge-found'}`} style={{ backgroundColor: item.status === 'pending' ? '#D4AF37' : '#198754' }}>
              {item.status.toUpperCase()}
            </span>
          </div>

          <h4 style={{ margin: '15px 0 10px 0', color: '#444' }}>Claim Requests ({item.claims?.length || 0})</h4>
          {item.claims?.map(claim => (
            <div key={claim.id} className="claim-box">
              <div>
                <p style={{ margin: '0 0 5px 0', fontSize: '14px' }}><strong>User ID:</strong> {claim.claimer_id.substring(0, 8)}...</p>
                <p style={{ margin: 0, fontSize: '12px', fontWeight: 'bold', color: claim.status === 'pending' ? '#D4AF37' : (claim.status === 'accepted' ? '#198754' : '#dc3545') }}>
                  Status: {claim.status.toUpperCase()}
                </p>
              </div>
              {claim.status === 'pending' && item.status !== 'returned' && (
                <div className="claim-actions">
                  <button onClick={() => updateStatus(item.id, claim.id, 'accepted', 'returned')} className="btn btn-green" style={{ width: 'auto', padding: '8px 15px', margin: 0 }}>Accept</button>
                  <button onClick={() => updateStatus(item.id, claim.id, 'rejected', null)} className="btn btn-red">Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
export default Dashboard;