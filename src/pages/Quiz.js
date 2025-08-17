import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import Navigation from '../components/Navigation';

export default function Quiz() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  async function fetchQuiz() {
    try {
      const quizDoc = await getDoc(doc(db, 'quizzes', quizId));
      if (quizDoc.exists()) {
        setQuiz(quizDoc.data());
      } else {
        navigate('/quizzes');
      }
    } catch (error) {
      console.error('Error fetching quiz:', error);
      navigate('/quizzes');
    } finally {
      setLoading(false);
    }
  }

  function handleAnswerSelect(questionIndex, answerIndex) {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  }

  async function handleSubmit() {
    setSubmitting(true);
    
    try {
      const questions = quiz.questions;
      let correctAnswers = 0;
      let totalPoints = 0;

      // Calculate results
      questions.forEach((question, index) => {
        if (selectedAnswers[index] === question.correctAnswer) {
          correctAnswers++;
          totalPoints += quiz.pointsPerQuestion;
        }
      });

      const score = Math.round((correctAnswers / questions.length) * 100);
      
      // Save quiz results
      const userQuizId = `${currentUser.uid}_${quizId}`;
      await setDoc(doc(db, 'userQuizzes', userQuizId), {
        userId: currentUser.uid,
        quizId: quizId,
        answers: selectedAnswers,
        correctAnswers: correctAnswers,
        totalQuestions: questions.length,
        score: score,
        pointsEarned: totalPoints,
        completedAt: new Date()
      });

      // Update user points
      await updateDoc(doc(db, 'users', currentUser.uid), {
        points: increment(totalPoints),
        totalQuizzesTaken: increment(1)
      });

      setResults({
        correctAnswers,
        totalQuestions: questions.length,
        score,
        pointsEarned: totalPoints
      });
      setShowResults(true);
    } catch (error) {
      console.error('Error submitting quiz:', error);
    } finally {
      setSubmitting(false);
    }
  }

  function handleNextQuestion() {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  }

  function handlePreviousQuestion() {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 to-green-600">
        <div className="text-white text-xl">Kraunama...</div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 to-green-600">
        <div className="text-white text-xl">Klausimynas nerastas</div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navigation />
        <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="bg-white shadow rounded-lg p-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                {quiz.title}
              </h2>
              
              <div className="mb-8">
                <div className="text-6xl font-bold text-green-600 mb-2">
                  {results.score}%
                </div>
                <p className="text-gray-600">
                  Teisingų atsakymų: {results.correctAnswers} iš {results.totalQuestions}
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
                <h3 className="text-lg font-medium text-green-800 mb-2">
                  🎉 Sveikiname!
                </h3>
                <p className="text-green-700">
                  Jūs gavote <span className="font-bold">{results.pointsEarned} taškų</span> už šį klausimyną!
                </p>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-md"
                >
                  Grįžti į pagrindinį puslapį
                </button>
                <button
                  onClick={() => navigate('/quizzes')}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-3 px-4 rounded-md"
                >
                  Peržiūrėti kitus klausimynus
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation />
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progresas</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {currentQuestion.question}
            </h2>
            
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswers[currentQuestionIndex] === index;
                return (
                  <label
                    key={index}
                    className={`flex items-center p-4 rounded-xl cursor-pointer transition-all border-2 text-base font-medium select-none 
                      ${isSelected ? 'border-green-500 bg-green-50 shadow-md' : 'border-gray-200 bg-gray-50 hover:border-green-300'}
                    `}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestionIndex}`}
                      value={index}
                      checked={isSelected}
                      onChange={() => handleAnswerSelect(currentQuestionIndex, index)}
                      className="form-radio h-5 w-5 text-green-600 focus:ring-green-500 mr-4"
                    />
                    <span className="text-gray-900">{option}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className={`px-6 py-2 rounded-md font-medium ${
                currentQuestionIndex === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-600 hover:bg-gray-700 text-white'
              }`}
            >
              Ankstesnis
            </button>

            {currentQuestionIndex === quiz.questions.length - 1 ? (
              <button
                onClick={handleSubmit}
                disabled={submitting || Object.keys(selectedAnswers).length < quiz.questions.length}
                className={`px-6 py-2 rounded-md font-medium ${
                  submitting || Object.keys(selectedAnswers).length < quiz.questions.length
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {submitting ? 'Siunčiama...' : 'Baigti klausimyną'}
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                disabled={selectedAnswers[currentQuestionIndex] === undefined}
                className={`px-6 py-2 rounded-md font-medium ${
                  selectedAnswers[currentQuestionIndex] === undefined
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                Kitas
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 