import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc, updateDoc, arrayUnion, collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import Navigation from '../components/Navigation';

export default function Task() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { taskId } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedUser, setVotedUser] = useState(null);

  useEffect(() => {
    fetchTask();
    if (task && task.category === 'rate-user') {
      fetchUsers();
      checkIfVoted();
    }
  }, [taskId, task?.category]);

  useEffect(() => {
    if (task && task.isActive && task.startedAt) {
      const timer = setInterval(() => {
        const now = new Date();
        const startTime = task.startedAt.toDate();
        const endTime = new Date(startTime.getTime() + task.timeLimit * 60 * 1000);
        const remaining = Math.max(0, endTime - now);
        
        if (remaining <= 0) {
          setTimeLeft(0);
          clearInterval(timer);
        } else {
          setTimeLeft(remaining);
        }
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [task]);

  async function fetchTask() {
    try {
      const taskDoc = await getDoc(doc(db, 'tasks', taskId));
      if (taskDoc.exists()) {
        const taskData = taskDoc.data();
        setTask({ id: taskDoc.id, ...taskData });
        
        // Check if user has already submitted
        if (taskData.submissions) {
          const userSubmission = taskData.submissions.find(sub => sub.userId === currentUser.uid);
          setHasSubmitted(!!userSubmission);
        }
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching task:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }

  async function fetchUsers() {
    const usersQuery = await getDocs(collection(db, 'users'));
    const usersData = usersQuery.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setUsers(usersData.filter(u => u.uid !== currentUser.uid));
  }

  async function checkIfVoted() {
    if (!task || !task.votes) return;
    const vote = task.votes?.find(v => v.voterId === currentUser.uid);
    if (vote) {
      setHasVoted(true);
      setVotedUser(users.find(u => u.uid === vote.votedUserId));
    }
  }

  async function handleVote() {
    if (!selectedUserId) return;
    const votedUserObj = users.find(u => u.uid === selectedUserId);
    await updateDoc(doc(db, 'tasks', taskId), {
      votes: arrayUnion({ voterId: currentUser.uid, votedUserId: selectedUserId })
    });
    // Pridėti taškus pasirinktam vartotojui
    const userDocRef = doc(db, 'users', selectedUserId);
    await updateDoc(userDocRef, {
      points: (votedUserObj.points || 0) + (task.points || 1)
    });
    setHasVoted(true);
    setVotedUser(votedUserObj);
  }

  function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type.startsWith('image/')) {
      // iOS HEIC/HEIF failų tikrinimas
      if (file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
        alert('HEIC/HEIF formatas nepalaikomas. Prašome pasirinkti JPG arba PNG nuotrauką.');
        return;
      }
      setSelectedFile(file);
    } else {
      alert('Prašome pasirinkti nuotraukos failą (JPG, PNG).');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedFile) {
      alert('Prašome pasirinkti nuotrauką.');
      return;
    }
    setUploading(true);
    try {
      console.log('Bandome siųsti failą:', selectedFile);
      // Upload image to server
      const formData = new FormData();
      formData.append('photo', selectedFile);
      const response = await fetch('https://barino.baruturas.lt/api/upload', {
        method: 'POST',
        body: formData
      });
      console.log('Serverio atsakymas:', response);
      let result = null;
      if (!response.ok) {
        try {
          result = await response.json();
        } catch (err) {
          result = { error: 'Nežinoma serverio klaida' };
        }
        alert('Klaida įkeliant nuotrauką: ' + (result.error || response.statusText));
        setUploading(false);
        return;
      }
      result = await response.json();
      console.log('Gautas URL:', result.url);
      if (!result.url) {
        alert('Serveris negrąžino nuotraukos adreso.');
        setUploading(false);
        return;
      }
      // Add submission to task
      const submission = {
        userId: currentUser.uid,
        userName: currentUser.displayName,
        imageUrl: result.url,
        submittedAt: new Date(),
        likes: 0
      };
      await updateDoc(doc(db, 'tasks', taskId), {
        submissions: arrayUnion(submission)
      });
      setHasSubmitted(true);
      alert('Nuotrauka sėkmingai įkelta!');
    } catch (error) {
      alert('Klaida įkeliant nuotrauką: ' + (error.message || error));
      console.error('Pilna klaida:', error);
    } finally {
      setUploading(false);
    }
  }

  function formatTime(milliseconds) {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 to-green-600">
        <div className="text-white text-xl">Kraunama...</div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 to-green-600">
        <div className="text-white text-xl">Užduotis nerasta</div>
      </div>
    );
  }

  if (!task.isActive) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navigation />
        <div className="max-w-md mx-auto py-8 px-4">
          <div className="bg-white rounded-3xl shadow-xl p-6 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Užduotis neaktyvi</h2>
            <p className="text-gray-600 mb-4">Ši užduotis šiuo metu neaktyvi.</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-[#0b3d2c] hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg"
            >
              Grįžti į Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (task.category === 'rate-user') {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navigation />
        <div className="max-w-md mx-auto py-8 px-4">
          <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{task.title}</h1>
            <p className="text-gray-600 mb-4">{task.description}</p>
            {!hasVoted ? (
              <>
                <h2 className="text-lg font-bold mb-4">Pasirink dalyvį:</h2>
                <div className="space-y-2 mb-4">
                  {users.map(user => (
                    <label key={user.uid} className="flex items-center space-x-2 bg-gray-50 rounded-lg px-4 py-2 cursor-pointer hover:bg-green-50">
                      <input
                        type="radio"
                        name="user"
                        value={user.uid}
                        checked={selectedUserId === user.uid}
                        onChange={() => setSelectedUserId(user.uid)}
                      />
                      <span className="font-medium text-gray-900">{user.displayName}</span>
                    </label>
                  ))}
                </div>
                <button
                  onClick={handleVote}
                  disabled={!selectedUserId}
                  className="w-full bg-[#0b3d2c] hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Rinktis
                </button>
              </>
            ) : (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg text-center">
                Jūs pasirinkote: <span className="font-bold">{votedUser?.displayName || '...'}</span>
              </div>
            )}
            <div className="text-center mt-6">
              <button
                onClick={() => navigate('/dashboard')}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg"
              >
                Grįžti į Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation />
      <div className="max-w-md mx-auto py-8 px-4">
        {/* Užduoties informacija */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{task.title}</h1>
          <p className="text-gray-600 mb-4">{task.description}</p>
          
          <div className="flex justify-between items-center mb-4">
            <div className="text-sm text-gray-500">
              <div>Laikas: {task.timeLimit} min</div>
              <div>Taškai: {task.points}</div>
            </div>
            {timeLeft !== null && (
              <div className={`text-lg font-bold ${timeLeft < 300000 ? 'text-red-600' : 'text-green-600'}`}>
                {formatTime(timeLeft)}
              </div>
            )}
          </div>

          {timeLeft === 0 && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
              Laikas baigėsi! Nuotraukų įkėlimas sustabdytas.
            </div>
          )}
        </div>

        {/* Nuotraukos įkėlimo forma */}
        {!hasSubmitted && timeLeft > 0 && (
          <div className="bg-white rounded-3xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Įkelti nuotrauką</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pasirinkite nuotrauką
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#0b3d2c] file:text-white hover:file:bg-green-700"
                  required
                />
              </div>
              
              {selectedFile && (
                <div className="text-sm text-gray-600">
                  Pasirinkta: {selectedFile.name}
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="w-full bg-[#0b3d2c] hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg disabled:cursor-not-allowed"
              >
                {uploading ? 'Įkeliama...' : 'Įkelti nuotrauką'}
              </button>
            </form>
          </div>
        )}

        {/* Jau pateikta nuotrauka */}
        {hasSubmitted && (
          <div className="bg-white rounded-3xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Jūsų nuotrauka</h2>
            <div className="text-center">
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
                ✓ Nuotrauka sėkmingai įkelta!
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Palaukite, kol kiti dalyviai įkels savo nuotraukas ir galėsite balsuoti.
              </p>
            </div>
          </div>
        )}

        {/* Grįžimo mygtukas */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg"
          >
            Grįžti į Dashboard
          </button>
        </div>
      </div>
    </div>
  );
} 