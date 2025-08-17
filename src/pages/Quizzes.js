import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import Navigation from '../components/Navigation';

export default function Quizzes() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  async function fetchQuizzes() {
    try {
      const quizzesQuery = await getDocs(collection(db, 'quizzes'));
      const quizzesData = [];
      
      for (const quizDoc of quizzesQuery.docs) {
        const quizData = quizDoc.data();
        
        // Skip hidden quizzes
        if (quizData.isHidden) {
          continue;
        }
        
        // Check if user has already taken this quiz
        const userQuizDoc = await getDoc(doc(db, 'userQuizzes', `${currentUser.uid}_${quizDoc.id}`));
        const hasTaken = userQuizDoc.exists();
        
        quizzesData.push({
          id: quizDoc.id,
          ...quizData,
          hasTaken
        });
      }
      
      setQuizzes(quizzesData);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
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
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {quizzes.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nėra prieinamų klausimynų
              </h3>
              <p className="text-gray-500">
                Administratorius dar nesukūrė klausimynų. Patikrinkite vėliau.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {quizzes.map((quiz) => (
                <div key={quiz.id} className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        {quiz.title}
                      </h3>
                      {quiz.hasTaken && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Atlikta
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-500 mb-4">
                      {quiz.description}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <span>Klausimų: {quiz.questions?.length || 0}</span>
                      <span>Taškų už klausimą: {quiz.pointsPerQuestion || 1}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        Sukurta: {quiz.createdAt?.toDate?.()?.toLocaleDateString('lt-LT') || 'Nenurodyta'}
                      </div>
                      <button
                        onClick={() => navigate(`/quiz/${quiz.id}`)}
                        disabled={quiz.hasTaken}
                        className={`px-4 py-2 rounded-md text-sm font-medium ${
                          quiz.hasTaken
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-700 text-white'
                        }`}
                      >
                        {quiz.hasTaken ? 'Atlikta' : 'Pradėti'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 