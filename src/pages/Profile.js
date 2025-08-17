import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile, getAuth } from 'firebase/auth';
import { db } from '../firebase';
import Navigation from '../components/Navigation';

export default function Profile() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [useExternalURL, setUseExternalURL] = useState(false);
  const [externalURL, setExternalURL] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setPhotoURL(currentUser.photoURL || '');
    }
  }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Get the actual Firebase Auth user object
      const auth = getAuth();
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('Vartotojas neprisijungęs');
      }

      // Determine which photo URL to use
      const finalPhotoURL = useExternalURL ? externalURL : photoURL;

      // Update Firebase Auth profile
      await updateProfile(user, {
        displayName: displayName,
        photoURL: finalPhotoURL
      });

      // Update Firestore document
      await updateDoc(doc(db, 'users', currentUser.uid), {
        displayName: displayName,
        photoURL: finalPhotoURL,
        updatedAt: new Date()
      });

      setMessage('Profilis sėkmingai atnaujintas!');
      setMessageType('success');
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Klaida atnaujinant profilį: ' + error.message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 20MB)
      if (file.size > 20 * 1024 * 1024) {
        setMessage('Nuotrauka per didelė. Maksimalus dydis: 20MB');
        setMessageType('error');
        return;
      }
      // Check file type
      if (!file.type.startsWith('image/')) {
        setMessage('Pasirinkite paveikslėlio failą');
        setMessageType('error');
        return;
      }
      setMessage('Nuotrauka keliama...');
      setMessageType('');
      try {
        const formData = new FormData();
        formData.append('photo', file);
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });
        let data = null;
        try {
          data = await res.json();
        } catch (err) {
          data = { error: 'Nežinoma serverio klaida' };
        }
        if (!res.ok || !data.url) {
          setMessage('Klaida keliant nuotrauką: ' + (data.error || res.statusText));
          setMessageType('error');
          return;
        }
        setPhotoURL(data.url);
        setMessage('Nuotrauka sėkmingai įkelta!');
        setMessageType('success');
        setTimeout(() => { setMessage(''); setMessageType(''); }, 3000);
      } catch (err) {
        setMessage('Klaida keliant nuotrauką: ' + err.message);
        setMessageType('error');
      }
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 to-green-600">
        <div className="text-white text-xl">Kraunama...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation />
      {/* Main Content */}
      <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Profilio nustatymai</h2>
              
              {message && (
                <div className={`mb-4 p-4 rounded-md ${
                  messageType === 'success' 
                    ? 'bg-green-50 text-green-800 border border-green-200' 
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Profile Picture */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profilinė nuotrauka
                  </label>
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      {(photoURL || (useExternalURL && externalURL)) ? (
                        <img
                          className="h-20 w-20 rounded-full object-cover border-2 border-gray-300"
                          src={useExternalURL ? externalURL : photoURL}
                          alt="Profile"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div className={`h-20 w-20 rounded-full bg-green-600 flex items-center justify-center border-2 border-gray-300 ${(photoURL || (useExternalURL && externalURL)) ? 'hidden' : ''}`}>
                        <span className="text-white text-xl font-medium">
                          {displayName?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="space-y-3">
                        {/* File Upload Option */}
                        <div>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              checked={!useExternalURL}
                              onChange={() => setUseExternalURL(false)}
                              className="mr-2"
                            />
                            <span className="text-sm font-medium">Įkelti nuotrauką</span>
                          </label>
                          {!useExternalURL && (
                            <div className="mt-2">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                              />
                              <p className="mt-1 text-sm text-gray-500">
                                Galite įkelti JPG, PNG arba GIF failą (maks. 20MB). Nuotrauka bus automatiškai suspausta.
                              </p>
                            </div>
                          )}
                        </div>

                        {/* External URL Option */}
                        <div>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              checked={useExternalURL}
                              onChange={() => setUseExternalURL(true)}
                              className="mr-2"
                            />
                            <span className="text-sm font-medium">Naudoti išorinį URL</span>
                          </label>
                          {useExternalURL && (
                            <div className="mt-2">
                              <input
                                type="url"
                                value={externalURL}
                                onChange={(e) => setExternalURL(e.target.value)}
                                placeholder="https://example.com/image.jpg"
                                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                              />
                              <p className="mt-1 text-sm text-gray-500">
                                Įveskite nuotraukos URL adresą (pvz., iš Google Drive, Imgur, ar kito tinklapio)
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Display Name */}
                <div>
                  <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-2">
                    Vardas
                  </label>
                  <input
                    type="text"
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="Įveskite savo vardą"
                    required
                  />
                </div>

                {/* Email (read-only) */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    El. paštas
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={currentUser.email}
                    disabled
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    El. pašto adreso keisti negalima
                  </p>
                </div>

                {/* Current Stats */}
                <div className="bg-gray-50 p-4 rounded-md">
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Jūsų statistika</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Taškai</p>
                      <p className="text-xl font-semibold text-green-600">{currentUser.points || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Klausimynai</p>
                      <p className="text-xl font-semibold text-blue-600">{currentUser.totalQuizzesTaken || 0}</p>
                    </div>
                    <div>
                     
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Registracijos data</p>
                      <p className="text-sm font-medium text-gray-900">
                        {currentUser.createdAt ? new Date(currentUser.createdAt.toDate()).toLocaleDateString('lt-LT') : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Atšaukti
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Išsaugoma...' : 'Išsaugoti pakeitimus'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 