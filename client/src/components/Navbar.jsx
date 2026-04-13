import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Receipt, Users, Package, LogOut, Sun, Moon, Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar = ({ user, logout, theme, toggleTheme }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="navbar glass">
      <div className="nav-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
        <motion.div 
          whileHover={{ rotate: 15 }}
          style={{ background: 'var(--primary)', color: 'white', padding: '0.5rem', borderRadius: '10px', display: 'flex' }}
        >
          <Receipt size={24} />
        </motion.div>
        <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)', letterSpacing: '-0.5px' }}>
          PROJET FART <span style={{ color: 'var(--text-muted)', fontWeight: 300, fontSize: '0.8rem' }}>DGI</span>
        </span>
      </div>

      <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <div className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
        <NavLink to="/" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} /> <span>Dashboard</span>
        </NavLink>
        <NavLink to="/invoices" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Receipt size={18} /> <span>Factures</span>
        </NavLink>
        <NavLink to="/clients" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Users size={18} /> <span>Clients</span>
        </NavLink>
        <NavLink to="/products" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Package size={18} /> <span>Produits</span>
        </NavLink>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <motion.button 
          whileTap={{ scale: 0.8, rotate: 180 }}
          onClick={toggleTheme} 
          className="btn" 
          style={{ padding: '0.6rem', borderRadius: '50%', background: 'rgba(0,0,0,0.05)', color: 'var(--text)' }}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </motion.button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '0.5rem' }}>
          <div className="user-profile" style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.name}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>{user.role === 'admin' ? 'ADMINISTRATEUR' : 'VENDEUR'}</div>
          </div>
          <motion.button 
            whileHover={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
            onClick={logout} 
            className="btn" 
            style={{ color: 'var(--error)', background: 'transparent', padding: '0.5rem' }}
          >
            <LogOut size={20} />
          </motion.button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
