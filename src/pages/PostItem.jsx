import { useState } from 'react';
import { supabase } from '../supabaseClient';

function PostItem() {
  const [formData, setFormData] = useState({ title: '', description: '', type: 'lost', location: 'Library' });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { alert("Please login first!"); setLoading(false); return; }

    let imageUrl = '';
    if (imageFile) {
      const fileName = `${Date.now()}.${imageFile.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('item-images').upload(fileName, imageFile);
      if (!error) {
        const { data } = supabase.storage.from('item-images').getPublicUrl(fileName);
        imageUrl = data.publicUrl;
      }
    }

    const { error } = await supabase.from('items').insert([{ 
      ...formData, status: 'pending', image_url: imageUrl, user_id: user.id 
    }]);

    setLoading(false);
    if (error) alert("Error: " + error.message);
    else {
      alert("Report successfully submitted! 🎉");
      setFormData({ title: '', description: '', type: 'lost', location: 'Library' });
      setImageFile(null);
    }
  };

  return (
    <div className="form-container">
      <h2 style={{ textAlign: 'center', color: '#0F5132', marginTop: 0 }}>Report an Item</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Item Name</label>
          <input type="text" name="title" className="form-control" value={formData.title} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea name="description" className="form-control" value={formData.description} onChange={handleChange} required style={{ height: '80px' }}></textarea>
        </div>
        <div className="form-group">
          <label>Type</label>
          <select name="type" className="form-control" value={formData.type} onChange={handleChange}>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </div>
        <div className="form-group">
          <label>Location</label>
          <select name="location" className="form-control" value={formData.location} onChange={handleChange}>
            <option value="Library">Library</option>
            <option value="Cafeteria">Cafeteria</option>
            <option value="Academic Building">Academic Building</option>
            <option value="Mosque">Mosque</option>
            <option value="Playground">Playground</option>
          </select>
        </div>
        <div className="form-group">
          <label>Upload Image (Optional)</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="form-control" />
        </div>
        <button type="submit" disabled={loading} className="btn btn-green">
          {loading ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>
    </div>
  );
}
export default PostItem;