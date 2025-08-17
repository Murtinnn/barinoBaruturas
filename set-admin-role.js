// Paleiskite šį skriptą savo serveryje su Node.js ir Firebase Admin SDK
// Prieš paleidžiant: npm install firebase-admin

const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json'); // <-- čia įkelkite savo service account json failą

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const uid = 'sPdnh7Uiw1haHj0A8AMFZS0EFu83'; // <-- čia įrašykite admin vartotojo UID

admin.auth().setCustomUserClaims(uid, { role: 'admin' })
  .then(() => {
    console.log('✅ Admin rolė priskirta vartotojui:', uid);
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Klaida priskiriant admin rolę:', error);
    process.exit(1);
  }); 