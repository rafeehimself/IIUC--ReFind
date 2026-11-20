import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

function Home() {
  const [items, setItems] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null); 
  const navigate = useNavigate(); // 👈 ডাইরেক্ট পেজে পাঠানোর জন্য

  useEffect(() => {
    const checkUserAndFetch = async () => {
      // ইউজার চেক করা
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (!user) {
        // 👇 ইউজার লগইন না থাকলে সরাসরি লগইন পেজে পাঠিয়ে দেবে
        navigate('/login'); 
      } else {
        // লগইন থাকলে ডেটা আনবে
        fetchItems();
      }
    };

    checkUserAndFetch();
  }, [navigate]);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false }); 

    if (error) {
      console.log("Error fetching data:", error);
    } else {
      setItems(data);
    }
    setLoading(false);
  };

  const filteredItems = items.filter((item) => {
    const query = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(query) || 
      item.description.toLowerCase().includes(query)
    );
  });

  // যদি লোডিং শেষ হয়ে যায় এবং ইউজার না থাকে, তবে কিছুই রেন্ডার করবে না (কারণ সে ইতিমধ্যে লগইন পেজে চলে গেছে)
  if (!user) {
    return null; 
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
      
      <div style={{ textAlign: 'center', margin: '40px 0' }}>
        <h1 style={{ fontSize: '36px', color: '#0F5132', marginBottom: '10px' }}>
          Lost Something on Campus?
        </h1>
        <p style={{ fontSize: '18px', color: '#555' }}>
          Search our database to find your lost items or report a found item.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '50px' }}>
        <input 
          type="text" 
          placeholder="Search by item name or keyword..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ padding: '12px', width: '400px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '16px' }}
        />
        <button style={{ padding: '12px 25px', backgroundColor: '#D4AF37', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
          Search
        </button>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h2 style={{ borderBottom: '2px solid #0F5132', paddingBottom: '10px', color: '#0F5132' }}>
          Recent Reports
        </h2>
        
        {loading && <p style={{ textAlign: 'center', marginTop: '20px' }}>Loading items...</p>}

        {!loading && filteredItems.length === 0 && (
          <p style={{ textAlign: 'center', marginTop: '20px', color: '#666' }}>No matching items found!</p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
          
          {filteredItems.map((item) => (
            <Link to={`/item/${item.id}`} key={item.id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'pointer' }}>
                
                {item.image_url && (
                  <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '5px', marginBottom: '10px' }} />
                )}

                <span style={{ backgroundColor: item.type === 'lost' ? '#dc3545' : '#198754', color: 'white', padding: '4px 10px', borderRadius: '15px', fontSize: '12px', fontWeight: 'bold' }}>
                  {item.type.toUpperCase()}
                </span>
                
                <h3 style={{ margin: '15px 0 5px 0', color: '#333' }}>{item.title}</h3>
                <p style={{ color: '#666', margin: '0', fontSize: '14px' }}>{item.description}</p>
                <p style={{ color: '#666', margin: '10px 0 5px 0' }}>📍 Location: {item.location}</p>
                <p style={{ color: '#666', margin: '0', fontSize: '12px' }}>
                  📅 Date: {new Date(item.created_at).toLocaleDateString()}
                </p>
              </div>
            </Link>
          ))}

        </div>
      </div>

    </div>
  );
}

export default Home;