import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, orderBy, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import Navigation from '../components/Navigation';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quizLoading, setQuizLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(true);
  const [activeTaskSubmissions, setActiveTaskSubmissions] = useState([]);
  const [votingPhase, setVotingPhase] = useState(false);
  const [votingTimeLeft, setVotingTimeLeft] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [resultsPhase, setResultsPhase] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [sliderIndex, setSliderIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchActiveQuiz();
    fetchTasks();
  }, []);

  useEffect(() => {
    if (resultsPhase && activeTask && !activeTask.isCompleted) {
      awardPointsToUsers();
    }
  }, [resultsPhase, activeTask]);

  // Timeris balsavimo fazei
  useEffect(() => {
    if (!votingPhase || !activeTask) return;
    const startTime = activeTask.startedAt.toDate();
    const submissionEndTime = new Date(startTime.getTime() + activeTask.timeLimit * 60 * 1000);
    const votingMinutes = activeTask.votingTime || 20;
    const votingStartTime = submissionEndTime;
    const votingEndTime = new Date(votingStartTime.getTime() + votingMinutes * 60 * 1000);
    function updateTimer() {
      const now = new Date();
      const left = Math.max(0, votingEndTime - now);
      setVotingTimeLeft(left);
      if (left <= 0) {
        setVotingPhase(false);
        setResultsPhase(true);
      }
    }
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [votingPhase, activeTask]);

  function formatTimeMMSS(milliseconds) {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  async function fetchUsers() {
    try {
      const usersQuery = query(collection(db, 'users'), orderBy('points', 'desc'));
      const querySnapshot = await getDocs(usersQuery);
      const usersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchActiveQuiz() {
    setQuizLoading(true);
    try {
      const quizzesQuery = await getDocs(collection(db, 'quizzes'));
      let found = null;
      for (const quizDoc of quizzesQuery.docs) {
        const quizData = quizDoc.data();
        if (!quizData.isHidden) {
          found = { id: quizDoc.id, ...quizData };
          break;
        }
      }
      setActiveQuiz(found);
    } catch (error) {
      console.error('Error fetching quiz:', error);
    } finally {
      setQuizLoading(false);
    }
  }

  async function handleVote(submissionIndex) {
    try {
      const activeTask = tasks.find(task => task.isActive && task.submissions && task.submissions.length > 0);
      if (!activeTask) return;

      const like = {
        userId: currentUser.uid,
        userName: currentUser.displayName,
        submissionIndex: submissionIndex,
        votedAt: new Date()
      };

      await updateDoc(doc(db, 'tasks', activeTask.id), {
        likes: arrayUnion(like)
      });

      // Update submission likes count
      const updatedSubmissions = [...activeTask.submissions];
      updatedSubmissions[submissionIndex].likes = (updatedSubmissions[submissionIndex].likes || 0) + 1;
      
      await updateDoc(doc(db, 'tasks', activeTask.id), {
        submissions: updatedSubmissions
      });

      setHasVoted(true);
      alert('Ačiū už balsą!');
    } catch (error) {
      console.error('Error voting:', error);
      alert('Klaida balsuojant. Bandykite dar kartą.');
    }
  }

  async function awardPointsToUsers() {
    if (!activeTask || !resultsPhase) return;
    
    try {
      // Get all users to update their points
      const usersQuery = await getDocs(collection(db, 'users'));
      const usersData = usersQuery.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Calculate points for each submission
      const submissionsWithPoints = activeTask.submissions.map(submission => ({
        ...submission,
        pointsEarned: (submission.likes || 0) * activeTask.points
      }));

      // Update user points
      for (const submission of submissionsWithPoints) {
        const user = usersData.find(u => u.uid === submission.userId);
        if (user) {
          const currentPoints = user.points || 0;
          const newPoints = currentPoints + submission.pointsEarned;
          
          await updateDoc(doc(db, 'users', user.id), {
            points: newPoints
          });
        }
      }

      // Mark task as completed
      await updateDoc(doc(db, 'tasks', activeTask.id), {
        isCompleted: true,
        completedAt: new Date(),
        finalSubmissions: submissionsWithPoints
      });

      // Refresh data
      fetchUsers();
    } catch (error) {
      console.error('Error awarding points:', error);
    }
  }

  async function fetchTasks() {
    setTaskLoading(true);
    try {
      const tasksQuery = await getDocs(collection(db, 'tasks'));
      const tasksData = tasksQuery.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTasks(tasksData);
      
      // Check for active task with submissions for voting
      const activeTask = tasksData.find(task => task.isActive && task.submissions && task.submissions.length > 0);
      if (activeTask) {
        setActiveTask(activeTask);
        const now = new Date();
        const startTime = activeTask.startedAt.toDate();
        const submissionEndTime = new Date(startTime.getTime() + activeTask.timeLimit * 60 * 1000);
        const votingMinutes = activeTask.votingTime || 20;
        const votingStartTime = submissionEndTime;
        const votingEndTime = new Date(votingStartTime.getTime() + votingMinutes * 60 * 1000);
        
        if (now >= votingStartTime && now < votingEndTime) {
          // Voting phase
          setVotingPhase(true);
          setActiveTaskSubmissions(activeTask.submissions);
          // Calculate voting time left
          const votingRemaining = Math.max(0, votingEndTime - now);
          setVotingTimeLeft(votingRemaining);
          // Check if user has already voted
          if (activeTask.likes) {
            const userVote = activeTask.likes.find(like => like.userId === currentUser.uid);
            setHasVoted(!!userVote);
          }
        } else if (now >= votingEndTime) {
          // Results phase
          setResultsPhase(true);
          setActiveTaskSubmissions(activeTask.submissions);
        }
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setTaskLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out:', error);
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
      <div className="max-w-md mx-auto py-8 px-2 flex flex-col gap-8">
        {/* Nuotraukų slideris balsavimui */}
        {votingPhase && activeTaskSubmissions.length > 0 && (
          <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 flex flex-col items-center" style={{boxShadow:'0 6px 24px 0 rgba(0,0,0,0.10)'}}>
            <div className="flex justify-between items-center w-full mb-4">
              <h2 className="text-xl font-bold text-gray-900">Balsuokite už geriausią nuotrauką!</h2>
              {votingTimeLeft !== null && (
                <div className={`text-lg font-bold ${votingTimeLeft < 300000 ? 'text-red-600' : 'text-green-600'}`}> 
                  {formatTimeMMSS(votingTimeLeft)}
                </div>
              )}
            </div>
            <div className="relative w-full flex flex-col items-center">
              <button
                className="absolute left-0 top-1/2 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 rounded-full p-2 z-10"
                onClick={() => setSliderIndex((prev) => (prev === 0 ? activeTaskSubmissions.length - 1 : prev - 1))}
                aria-label="Ankstesnė nuotrauka"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <img
                src={activeTaskSubmissions[sliderIndex].imageUrl}
                alt={`Nuotrauka ${sliderIndex + 1}`}
                className="w-full max-w-md h-80 object-cover rounded-xl cursor-pointer border-4 border-[#0b3d2c]"
                onClick={() => setModalOpen(true)}
                style={{transition:'box-shadow 0.2s'}}
              />
              <button
                className="absolute right-0 top-1/2 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 rounded-full p-2 z-10"
                onClick={() => setSliderIndex((prev) => (prev === activeTaskSubmissions.length - 1 ? 0 : prev + 1))}
                aria-label="Kita nuotrauka"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
                         <div className="w-full flex justify-center mt-4">
               {activeTaskSubmissions[sliderIndex].userId === currentUser.uid ? (
                 <div className="bg-gray-100 text-gray-600 font-bold py-3 px-8 rounded-2xl text-lg">
                   Tai jūsų nuotrauka
                 </div>
               ) : (
                 <button
                   onClick={() => handleVote(sliderIndex)}
                   disabled={hasVoted || votingTimeLeft === 0}
                   className={`bg-[#0b3d2c] hover:bg-green-700 text-white font-bold py-3 px-8 rounded-2xl text-lg shadow-lg transition-all ${hasVoted || votingTimeLeft === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                 >
                   {hasVoted ? 'Jūs jau balsavote' : 'Balsuoti už šią nuotrauką'}
                 </button>
               )}
             </div>
            {/* Modalas */}
            {modalOpen && (
              <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" onClick={() => setModalOpen(false)}>
                <img
                  src={activeTaskSubmissions[sliderIndex].imageUrl}
                  alt={`Nuotrauka ${sliderIndex + 1}`}
                  className="max-w-3xl max-h-[90vh] rounded-2xl border-4 border-white shadow-2xl"
                  onClick={e => e.stopPropagation()}
                />
                <button
                  className="absolute top-8 right-8 text-white text-3xl font-bold bg-black bg-opacity-40 rounded-full px-4 py-2 hover:bg-opacity-70"
                  onClick={() => setModalOpen(false)}
                >×</button>
              </div>
            )}
            {hasVoted && (
              <div className="mt-4 text-center">
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-lg">
                  ✓ Jūs jau balsavote!
                </div>
              </div>
            )}
            {votingTimeLeft === 0 && (
              <div className="mt-4 text-center">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg">
                  Balsavimo laikas baigėsi!
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rezultatų rodymas */}
        {resultsPhase && activeTaskSubmissions.length > 0 && activeTask && !activeTask.isHidden && (
          <div className="bg-white rounded-3xl shadow-xl p-6 mb-6" style={{boxShadow:'0 6px 24px 0 rgba(0,0,0,0.10)'}}>
            <div className="text-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Užduoties rezultatai</h2>
              {activeTask && <p className="text-sm text-gray-600">{activeTask.title}</p>}
            </div>
            <div className="space-y-4">
              {activeTaskSubmissions
                .sort((a, b) => (b.likes || 0) - (a.likes || 0))
                .map((submission, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-[#0b3d2c] text-white rounded-full flex items-center justify-center font-bold text-lg">
                        {index + 1}
                      </div>
                    </div>
                    <img
                      src={submission.imageUrl}
                      alt={`Nuotrauka ${index + 1}`}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{submission.userName}</div>
                      <div className="text-sm text-gray-500">
                        {submission.likes || 0} like{(submission.likes || 0) !== 1 ? 's' : ''} • 
                        {submission.likes || 0} taškai
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                      </svg>
                      <span className="font-bold text-gray-900">{submission.likes || 0}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Sveikinimo blokas */}
        <div className="relative bg-white rounded-3xl shadow-xl px-8 py-7 flex items-center gap-5" style={{boxShadow:'0 6px 24px 0 rgba(0,0,0,0.10)'}}>
          {/* Vartotojo nuotrauka arba inicialas */}
          {currentUser?.photoURL ? (
            <img
              src={currentUser.photoURL}
              alt="Profilio nuotrauka"
              className="h-14 w-14 rounded-full object-cover border-2 border-[#0b3d2c]"
              onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
            />
          ) : null}
          <div className={`h-14 w-14 rounded-full bg-[#0b3d2c] flex items-center justify-center text-white text-2xl font-bold border-2 border-[#0b3d2c] ${currentUser?.photoURL ? 'hidden' : ''}`}>
            {currentUser?.displayName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-lg font-extrabold text-gray-900 truncate">Sveiki, {currentUser?.displayName || 'Vartotojau'}!</div>
            <div className="text-base text-gray-400 mt-1">Tavo šiandienos nuotykis</div>
            <div className="text-base text-gray-700 mt-1">Jūsų taškai: <span className="text-[#0b3d2c] font-bold">{currentUser?.points || 0}</span></div>
          </div>
        </div>

        {/* Kortelė su aktyviu quizu */}
        <div className="bg-white rounded-3xl shadow-xl px-6 py-5 flex items-center justify-between gap-4 mb-8" style={{boxShadow:'0 4px 16px 0 rgba(0,0,0,0.08)'}}>
          {quizLoading ? (
            <div className="text-gray-400">Kraunama...</div>
          ) : activeQuiz ? (
            <>
              <div>
                <div className="font-bold text-gray-900 text-base">{activeQuiz.title}</div>
                <div className="text-sm text-gray-400">{activeQuiz.description}</div>
              </div>
              <button
                className="bg-orange-400 hover:bg-orange-500 text-white font-extrabold py-3 px-7 rounded-2xl text-base shadow-lg"
                onClick={() => navigate(`/quiz/${activeQuiz.id}`)}
              >
                Pradėti
              </button>
            </>
          ) : (
            <div className="text-gray-400">Šiuo metu nėra aktyvių klausimynų.</div>
          )}
        </div>
        {/* Užduotys skiltis */}
        {tasks.filter(task => !task.isHidden).length > 0 && (
          <div className="rounded-t-3xl rounded-b-lg shadow-xl overflow-hidden" style={{boxShadow:'0 6px 24px 0 rgba(0,0,0,0.10)'}}>
            <div className="bg-[#0b3d2c] px-6 py-3">
              <h2 className="text-xl font-extrabold text-white tracking-widest">UŽDUOTYS</h2>
            </div>
            <div className="bg-white px-6 pb-3 pt-2">
              {taskLoading ? (
                <div className="text-gray-400 py-4">Kraunama...</div>
              ) : (
                <div className="space-y-3">
                  {tasks.filter(task => !task.isHidden).map((task) => {
                    // Patikrinti ar užduotis įvykdyta (pagal kategoriją)
                    let isCompleted = false;
                    if (task.category === 'photo') {
                      isCompleted = !!(task.submissions && task.submissions.find(sub => sub.userId === currentUser.uid));
                    } else if (task.category === 'rate-user') {
                      isCompleted = !!(task.votes && task.votes.find(vote => vote.voterId === currentUser.uid));
                    }
                    return (
                      <div key={task.id} className={`border rounded-lg p-4 hover:shadow-md transition-shadow mb-4 ${isCompleted ? 'bg-green-50 border-green-300' : ''}`}>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h4 className="font-bold text-gray-900 text-base">{task.title}</h4>
                              {task.isActive && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Aktyvi
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500">{task.description}</p>
                          </div>
                          {/* Mygtukas arba žyma */}
                          <div className="ml-4 flex-shrink-0">
                            {isCompleted ? (
                              <span className="inline-block bg-green-200 text-green-900 font-bold px-4 py-2 rounded-xl">Įvykdyta</span>
                            ) : (
                              <button
                                className="bg-[#0b3d2c] hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg text-sm"
                                onClick={() => navigate(`/task/${task.id}`)}
                              >
                                Rinktis
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
        {/* Lyderių lentelė perkelta po užduočių */}
        <div className="rounded-t-3xl rounded-b-lg shadow-xl overflow-hidden mt-8" style={{boxShadow:'0 6px 24px 0 rgba(0,0,0,0.10)'}}>
          <div className="bg-[#0b3d2c] px-6 py-3">
            <h2 className="text-xl font-extrabold text-white tracking-widest">LYDERIŲ LENTELĖ</h2>
          </div>
          <div className="bg-white px-6 pb-3 pt-2">
            <table className="w-full text-xs sm:text-sm md:text-base border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="py-2 px-1 sm:px-4 text-left font-semibold text-gray-500 uppercase tracking-wider border-b">Vartotojas</th>
                  <th className="py-2 px-1 sm:px-4 text-left font-semibold text-gray-500 uppercase tracking-wider border-b">Taškai</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className={user.id === currentUser?.uid ? 'bg-green-50' : ''}>
                    <td className="py-2 px-1 sm:px-4 align-middle border-b">
                      <div className="flex items-center gap-2 sm:gap-4">
                        <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10">
                          <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-green-600 flex items-center justify-center">
                            <span className="text-white font-medium text-base sm:text-lg">
                              {user.displayName?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                            {user.displayName}
                            {user.id === currentUser?.uid && (
                              <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full align-middle">Jūs</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-1 sm:px-4 text-center align-middle font-medium text-gray-900 border-b">{user.points || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
} 