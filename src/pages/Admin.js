import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import Navigation from '../components/Navigation';

export default function Admin() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quiz form state
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDescription, setQuizDescription] = useState('');
  const [quizPoints, setQuizPoints] = useState(1);
  const [questions, setQuestions] = useState([{ question: '', options: ['', ''], correctAnswer: 0 }]);
  
  // Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskCategory, setTaskCategory] = useState('photo');
  const [taskTimeLimit, setTaskTimeLimit] = useState(60); // minutes
  const [taskVotingTime, setTaskVotingTime] = useState(20); // minutes
  const [taskPoints, setTaskPoints] = useState(10);
  
  // Edit mode state
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isTaskEditMode, setIsTaskEditMode] = useState(false);

  useEffect(() => {
    if (currentUser?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchData();
  }, [currentUser, navigate]);

  async function fetchData() {
    try {
      // Fetch quizzes
      const quizzesQuery = await getDocs(collection(db, 'quizzes'));
      const quizzesData = quizzesQuery.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setQuizzes(quizzesData);

      // Fetch tasks
      const tasksQuery = await getDocs(collection(db, 'tasks'));
      const tasksData = tasksQuery.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTasks(tasksData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateQuiz(e) {
    e.preventDefault();
    
    // Validate that each question has at least 2 options
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      const validOptions = question.options.filter(option => option.trim() !== '');
      
      if (validOptions.length < 2) {
        alert(`Klausimas ${i + 1} turi turėti bent 2 atsakymo variantus.`);
        return;
      }
      
      if (question.question.trim() === '') {
        alert(`Klausimas ${i + 1} negali būti tuščias.`);
        return;
      }
    }
    
    try {
      const quizData = {
        title: quizTitle,
        description: quizDescription,
        pointsPerQuestion: parseInt(quizPoints),
        questions: questions,
        isHidden: false,
        createdAt: new Date(),
        createdBy: currentUser.uid
      };

      await addDoc(collection(db, 'quizzes'), quizData);
      
      // Reset form
      setQuizTitle('');
      setQuizDescription('');
      setQuizPoints(1);
      setQuestions([{ question: '', options: ['', ''], correctAnswer: 0 }]);
      
      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error creating quiz:', error);
    }
  }

  async function handleToggleQuizVisibility(quizId, currentHidden) {
    try {
      await updateDoc(doc(db, 'quizzes', quizId), {
        isHidden: !currentHidden
      });
      fetchData();
    } catch (error) {
      console.error('Error toggling quiz visibility:', error);
    }
  }

  async function handleDeleteQuiz(quizId) {
    if (window.confirm('Ar tikrai norite ištrinti šį klausimyną?')) {
      try {
        await deleteDoc(doc(db, 'quizzes', quizId));
        fetchData();
      } catch (error) {
        console.error('Error deleting quiz:', error);
      }
    }
  }

  function addQuestion() {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correctAnswer: 0 }]);
  }

  function removeQuestion(index) {
    setQuestions(questions.filter((_, i) => i !== index));
  }

  function updateQuestion(index, field, value) {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    setQuestions(newQuestions);
  }

  function updateOption(questionIndex, optionIndex, value) {
    const newQuestions = [...questions];
    newQuestions[questionIndex].options[optionIndex] = value;
    setQuestions(newQuestions);
  }

  function addOption(questionIndex) {
    const newQuestions = [...questions];
    newQuestions[questionIndex].options.push('');
    setQuestions(newQuestions);
  }

  function removeOption(questionIndex, optionIndex) {
    const newQuestions = [...questions];
    const question = newQuestions[questionIndex];
    
    // Remove the option
    question.options.splice(optionIndex, 1);
    
    // Adjust correct answer if needed
    if (question.correctAnswer >= optionIndex) {
      if (question.correctAnswer === optionIndex) {
        // If we removed the correct answer, set it to the first option
        question.correctAnswer = 0;
      } else {
        // If we removed an option before the correct answer, adjust the index
        question.correctAnswer = Math.max(0, question.correctAnswer - 1);
      }
    }
    
    setQuestions(newQuestions);
  }

  function startEditQuiz(quiz) {
    setEditingQuiz(quiz);
    setQuizTitle(quiz.title);
    setQuizDescription(quiz.description);
    setQuizPoints(quiz.pointsPerQuestion || 1);
    setQuestions(quiz.questions || [{ question: '', options: ['', ''], correctAnswer: 0 }]);
    setIsEditMode(true);
  }

  function cancelEdit() {
    setEditingQuiz(null);
    setIsEditMode(false);
    resetForm();
  }

  function resetForm() {
    setQuizTitle('');
    setQuizDescription('');
    setQuizPoints(1);
    setQuestions([{ question: '', options: ['', ''], correctAnswer: 0 }]);
  }

  async function handleUpdateQuiz(e) {
    e.preventDefault();
    
    // Validate that each question has at least 2 options
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      const validOptions = question.options.filter(option => option.trim() !== '');
      
      if (validOptions.length < 2) {
        alert(`Klausimas ${i + 1} turi turėti bent 2 atsakymo variantus.`);
        return;
      }
      
      if (question.question.trim() === '') {
        alert(`Klausimas ${i + 1} negali būti tuščias.`);
        return;
      }
    }
    
    try {
      const quizData = {
        title: quizTitle,
        description: quizDescription,
        pointsPerQuestion: parseInt(quizPoints),
        questions: questions,
        updatedAt: new Date(),
        updatedBy: currentUser.uid
      };

      await updateDoc(doc(db, 'quizzes', editingQuiz.id), quizData);
      
      // Reset form and exit edit mode
      setEditingQuiz(null);
      setIsEditMode(false);
      resetForm();
      
      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error updating quiz:', error);
    }
  }

  // Task functions
  async function handleCreateTask(e) {
    e.preventDefault();
    
    try {
      const taskData = {
        title: taskTitle,
        description: taskDescription,
        category: taskCategory,
        timeLimit: parseInt(taskTimeLimit),
        votingTime: parseInt(taskVotingTime),
        points: parseInt(taskPoints),
        isActive: false,
        isHidden: true,
        createdAt: new Date(),
        createdBy: currentUser.uid,
        submissions: [],
        likes: []
      };

      await addDoc(collection(db, 'tasks'), taskData);
      
      // Reset form
      setTaskTitle('');
      setTaskDescription('');
      setTaskCategory('photo');
      setTaskTimeLimit(60);
      setTaskVotingTime(20);
      setTaskPoints(10);
      
      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  }

  async function handleStartTask(taskId) {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        isActive: true,
        isHidden: false,
        startedAt: new Date(),
        startedBy: currentUser.uid
      });
      fetchData();
    } catch (error) {
      console.error('Error starting task:', error);
    }
  }

  async function handleStopTask(taskId) {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        isActive: false,
        isHidden: true,
        stoppedAt: new Date(),
        stoppedBy: currentUser.uid
      });
      fetchData();
    } catch (error) {
      console.error('Error stopping task:', error);
    }
  }

  async function handleToggleTaskVisibility(taskId, currentHidden) {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        isHidden: !currentHidden
      });
      fetchData();
    } catch (error) {
      console.error('Error toggling task visibility:', error);
    }
  }

  async function handleDeleteTask(taskId) {
    if (window.confirm('Ar tikrai norite ištrinti šią užduotį?')) {
      try {
        await deleteDoc(doc(db, 'tasks', taskId));
        fetchData();
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  }

  function startEditTask(task) {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDescription(task.description);
    setTaskCategory(task.category);
    setTaskTimeLimit(task.timeLimit);
    setTaskVotingTime(task.votingTime || 20);
    setTaskPoints(task.points);
    setIsTaskEditMode(true);
  }

  function cancelTaskEdit() {
    setEditingTask(null);
    setIsTaskEditMode(false);
    resetTaskForm();
  }

  function resetTaskForm() {
    setTaskTitle('');
    setTaskDescription('');
    setTaskCategory('photo');
    setTaskTimeLimit(60);
    setTaskVotingTime(20);
    setTaskPoints(10);
  }

  async function handleUpdateTask(e) {
    e.preventDefault();
    
    try {
      const taskData = {
        title: taskTitle,
        description: taskDescription,
        category: taskCategory,
        timeLimit: parseInt(taskTimeLimit),
        votingTime: parseInt(taskVotingTime),
        points: parseInt(taskPoints),
        updatedAt: new Date(),
        updatedBy: currentUser.uid
      };

      await updateDoc(doc(db, 'tasks', editingTask.id), taskData);
      
      // Reset form and exit edit mode
      setEditingTask(null);
      setIsTaskEditMode(false);
      resetTaskForm();
      
      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error updating task:', error);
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
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Administratoriaus valdymas</h1>
            {isEditMode && (
              <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-2 rounded-md">
                Redaguojate klausimyną: <strong>{editingQuiz?.title}</strong>
              </div>
            )}
          </div>

          {/* Quiz Management */}
          <div className="space-y-6">
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {isEditMode ? 'Redaguoti klausimyną' : 'Sukurti naują klausimyną'}
              </h3>
              <form onSubmit={isEditMode ? handleUpdateQuiz : handleCreateQuiz} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pavadinimas</label>
                  <input
                    type="text"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Aprašymas</label>
                  <textarea
                    value={quizDescription}
                    onChange={(e) => setQuizDescription(e.target.value)}
                    rows={3}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Taškų už klausimą</label>
                  <input
                    type="number"
                    min="1"
                    value={quizPoints}
                    onChange={(e) => setQuizPoints(e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Klausimai</label>
                  {questions.map((question, index) => (
                    <div key={index} className="border rounded-lg p-4 mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Klausimas {index + 1}</span>
                        {questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeQuestion(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Ištrinti
                          </button>
                        )}
                      </div>
                      
                      <input
                        type="text"
                        placeholder="Klausimas"
                        value={question.question}
                        onChange={(e) => updateQuestion(index, 'question', e.target.value)}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 mb-2"
                        required
                      />
                      
                                              <div className="space-y-2">
                          {question.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex items-center space-x-2">
                              <input
                                type="radio"
                                name={`correct-${index}`}
                                checked={question.correctAnswer === optionIndex}
                                onChange={() => updateQuestion(index, 'correctAnswer', optionIndex)}
                                className="text-green-600 focus:ring-green-500"
                              />
                              <input
                                type="text"
                                placeholder={`Atsakymas ${optionIndex + 1}`}
                                value={option}
                                onChange={(e) => updateOption(index, optionIndex, e.target.value)}
                                className="flex-1 border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                                required
                              />
                              {question.options.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => removeOption(index, optionIndex)}
                                  className="text-red-600 hover:text-red-800 px-2 py-1"
                                  title="Pašalinti atsakymo variantą"
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addOption(index)}
                            className="text-green-600 hover:text-green-800 text-sm"
                          >
                            + Pridėti atsakymo variantą
                          </button>
                        </div>
                    </div>
                  ))}
                  
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="mt-2 text-green-600 hover:text-green-800"
                  >
                    + Pridėti klausimą
                  </button>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md"
                  >
                    {isEditMode ? 'Atnaujinti klausimyną' : 'Sukurti klausimyną'}
                  </button>
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-md"
                    >
                      Atšaukti
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Existing Quizzes */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Esami klausimynai</h3>
              <div className="space-y-4">
                {quizzes.map((quiz) => (
                  <div key={quiz.id} className={`border rounded-lg p-4 ${quiz.isHidden ? 'bg-gray-50' : ''}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-gray-900">{quiz.title}</h4>
                          {quiz.isHidden && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              Paslėptas
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{quiz.description}</p>
                        <p className="text-sm text-gray-500">
                          Klausimų: {quiz.questions?.length || 0} | 
                          Taškų už klausimą: {quiz.pointsPerQuestion || 1}
                        </p>
                        <p className="text-xs text-gray-400">
                          Sukurta: {quiz.createdAt?.toDate?.()?.toLocaleDateString('lt-LT') || 'Nenurodyta'}
                          {quiz.updatedAt && (
                            <span> | Atnaujinta: {quiz.updatedAt.toDate().toLocaleDateString('lt-LT')}</span>
                          )}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => startEditQuiz(quiz)}
                          className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                        >
                          Redaguoti
                        </button>
                        <button
                          onClick={() => handleToggleQuizVisibility(quiz.id, quiz.isHidden)}
                          className={`px-3 py-1 text-sm rounded-md ${
                            quiz.isHidden 
                              ? 'bg-green-600 hover:bg-green-700 text-white' 
                              : 'bg-gray-600 hover:bg-gray-700 text-white'
                          }`}
                        >
                          {quiz.isHidden ? 'Rodyti' : 'Slėpti'}
                        </button>
                        <button
                          onClick={() => handleDeleteQuiz(quiz.id)}
                          className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded-md"
                        >
                          Ištrinti
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Task Management */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {isTaskEditMode ? 'Redaguoti užduotį' : 'Sukurti naują užduotį'}
              </h3>
              <form onSubmit={isTaskEditMode ? handleUpdateTask : handleCreateTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pavadinimas</label>
                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Aprašymas</label>
                  <textarea
                    value={taskDescription}
                    onChange={(e) => setTaskDescription(e.target.value)}
                    rows={3}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Kategorija</label>
                  <select
                    value={taskCategory}
                    onChange={(e) => setTaskCategory(e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    required
                  >
                    <option value="photo">Įkelti nuotrauką</option>
                    <option value="rate-user">Įvertinti dalyvį</option>
                  </select>
                </div>
                {taskCategory === 'rate-user' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Vertinimo tema (pvz., 'Išrink stilingiausią')</label>
                    <input
                      type="text"
                      value={taskDescription}
                      onChange={(e) => setTaskDescription(e.target.value)}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                )}
                
                {taskCategory !== 'rate-user' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Nuotraukų įkėlimo laikas (minutės)</label>
                      <input
                        type="number"
                        min="1"
                        value={taskTimeLimit}
                        onChange={(e) => setTaskTimeLimit(e.target.value)}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Balsavimo laikas (minutės)</label>
                      <input
                        type="number"
                        min="1"
                        value={taskVotingTime}
                        onChange={(e) => setTaskVotingTime(e.target.value)}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Taškų už užduotį</label>
                      <input
                        type="number"
                        min="1"
                        value={taskPoints}
                        onChange={(e) => setTaskPoints(e.target.value)}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                  </>
                )}

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md"
                  >
                    {isTaskEditMode ? 'Atnaujinti užduotį' : 'Sukurti užduotį'}
                  </button>
                  {isTaskEditMode && (
                    <button
                      type="button"
                      onClick={cancelTaskEdit}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-md"
                    >
                      Atšaukti
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Existing Tasks */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Esamos užduotys</h3>
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div key={task.id} className={`border rounded-lg p-4 ${task.isHidden ? 'bg-gray-50' : ''} ${task.isActive ? 'border-green-500 bg-green-50' : ''}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-gray-900">{task.title}</h4>
                          {task.isHidden && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              Paslėpta
                            </span>
                          )}
                          {task.isActive && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Aktyvi
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{task.description}</p>
                        <p className="text-sm text-gray-500">
                          Kategorija: {task.category === 'photo' ? 'Įkelti nuotrauką' : task.category} | 
                          Įkėlimo laikas: {task.timeLimit} min | 
                          Balsavimo laikas: {task.votingTime || 20} min | 
                          Taškai: {task.points}
                        </p>
                        <p className="text-xs text-gray-400">
                          Sukurta: {task.createdAt?.toDate?.()?.toLocaleDateString('lt-LT') || 'Nenurodyta'}
                          {task.updatedAt && (
                            <span> | Atnaujinta: {task.updatedAt.toDate().toLocaleDateString('lt-LT')}</span>
                          )}
                          {task.startedAt && (
                            <span> | Pradėta: {task.startedAt.toDate().toLocaleDateString('lt-LT')}</span>
                          )}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-end ml-4 mt-2 sm:mt-0">
                        {!task.isActive && (
                          <button
                            onClick={() => handleStartTask(task.id)}
                            className="px-3 py-1 text-sm bg-green-600 hover:bg-green-700 text-white rounded-md"
                          >
                            Pradėti
                          </button>
                        )}
                        {task.isActive && (
                          <button
                            onClick={() => handleStopTask(task.id)}
                            className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded-md"
                          >
                            Sustabdyti
                          </button>
                        )}
                        <button
                          onClick={() => startEditTask(task)}
                          className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                        >
                          Redaguoti
                        </button>
                        <button
                          onClick={() => handleToggleTaskVisibility(task.id, task.isHidden)}
                          className={`px-3 py-1 text-sm rounded-md ${task.isHidden ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-600 hover:bg-gray-700 text-white'}`}
                        >
                          {task.isHidden ? 'Rodyti' : 'Slėpti'}
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded-md"
                        >
                          Ištrinti
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 