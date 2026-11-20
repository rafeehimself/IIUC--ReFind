import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [isLogin, setIsLogin] = useState(true); // লগইন না রেজিস্ট্রেশন তা ট্র্যাক করার জন্য
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); // পেজ পরিবর্তনের জন্য

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (isLogin) {
      // লগইন লজিক
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        alert("Login Error: " + error.message);
      } else {
        alert("Successfully Logged In! 🎉");
        navigate('/'); // লগইন হলে হোম পেজে চলে যাবে
      }
    } else {
      // রেজিস্ট্রেশন লজিক
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        alert("Sign Up Error: " + error.message);
      } else {
        alert("Registration Successful! You can now login.");
        setIsLogin(true); // রেজিস্ট্রেশন হলে লগইন মোডে চলে যাবে
      }
    }
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', backgroundColor: '#f4f7f6' }}>
      <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', width: '400px' }}>
        
        <h2 style={{ textAlign: 'center', color: '#0F5132', marginBottom: '30px', fontSize: '28px' }}>
          {isLogin ? 'Student Login' : 'Create an Account'}
        </h2>
        
        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontWeight: 'bold' }}>Email Address</label>
            <input 
              type="email" 
              placeholder="Enter your IIUC email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: '100%', padding: '12px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '16px', boxSizing: 'border-box' }} 
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontWeight: 'bold' }}>Password</label>
            <input 
              type="password" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '12px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '16px', boxSizing: 'border-box' }} 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            style={{ padding: '14px', backgroundColor: '#0F5132', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold', marginTop: '10px' }}
          >
            {loading ? 'Processing...' : (isLogin ? 'Log In' : 'Sign Up')}
          </button>
          
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px', color: '#666' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span 
            onClick={() => setIsLogin(!isLogin)} 
            style={{ color: '#D4AF37', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {isLogin ? 'Register here' : 'Login here'}
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;