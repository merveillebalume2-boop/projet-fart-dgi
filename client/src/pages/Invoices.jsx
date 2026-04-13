import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Download, FileText, Trash2, Search, Filter, Calendar, User, DollarSign, CheckCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [newInvoice, setNewInvoice] = useState({ client: '', items: [], currency: 'USD' });

  useEffect(() => {
    fetchInvoices();
    fetchData();
  }, []);

  const fetchInvoices = async () => {
    const res = await axios.get('/api/invoices', { headers: { 'x-auth-token': localStorage.getItem('token') } });
    setInvoices(res.data);
  };

  const fetchData = async () => {
    const [cRes, pRes] = await Promise.all([
      axios.get('/api/clients', { headers: { 'x-auth-token': localStorage.getItem('token') } }),
      axios.get('/api/products', { headers: { 'x-auth-token': localStorage.getItem('token') } })
    ]);
    setClients(cRes.data);
    setProducts(pRes.data);
  };

  const addItem = () => {
    setNewInvoice({ ...newInvoice, items: [...newInvoice.items, { productId: '', name: '', quantity: 1, priceHT: 0 }] });
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...newInvoice.items];
    if (field === 'productId') {
      const prod = products.find(p => p._id === value);
      if (prod) {
        updatedItems[index] = { ...updatedItems[index], productId: value, name: prod.name, priceHT: prod.priceHT || prod.price };
      }
    } else {
      updatedItems[index][field] = value;
    }
    setNewInvoice({ ...newInvoice, items: updatedItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newInvoice.items.length === 0) return alert('Ajoutez au moins un article');
    await axios.post('/api/invoices', newInvoice, { headers: { 'x-auth-token': localStorage.getItem('token') } });
    setShowModal(false);
    fetchInvoices();
  };

  const downloadPDF = async (id) => {
    const res = await axios.get(`/api/invoices/${id}/download`, {
      headers: { 'x-auth-token': localStorage.getItem('token') },
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `facture-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (inv.client?.name && inv.client.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusBadge = (status) => {
    switch(status) {
      case 'paid': return <span className="badge badge-success"><CheckCircle size={12}/> Payée</span>;
      case 'issued': return <span className="badge badge-primary"><Clock size={12}/> Émise</span>;
      default: return <span className="badge badge-warning">{status}</span>;
    }
  };

  const stats = {
    total: filteredInvoices.reduce((acc, curr) => acc + (curr.totalTTC || 0), 0),
    count: filteredInvoices.length,
    lastMonth: invoices.filter(inv => new Date(inv.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>Factures</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Gérez vos ventes et le suivi des paiements.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="N° facture ou client..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => { setNewInvoice({ client: '', items: [], currency: 'USD' }); setShowModal(true); }} className="btn btn-primary">
            <Plus size={18} /> Nouvelle Facture
          </button>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: '2.5rem' }}>
        <div className="card glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', padding: '1rem', borderRadius: '12px' }}>
            <FileText size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>Total Factures</p>
            <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{stats.count}</h3>
          </div>
        </div>
        <div className="card glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '1rem', borderRadius: '12px' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>Chiffre d'Affaire</p>
            <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{stats.total.toLocaleString()} $</h3>
          </div>
        </div>
        <div className="card glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', padding: '1rem', borderRadius: '12px' }}>
            <Calendar size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>Dernier 30 Jours</p>
            <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{stats.lastMonth} factures</h3>
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>N° FACTURE</th>
                <th>CLIENT</th>
                <th>DATE</th>
                <th>STATUT</th>
                <th style={{ textAlign: 'right' }}>TOTAL TTC</th>
                <th style={{ textAlign: 'center' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map(inv => (
                <tr key={inv._id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{inv.invoiceNumber}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <User size={14} style={{ color: 'var(--text-muted)' }} />
                      {inv.client?.name}
                    </div>
                  </td>
                  <td>{new Date(inv.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td>{getStatusBadge(inv.status)}</td>
                  <td style={{ fontWeight: 800, textAlign: 'right' }}>{inv.totalTTC.toLocaleString()} {inv.currency}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button onClick={() => downloadPDF(inv._id)} className="btn" style={{ padding: '0.6rem', color: 'var(--primary)', background: 'rgba(79, 70, 229, 0.05)' }}>
                      <Download size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                    Aucune facture trouvée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="card" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ margin: 0, fontWeight: 800 }}>Nouvelle Facture</h2>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Plus size={24} style={{ transform: 'rotate(45deg)' }} /></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="grid grid-2" style={{ marginBottom: '2rem', background: 'rgba(79, 70, 229, 0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <div>
                    <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Client</label>
                    <select required onChange={(e) => setNewInvoice({ ...newInvoice, client: e.target.value })}>
                      <option value="">Sélectionner un client</option>
                      {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Devise</label>
                    <select onChange={(e) => setNewInvoice({ ...newInvoice, currency: e.target.value })}>
                      <option value="USD">Dollar Américain (USD)</option>
                      <option value="CDF">Franc Congolais (CDF)</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4 style={{ margin: 0, fontWeight: 700, color: 'var(--text)' }}>Détails des Articles</h4>
                    <button type="button" onClick={addItem} className="btn" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem', background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)' }}>
                      + Ajouter un article
                    </button>
                  </div>
                  
                  {newInvoice.items.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', border: '1px dashed var(--border)', borderRadius: '12px', color: 'var(--text-muted)' }}>
                      Aucun article ajouté à cette facture.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {newInvoice.items.map((item, idx) => (
                        <div key={idx} className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '2fr 0.8fr 1fr 0.4fr', gap: '1rem', alignItems: 'flex-end', background: 'var(--background)', padding: '1rem', borderRadius: '12px' }}>
                          <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Produit / Service</label>
                            <select required onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}>
                              <option value="">Sélectionner</option>
                              {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                            </select>
                          </div>
                          <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Quantité</label>
                            <input type="number" min="1" value={item.quantity} onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)} />
                          </div>
                          <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Prix Unit. ($)</label>
                            <input type="number" readOnly value={item.priceHT} style={{ background: 'transparent', border: 'none', fontWeight: 700, fontSize: '1.1rem' }} />
                          </div>
                          <button type="button" onClick={() => {
                            const items = [...newInvoice.items];
                            items.splice(idx, 1);
                            setNewInvoice({ ...newInvoice, items });
                          }} className="btn" style={{ color: 'var(--error)', background: 'rgba(239, 68, 68, 0.05)', padding: '0.6rem' }}><Trash2 size={18} /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                  <button type="button" onClick={() => setShowModal(false)} className="btn" style={{ background: 'var(--border)' }}>Annuler</button>
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Générer la facture</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Invoices;

