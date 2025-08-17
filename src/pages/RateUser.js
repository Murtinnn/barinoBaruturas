import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc, getDocs, addDoc, collection, query, where, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import Navigation from '../components/Navigation';

export default function RateUser() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { userId } = useParams();
  const [userToRate, setUserToRate] = useState(null);
  const [criteria, setCriteria] = useState([]);
  const [ratings, setRatings] = useState({});
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasRated, setHasRated] = useState(false);

  useEffect(() => {
    fetchData();
  }, [userId]);

  async function fetchData() {
    try {
      // Fetch user to rate
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        setUserToRate(userDoc.data());
      } else {
        navigate('/dashboard');
        return;
      }

      // Fetch rating criteria
      const criteriaQuery = await getDocs(collection(db, 'ratingCriteria'));
      const criteriaData = criteriaQuery.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCriteria(criteriaData);

      // Check if user has already rated this user
      const ratingQuery = query(
        collection(db, 'userRatings'),
        where('raterId', '==', currentUser.uid),
        where('ratedUserId', '==', userId)
      );
      const ratingDocs = await getDocs(ratingQuery);
      if (!ratingDocs.empty) {
        setHasRated(true);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleRatingChange(criteriaId, rating) {
    setRatings(prev => ({
      ...prev,
      [criteriaId]: rating
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Validate that all criteria have ratings
      const missingCriteria = criteria.filter(c => !ratings[c.id]);
      if (missingCriteria.length > 0) {
        alert('Prašome įvertinti visus kriterijus');
        setSubmitting(false);
        return;
      }

      // Calculate average rating
      const totalRating = Object.values(ratings).reduce((sum, rating) => sum + rating, 0);
      const averageRating = totalRating / criteria.length;

      // Save rating
      await addDoc(collection(db, 'userRatings'), {
        raterId: currentUser.uid,
        ratedUserId: userId,
        ratings: ratings,
        averageRating: averageRating,
        comment: comment,
        createdAt: new Date()
      });

      // Update user's average rating
      const userRatingsQuery = query(
        collection(db, 'userRatings'),
        where('ratedUserId', '==', userId)
      );
      const userRatingsDocs = await getDocs(userRatingsQuery);
      
      const allRatings = userRatingsDocs.docs.map(doc => doc.data().averageRating);
      const newAverageRating = allRatings.reduce((sum, rating) => sum + rating, 0) / allRatings.length;

      await updateDoc(doc(db, 'users', userId), {
        averageRating: newAverageRating,
        totalRatingsReceived: allRatings.length
      });

      setHasRated(true);
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Įvyko klaida vertinant vartotoją');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 to-green-600">
        <div className="text-white text-xl">Kraunama...</div>
      </div>
    );
  }

  if (!userToRate) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 to-green-600">
        <div className="text-white text-xl">Vartotojas nerastas</div>
      </div>
    );
  }

  if (hasRated) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navigation />
        <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="bg-white shadow rounded-lg p-8 text-center">
            <div className="text-green-600 text-6xl mb-4">✓</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Ačiū už vertinimą!
            </h2>
            <p className="text-gray-600 mb-8">
              Jūs jau įvertinote vartotoją <strong>{userToRate.displayName}</strong>.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-md"
            >
              Grįžti į pagrindinį puslapį
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation />
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-8">
          {/* User Info */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl font-bold">
                {userToRate.displayName?.charAt(0).toUpperCase()}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {userToRate.displayName}
            </h2>
            <p className="text-gray-600">{userToRate.email}</p>
            <div className="mt-4 flex justify-center space-x-4 text-sm text-gray-500">
              <span>{userToRate.points || 0} taškų</span>
              <span>•</span>
              <span>{userToRate.totalQuizzesTaken || 0} klausimynai</span>
              <span>•</span>
              <span>{userToRate.averageRating ? userToRate.averageRating.toFixed(1) : '0.0'} ★</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Rating Criteria */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Vertinimo kriterijai
              </h3>
              <div className="space-y-4">
                {criteria.map((criterion) => (
                  <div key={criterion.id} className="border rounded-lg p-4">
                    <div className="mb-3">
                      <h4 className="font-medium text-gray-900">{criterion.name}</h4>
                      <p className="text-sm text-gray-500">{criterion.description}</p>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-600">1</span>
                      <div className="flex-1 flex space-x-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            type="button"
                            onClick={() => handleRatingChange(criterion.id, rating)}
                            className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors ${
                              ratings[criterion.id] === rating
                                ? 'border-green-500 bg-green-500 text-white'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            {rating}
                          </button>
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">5</span>
                    </div>
                    
                    {ratings[criterion.id] && (
                      <div className="mt-2 text-sm text-gray-600">
                        Pasirinkta: {ratings[criterion.id]} {ratings[criterion.id] === 1 ? 'žvaigždutė' : 'žvaigždutės'}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                Komentaras (neprivaloma)
              </label>
              <textarea
                id="comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                placeholder="Parašykite savo nuomonę apie šį vartotoją..."
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                submitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500'
              }`}
            >
              {submitting ? 'Siunčiama...' : 'Pateikti vertinimą'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
} 