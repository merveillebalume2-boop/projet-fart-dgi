import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, UserPlus, Mail, Phone, MapPin, Hash, Search, UserCircle, Globe, Inbox } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '', nif: '' });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const res = await axios.get('/api/clients', { headers: { 'x-auth-token': localStorage.getItem('token') } });
      setClients(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData._id) {
        await axios.put(`/api/clients/${formData._id}`, formData, { headers: { 'x-auth-token': localStorage.getItem('token') } });
      } else {
        await axios.post('/api/clients', formData, { headers: { 'x-auth-token': localStorage.getItem('token') } });
      }
      setFormData({ name: '', email: '', phone: '', address: '', nif: '' });
      setShowModal(false);
      fetchClients();
    } catch (err) {
      alert('Erreur lors de l’enregistrement');
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.nif.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>Clients</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Gérez votre annuaire de partenaires et clients.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Rechercher un client..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => { setFormData({ name: '', email: '', phone: '', address: '', nif: '' }); setShowModal(true); }} className="btn btn-primary">
            <UserPlus size={18} /> Nouveau Client
          </button>
        </div>
      </div>

      {filteredClients.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem 2rem', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px dashed var(--border)' }}>
          <Inbox size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.5 }} />
          <h3 style={{ color: 'var(--text-muted)' }}>Aucun client trouvé</h3>
          <p style={{ color: 'var(--text-muted)' }}>Ajoutez votre premier client pour commencer à facturer.</p>
        </div>
      ) : (
        <div className="grid grid-3">
          <AnimatePresence mode='popLayout'>
            {filteredClients.map(client => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -5 }} 
                key={client._id} 
                className="card glass-card"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', color: 'white', padding: '0.75rem', borderRadius: '12px' }}>
                    <UserCircle size={24} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontWeight: 700 }}>{client.name}</h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>ID: {client._id.slice(-6)}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', padding: '1.2rem', background: 'rgba(79, 70, 229, 0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', fontSize: '0.9rem' }}>
                    <div style={{ color: 'var(--primary)', opacity: 0.8 }}><Hash size={16} /></div>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>NIF:</span> {client.nif}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', fontSize: '0.9rem' }}>
                    <div style={{ color: 'var(--primary)', opacity: 0.8 }}><Mail size={16} /></div>
                    {client.email}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', fontSize: '0.9rem' }}>
                    <div style={{ color: 'var(--primary)', opacity: 0.8 }}><Phone size={16} /></div>
                    {client.phone}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', fontSize: '0.9rem' }}>
                    <div style={{ color: 'var(--primary)', opacity: 0.8 }}><MapPin size={16} /></div>
                    {client.address}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.5rem' }}>
                   <button onClick={() => { setFormData(client); setShowModal(true); }} className="btn" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', background: 'rgba(79, 70, 229, 0.05)', color: 'var(--primary)' }}>Modifier</button>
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
                <h2 style={{ margin: 0, fontWeight: 800 }}>{formData._id ? 'Modifier le Client' : 'Ajouter un Client'}</h2>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Plus size={24} style={{ transform: 'rotate(45deg)' }} /></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1.2rem' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Nom / Raison Sociale</label>
                  <input type="text" required placeholder="Ex: Entreprise S.A.R.L" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </div>
                
                <div className="grid grid-2" style={{ marginBottom: '1.2rem' }}>
                  <div>
                    <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>NIF (RDC)</label>
                    <input type="text" required placeholder="Ex: 00-1234567-X" value={formData.nif} onChange={e => setFormData({ ...formData, nif: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Téléphone</label>
                    <input type="text" placeholder="+243..." value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                  </div>
                </div>

                <div style={{ marginBottom: '1.2rem' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Email de contact</label>
                  <input type="email" placeholder="contact@domaine.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                </div>
                
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Adresse Physique</label>
                  <textarea rows="2" placeholder="Localisation complète..." value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                  <button type="button" onClick={() => setShowModal(false)} className="btn" style={{ background: 'var(--border)' }}>Annuler</button>
                  <button type="submit" className="btn btn-primary">{formData._id ? 'Mettre à jour' : 'Enregistrer le client'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Clients;

