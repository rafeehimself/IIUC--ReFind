import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import PostItem from './pages/PostItem';
import Dashboard from './pages/Dashboard';
import ItemDetails from './pages/ItemDetails';
import Navbar from './components/Navbar';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/post" element={<PostItem />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* 👇 আইটেম ডিটেইলসের রাউট */}
        <Route path="/item/:id" element={<ItemDetails />} /> 
      </Routes>
    </BrowserRouter>
  );
}

export default App;