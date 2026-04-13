import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { TrendingUp, Users, Package, Wallet, ArrowUpRight, ArrowDownRight, Clock, FileText, ChevronRight, BarChart3, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCA: 0,
    totalVAT: 0,
    invoiceCount: 0,
    recentInvoices: [],
    clientCount: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const [statsRes, clientsRes] = await Promise.all([
        axios.get('/api/stats/dashboard', { headers: { 'x-auth-token': token } }),
        axios.get('/api/clients', { headers: { 'x-auth-token': token } })
      ]);
      setStats({ ...statsRes.data, clientCount: clientsRes.data.length });
    } catch (err) {
      console.error(err);
    }
  };

  const data = [
    { name: 'Jan', val: 400 },
    { name: 'Feb', val: 300 },
    { name: 'Mar', val: 500 },
    { name: 'Apr', val: 450 },
    { name: 'May', val: 600 },
    { name: 'Jun', val: stats.totalCA },
  ];

  const StatCard = ({ title, value, icon: Icon, color, trend, gradient }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="card glass-card"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem' }}>{title}</p>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>{value}</h2>
          {trend && (
            <span style={{ fontSize: '0.8rem', color: trend > 0 ? 'var(--success)' : 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.2rem', marginTop: '0.5rem', fontWeight: 600 }}>
              {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              {Math.abs(trend)}% ce mois
            </span>
          )}
        </div>
        <div style={{ 
          background: gradient || color, 
          color: 'white', 
          padding: '0.8rem', 
          borderRadius: '14px',
          display: 'flex',
          boxShadow: `0 4px 12px ${color}44`
        }}>
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="container animate-fade-in">
      <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.2rem' }}>Tableau de Bord</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Aperçu de la santé financière de votre entreprise.</p>
        </div>
        <div style={{ background: 'var(--surface)', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={16} color="var(--primary)" />
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</span>
        </div>
      </header>

      <div className="grid grid-4" style={{ marginBottom: '2.5rem' }}>
        <StatCard title="Total C.A (HT)" value={`${stats.totalCA.toLocaleString()} $`} icon={TrendingUp} color="#4f46e5" gradient="linear-gradient(135deg, #4f46e5, #818cf8)" trend={12} />
        <StatCard title="TVA Collectée" value={`${stats.totalVAT.toLocaleString()} $`} icon={Wallet} color="#10b981" gradient="linear-gradient(135deg, #10b981, #34d399)" trend={5} />
        <StatCard title="Factures Émises" value={stats.invoiceCount} icon={FileText} color="#f59e0b" gradient="linear-gradient(135deg, #f59e0b, #fbbf24)" trend={18} />
        <StatCard title="Clients Actifs" value={stats.clientCount} icon={Users} color="#ec4899" gradient="linear-gradient(135deg, #ec4899, #f472b6)" trend={2} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.6fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div className="card glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ margin: 0, fontWeight: 800 }}>Évolution Financière</h3>
            <select style={{ width: 'auto', padding: '0.4rem 1rem', fontSize: '0.8rem', background: 'var(--background)' }}>
              <option>6 derniers mois</option>
              <option>Cette année</option>
            </select>
          </div>
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.4} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 12, fontWeight: 500}} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 12, fontWeight: 500}} dx={-10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  itemStyle={{ fontWeight: 700, color: 'var(--primary)' }}
                />
                <Area type="monotone" dataKey="val" stroke="var(--primary)" fillOpacity={1} fill="url(#colorVal)" strokeWidth={4} animationDuration={1500} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card glass-card" style={{ padding: '1.5rem', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0, fontWeight: 800 }}>Dernières Transactions</h3>
            <Link 
              to="/invoices" 
              style={{ 
                fontSize: '0.8rem', 
                color: 'var(--primary)', 
                fontWeight: 700, 
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              Voir tout <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {stats.recentInvoices.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Aucune facture récente</div>
            ) : (
              stats.recentInvoices.map(inv => (
                <Link to="/invoices" key={inv._id} style={{ textDecoration: 'none' }}>
                  <motion.div 
                    whileHover={{ x: 5, backgroundColor: 'rgba(79, 70, 229, 0.05)' }}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', background: 'rgba(79, 70, 229, 0.02)', borderRadius: '12px', border: '1px solid transparent', textAlign: 'left', width: '100%', cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ background: 'white', padding: '0.5rem', borderRadius: '10px', color: 'var(--primary)', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}><FileText size={18} /></div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{inv.client?.name || 'Client Inconnu'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.invoiceNumber}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, color: 'var(--text)' }}>{inv.totalTTC.toLocaleString()} {inv.currency}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--success)', fontWeight: 700 }}>Payée</div>
                    </div>
                  </motion.div>
                </Link>
              ))
            )}
          </div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ marginTop: '2rem' }}
          >
            <Link to="/invoices" style={{ textDecoration: 'none' }}>
              <motion.button 
                whileHover={{ scale: 1.02, boxShadow: '0 10px 20px -5px rgba(79, 70, 229, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                className="btn btn-primary" 
                style={{ 
                  width: '100%', 
                  justifyContent: 'center', 
                  padding: '1rem',
                  background: 'linear-gradient(135deg, var(--primary), #818cf8)',
                  border: 'none',
                  fontSize: '0.9rem',
                  gap: '0.8rem',
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)'
                }}
              >
                <BarChart3 size={20} />
                <span>Consulter le rapport mensuel</span>
                <ChevronRight size={18} />
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


