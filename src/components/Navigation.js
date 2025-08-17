import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-lg relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Pavadinimas */}
          <div className="flex items-center">
            <span
              className="text-xl font-semibold text-gray-900 select-none cursor-pointer hover:text-green-700 transition-colors"
              onClick={() => navigate('/dashboard')}
            >
              Barino Lituano
            </span>
          </div>
          {/* Hamburger */}
          <div className="flex items-center">
            <button
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-white hover:bg-green-700 focus:outline-none focus:bg-green-700"
              aria-label="Open main menu"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
      {/* Išskleidžiamas meniu */}
      {menuOpen && (
        <div className="absolute right-4 top-16 w-48 bg-white rounded-md shadow-lg py-2 border z-30 animate-fade-in">
         <button
            className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-green-100"
            onClick={e => { e.stopPropagation(); setMenuOpen(false); navigate('/dashboard'); }}
          >
            Pagrindinis 
            </button>
          <button
            className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-green-100"
            onClick={e => { e.stopPropagation(); setMenuOpen(false); navigate('/profile'); }}
          >
            Profilis
          </button>
    
         
          {currentUser?.role === 'admin' && (
            <button
              className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-green-100"
              onClick={e => { e.stopPropagation(); setMenuOpen(false); navigate('/admin'); }}
            >
              Admin
            </button>
          )}
          <button
            className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-green-100"
            onClick={e => { e.stopPropagation(); setMenuOpen(false); handleLogout(); }}
          >
            Atsijungti
          </button>
        </div>
      )}
    </nav>
  );
} 