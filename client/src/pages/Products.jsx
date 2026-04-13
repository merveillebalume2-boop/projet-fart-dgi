import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Package, Search, AlertCircle, TrendingUp, Inbox } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', priceHT: '', stock: '', category: '' });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/products', { headers: { 'x-auth-token': localStorage.getItem('token') } });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData, priceHT: Number(formData.priceHT), stock: Number(formData.stock) };
      if (formData._id) {
        await axios.put(`/api/products/${formData._id}`, data, { headers: { 'x-auth-token': localStorage.getItem('token') } });
      } else {
        await axios.post('/api/products', data, { headers: { 'x-auth-token': localStorage.getItem('token') } });
      }
      setFormData({ name: '', description: '', priceHT: '', stock: '', category: '' });
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      alert('Erreur lors de l’enregistrement');
    }
  };

  const deleteProduct = async (id) => {
    if (window.confirm('Supprimer ce produit ?')) {
      await axios.delete(`/api/products/${id}`, { headers: { 'x-auth-token': localStorage.getItem('token') } });
      fetchProducts();
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStockBadge = (stock) => {
    if (stock <= 0) return <span className="badge badge-error"><AlertCircle size={12}/> Rupture</span>;
    if (stock <= 5) return <span className="badge badge-warning"><AlertCircle size={12}/> Stock Faible</span>;
    return <span className="badge badge-success">En Stock</span>;
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>Inventaire</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Gérez vos produits, services et niveaux de stock.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Rechercher un produit..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => { setFormData({ name: '', description: '', priceHT: '', stock: '', category: '' }); setShowModal(true); }} className="btn btn-primary">
            <Plus size={18} /> Nouveau Produit
          </button>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem 2rem', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px dashed var(--border)' }}>
          <Inbox size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.5 }} />
          <h3 style={{ color: 'var(--text-muted)' }}>Aucun produit trouvé</h3>
          <p style={{ color: 'var(--text-muted)' }}>Essayez de modifier votre recherche ou ajoutez un nouveau produit.</p>
        </div>
      ) : (
        <div className="grid grid-3">
          <AnimatePresence mode='popLayout'>
            {filteredProducts.map(product => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -5 }} 
                key={product._id} 
                className="card glass-card"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div style={{ background: 'linear-gradient(135deg, var(--primary), #818cf8)', color: 'white', padding: '0.75rem', borderRadius: '12px', boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)' }}>
                    <Package size={22} />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => { setFormData({ ...product, priceHT: product.priceHT || product.price }); setShowModal(true); }} className="btn" style={{ padding: '0.5rem', background: 'rgba(79, 70, 229, 0.05)', color: 'var(--primary)' }}><Edit size={16}/></button>
                    <button onClick={() => deleteProduct(product._id)} className="btn" style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.05)', color: 'var(--error)' }}><Trash2 size={16}/></button>
                  </div>
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <h3 style={{ margin: 0, fontWeight: 700 }}>{product.name}</h3>
                    {product.category && <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.05em' }}>• {product.category}</span>}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', minHeight: '3em', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.description || 'Aucune description disponible.'}</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Prix Unitaire</span>
                    <span style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--text)' }}>{(product.priceHT || product.price || 0).toLocaleString()} $</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>Stock: {product.stock || 0}</span>
                    {getStockBadge(product.stock || 0)}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="card" style={{ width: '100%', maxWidth: '500px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ margin: 0, fontWeight: 800 }}>{formData._id ? 'Modifier le Produit' : 'Ajouter un Produit'}</h2>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Plus size={24} style={{ transform: 'rotate(45deg)' }} /></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1.2rem' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Nom du produit</label>
                  <input type="text" required placeholder="Ex: Laptop Dell XPS 15" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </div>
                
                <div className="grid grid-2" style={{ marginBottom: '1.2rem' }}>
                  <div>
                    <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Catégorie</label>
                    <input type="text" placeholder="Ex: Informatique" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Stock initial</label>
                    <input type="number" required placeholder="0" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} />
                  </div>
                </div>

                <div style={{ marginBottom: '1.2rem' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Prix Unitaire ($)</label>
                  <input type="number" step="0.01" required placeholder="0.00" value={formData.priceHT} onChange={e => setFormData({ ...formData, priceHT: e.target.value })} />
                </div>
                
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Description</label>
                  <textarea rows="3" placeholder="Description courte du produit..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                  <button type="button" onClick={() => setShowModal(false)} className="btn" style={{ background: 'var(--border)' }}>Annuler</button>
                  <button type="submit" className="btn btn-primary">{formData._id ? 'Enregistrer les modifications' : 'Créer le produit'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Products;

