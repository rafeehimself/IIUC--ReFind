import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

function ItemDetails() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    supabase.from('items').select('*').eq('id', id).single().then(({data}) => { if(data) setItem(data); });
  }, [id]);

  const handleClaim = async () => {
    setClaiming(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { alert("Login first!"); navigate('/login'); return; }
    if (user.id === item.user_id) { alert("Cannot claim your own item!"); setClaiming(false); return; }

    const { error } = await supabase.from('claims').insert([{ item_id: item.id, claimer_id: user.id, status: 'pending' }]);
    setClaiming(false);
    if (error) alert("Error: " + error.message);
    else { alert("Claim sent! 🎉"); navigate('/'); }
  };

  if (!item) return <p style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</p>;

  return (
    <div className="form-container" style={{ maxWidth: '600px' }}>
      {item.image_url && <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '10px', marginBottom: '20px' }} />}
      <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>{item.type.toUpperCase()}</span>
      <h1 style={{ color: '#0F5132', margin: '10px 0' }}>{item.title}</h1>
      <p style={{ fontSize: '18px', color: '#444' }}>{item.description}</p>
      
      <div style={{ background: '#f4f7f6', padding: '15px', borderRadius: '8px', margin: '20px 0' }}>
        <p style={{ margin: '5px 0' }}><strong>📍 Location:</strong> {item.location}</p>
        <p style={{ margin: '5px 0' }}><strong>📅 Date:</strong> {new Date(item.created_at).toLocaleDateString()}</p>
        <p style={{ margin: '5px 0' }}><strong>Status:</strong> {item.status.toUpperCase()}</p>
      </div>
      
      <button onClick={handleClaim} disabled={claiming || item.status === 'returned'} className="btn btn-gold" style={{ width: '100%', padding: '15px', fontSize: '16px' }}>
        {claiming ? 'Sending...' : (item.status === 'returned' ? 'Returned' : 'Claim This Item')}
      </button>
    </div>
  );
}
export default ItemDetails;