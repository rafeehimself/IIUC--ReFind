import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

function ItemDetails() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    fetchItemDetails();
  }, []);

  const fetchItemDetails = async () => {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('id', id)
      .single(); 

    if (error) {
      console.log("Error fetching details:", error);
    } else {
      setItem(data);
    }
    setLoading(false);
  };

  const handleClaim = async () => {
    setClaiming(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      alert("Please login first to claim this item!");
      setClaiming(false);
      navigate('/login');
      return;
    }

    // নিজের পোস্ট করা জিনিস নিজে ক্লেইম করা যাবে না
    if (user.id === item.user_id) {
      alert("You cannot claim your own reported item!");
      setClaiming(false);
      return;
    }

    const { error } = await supabase
      .from('claims')
      .insert([{ item_id: item.id, claimer_id: user.id, status: 'pending' }]);

    setClaiming(false);

    if (error) {
      alert("Error claiming item: " + error.message);
    } else {
      alert("Claim request sent successfully! 🎉");
      navigate('/'); 
    }
  };

  if (loading) return <h2 style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</h2>;
  if (!item) return <h2 style={{ textAlign: 'center', marginTop: '50px' }}>Item not found!</h2>;

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', width: '600px' }}>
        
        {item.image_url && (
          <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '10px', marginBottom: '20px' }} />
        )}

        <span style={{ backgroundColor: item.type === 'lost' ? '#dc3545' : '#198754', color: 'white', padding: '5px 15px', borderRadius: '15px', fontSize: '14px', fontWeight: 'bold' }}>
          {item.type.toUpperCase()}
        </span>

        <h1 style={{ color: '#0F5132', margin: '15px 0' }}>{item.title}</h1>
        <p style={{ fontSize: '18px', color: '#333' }}>{item.description}</p>
        
        <div style={{ backgroundColor: '#f4f7f6', padding: '15px', borderRadius: '5px', margin: '20px 0' }}>
          <p style={{ margin: '5px 0' }}><strong>📍 Location:</strong> {item.location}</p>
          <p style={{ margin: '5px 0' }}><strong>📅 Date:</strong> {new Date(item.created_at).toLocaleDateString()}</p>
          <p style={{ margin: '5px 0' }}><strong>Status:</strong> {item.status ? item.status.toUpperCase() : 'PENDING'}</p>
        </div>

        {/* 👇 ক্লেইম বাটন */}
        <button 
          onClick={handleClaim} 
          disabled={claiming || item.status === 'returned'}
          style={{ width: '100%', padding: '15px', backgroundColor: item.status === 'returned' ? '#ccc' : '#D4AF37', color: 'white', border: 'none', borderRadius: '5px', fontSize: '18px', fontWeight: 'bold', cursor: item.status === 'returned' ? 'not-allowed' : 'pointer' }}
        >
          {claiming ? 'Sending Request...' : (item.status === 'returned' ? 'Already Returned' : 'Claim This Item')}
        </button>

      </div>
    </div>
  );
}

export default ItemDetails;