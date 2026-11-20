import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

function Home() {
  const [items, setItems] = useState([]); 
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null); 
  const navigate = useNavigate();

  useEffect(() => {
    const checkUserAndFetch = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (!user) navigate('/login'); 
      else {
        const { data } = await supabase.from('items').select('*').order('created_at', { ascending: false }); 
        if (data) setItems(data);
      }
    };
    checkUserAndFetch();
  }, [navigate]);

  const filteredItems = items.filter((item) => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) return null; 

  return (
    <div className="container">
      <div style={{ textAlign: 'center', margin: '40px 0' }}>
        <h1 style={{ fontSize: '36px', color: '#0F5132', marginBottom: '10px' }}>Lost Something on Campus?</h1>
        <p style={{ color: '#666', fontSize: '18px' }}>Search our database to find your lost items or report a found item.</p>
      </div>

      <div className="search-bar">
        <input 
          type="text" placeholder="Search by item name..." 
          value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          className="form-control" style={{ maxWidth: '400px' }}
        />
        <button className="btn btn-gold">Search</button>
      </div>

      <h2 style={{ borderBottom: '2px solid #0F5132', paddingBottom: '10px', color: '#0F5132' }}>Recent Reports</h2>
      
      <div className="card-grid">
        {filteredItems.map((item) => (
          <Link to={`/item/${item.id}`} key={item.id} className="card">
            {item.image_url ? (
              <img src={item.image_url} alt={item.title} />
            ) : (
              <div style={{ width: '100%', height: '180px', background: '#eee', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '15px' }}>No Image</div>
            )}
            <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>{item.type.toUpperCase()}</span>
            <h3 style={{ margin: '10px 0', fontSize: '20px', color: '#333' }}>{item.title}</h3>
            <p style={{ color: '#666', margin: '0 0 10px 0', fontSize: '14px' }}>{item.description}</p>
            <p style={{ color: '#555', fontSize: '14px', margin: '5px 0' }}>📍 {item.location}</p>
            <p style={{ color: '#888', fontSize: '12px', margin: '0' }}>📅 {new Date(item.created_at).toLocaleDateString()}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
export default Home;