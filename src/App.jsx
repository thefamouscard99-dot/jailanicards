import React from 'react';
import { BrowserRouter as Router, Routes, Route, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import InvitationCards from './pages/InvitationCards';
import EnvelopesCards from './pages/EnvelopesCards';
import EnvelopesDetails from './pages/EnvelopesDetails';
import CorporateBoxes from './pages/CorporateBoxes';
import CardsDetails from './pages/CardsDetails';
import EditInvitation from './pages/EditInvitation';
import InvitationPage from './pages/InvitationPage';
import useGsap from './hooks/useGsap';

// Admin imports...
//...
import AdminLayout from './components/admin/AdminLayout';
import Login from './pages/admin/Login';
import RegisterAdmin from './pages/admin/RegisterAdmin';
import Dashboard from './pages/admin/Dashboard';
import Traffic from './pages/admin/Traffic';
import Admins from './pages/admin/Admins';
import CreateProduct from './pages/admin/CreateProduct';
import ProductList from './pages/admin/ProductList';
import EditProduct from './pages/admin/EditProduct';
import SeoBlogPage from './pages/SeoBlogPage';


const ProductDetailsRoute = () => {
  const { type } = useParams();

  if (type === 'invitations') {
    return <CardsDetails />;
  }

  return <EnvelopesDetails />;
};

const App = () => {
  useGsap();

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin/register" element={<RegisterAdmin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="traffic" element={<Traffic />} />
          <Route path="admins" element={<Admins />} />
          <Route path="products" element={<ProductList />} />
          <Route path="create-product" element={<CreateProduct />} />
          <Route path="edit-product/:id" element={<EditProduct />} />
        </Route>

        {/* Public Routes */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/invitations" element={<InvitationCards />} />
          <Route path="/envelopes" element={<EnvelopesCards />} />
          <Route path="/envelope/:index" element={<EnvelopesDetails />} />
          <Route path="/box-packaging" element={<CorporateBoxes />} />
          <Route path="/edit/:slug" element={<EditInvitation />} />
          <Route path="/card/:index" element={<CardsDetails />} />
          <Route path="/product/:type/:index" element={<ProductDetailsRoute />} />
          <Route path="/weddingcards-in-pakistan" element={<SeoBlogPage />} />
          <Route path="/weddingcards-in-uae" element={<SeoBlogPage />} />
          <Route path="/beautiful-weddingcards" element={<SeoBlogPage />} />
          <Route path="/wedding-invitations" element={<SeoBlogPage />} />
          <Route path="/weddingstationery" element={<SeoBlogPage />} />
        </Route>

        {/* Dynamic wedding invitation pages — MUST be last to avoid shadowing other routes */}
        <Route path="/:slug" element={<InvitationPage />} />
      </Routes>
    </Router>
  );
};

export default App;
