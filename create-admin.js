const { initializeApp } = require('firebase/app');
const { getAuth, createUserWithEmailAndPassword, updateProfile } = require('firebase/auth');
const { getFirestore, doc, setDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyBcqEAiaK-OdsSUDfL66zIzNzu7-MXiuDk",
  authDomain: "barino-871b8.firebaseapp.com",
  projectId: "barino-871b8",
  storageBucket: "barino-871b8.firebasestorage.app",
  messagingSenderId: "774954906869",
  appId: "1:774954906869:web:20f3665be34113e31a81bc",
  measurementId: "G-GVGWY77CCC"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function createAdminUser() {
  try {
    const email = 'admin@barino.baruturas.lt';
    const password = 'admin123456';
    const displayName = 'Administratorius';

    console.log('Kuriamas admin vartotojas...');
    
    // Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update profile with display name
    await updateProfile(user, { displayName });

    // Create user document in Firestore with admin role
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: email,
      displayName: displayName,
      points: 0,
      role: 'admin',
      createdAt: new Date(),
      totalQuizzesTaken: 0,
      totalRatingsReceived: 0,
      averageRating: 0
    });

    console.log('✅ Admin vartotojas sėkmingai sukurtas!');
    console.log('El. paštas:', email);
    console.log('Slaptažodis:', password);
    console.log('UID:', user.uid);

  } catch (error) {
    console.error('❌ Klaida kuriant admin vartotoją:', error.message);
  }
}

createAdminUser(); 