# Barino Lituano

Vartotojų vertinimo ir klausimynų sistema su Firebase backend'u.

## Funkcionalumas

- **Vartotojų registracija ir prisijungimas** - Firebase Authentication
- **Vartotojų reitingų lentelė** - rodo visus vartotojus su jų taškais ir įvertinimais
- **Klausimynų sistema** - vartotojai gali atsakyti į klausimus ir gauti taškus
- **Vartotojų vertinimas** - vartotojai gali vertinti vienas kitą pagal kriterijus
- **Admin panelė** - klausimynų ir vertinimo kriterijų kūrimas

## Technologijos

- **Frontend**: React, React Router, TailwindCSS
- **Backend**: Firebase (Authentication, Firestore)
- **Build**: Webpack

## Instaliavimas ir paleidimas

### 1. Įdiegti dependencies
```bash
npm install
```

### 2. Sukurti admin vartotoją
```bash
node create-admin.js
```

### 3. Paleisti development server'į
```bash
npm run dev
```

### 4. Sukurti production build
```bash
npm run build
```

## Firebase konfigūracija

Projektas naudoja Firebase servisus:
- **Authentication** - vartotojų registracija ir prisijungimas
- **Firestore** - duomenų saugojimas

Firebase konfigūracija yra `src/firebase.js` faile.

## Duomenų struktūra

### Kolekcijos Firestore:

1. **users** - vartotojų informacija
   - uid, email, displayName, points, role, createdAt, totalQuizzesTaken, totalRatingsReceived, averageRating

2. **quizzes** - klausimynai
   - title, description, pointsPerQuestion, questions[], createdAt, createdBy

3. **userQuizzes** - vartotojų klausimynų rezultatai
   - userId, quizId, answers, correctAnswers, totalQuestions, score, pointsEarned, completedAt

4. **ratingCriteria** - vertinimo kriterijai
   - name, description, createdAt, createdBy

5. **userRatings** - vartotojų vertinimai
   - raterId, ratedUserId, ratings, averageRating, comment, createdAt

## Admin vartotojas

Sukurtas admin vartotojas:
- **El. paštas**: admin@barino.baruturas.lt
- **Slaptažodis**: admin123456

Admin vartotojas gali:
- Kurti ir trinti klausimynus
- Kurti ir trinti vertinimo kriterijus
- Matyti admin panelę

## Nginx konfigūracija

Projektas konfigūruotas būti pasiekiamas adresu `barino.baruturas.lt` per nginx.

## Licencija

Privatus projektas.
