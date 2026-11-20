import { useState } from 'react';
import { supabase } from '../supabaseClient';

function PostItem() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'lost',
    location: 'Library'
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // 👇 ১. প্রথমে চেক করবো ইউজার লগইন করা আছে কিনা
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first to report an item!");
      setLoading(false);
      return;
    }

    let imageUrl = '';

    // ২. ছবি আপলোড (যদি ছবি সিলেক্ট করা থাকে)
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('item-images')
        .upload(fileName, imageFile);

      if (uploadError) {
        alert("Error uploading image: " + uploadError.message);
        setLoading(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('item-images')
        .getPublicUrl(fileName);
      
      imageUrl = urlData.publicUrl;
    }

    // 👇 ৩. ডেটাবেসে ডেটা পাঠানো (এখানে user_id যোগ করা হয়েছে)
    const { error } = await supabase
      .from('items')
      .insert([
        { 
          title: formData.title, 
          description: formData.description, 
          type: formData.type, 
          location: formData.location,
          status: 'pending',
          image_url: imageUrl,
          user_id: user.id // 👈 এই লাইনটা নতুন যোগ হলো!
        }
      ]);

    setLoading(false);

    if (error) {
      alert("Error: " + error.message);
    } else {
      alert("Report successfully submitted! 🎉");
      setFormData({ title: '', description: '', type: 'lost', location: 'Library' });
      setImageFile(null);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', width: '500px' }}>
        <h2 style={{ textAlign: 'center', color: '#0F5132', marginBottom: '20px' }}>Report an Item</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div>
            <label style={{ fontWeight: 'bold' }}>Item Name</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Black Wallet" style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }}>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} required placeholder="Describe the item..." style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc', height: '80px' }}></textarea>
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }}>Type</label>
            <select name="type" value={formData.type} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }}>
              <option value="lost">Lost (হারিয়ে ফেলেছি)</option>
              <option value="found">Found (পেয়েছি)</option>
            </select>
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }}>Location</label>
            <select name="location" value={formData.location} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }}>
              <option value="Library">Library</option>
              <option value="Cafeteria">Cafeteria</option>
              <option value="Academic Building">Academic Building</option>
              <option value="Mosque">Mosque</option>
              <option value="Playground">Playground</option>
            </select>
          </div>

          <div>
            <label style={{ fontWeight: 'bold' }}>Upload Image (Optional)</label>
            <input type="file" accept="image/*" onChange={handleImageChange} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc', backgroundColor: '#f9f9f9' }} />
          </div>

          <button type="submit" disabled={loading} style={{ padding: '12px', backgroundColor: '#0F5132', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>

        </form>
      </div>
    </div>
  );
}

export default PostItem;