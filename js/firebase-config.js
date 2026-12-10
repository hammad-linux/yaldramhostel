// 1) Create a Firebase project at https://console.firebase.google.com
// 2) Add a Web App and paste its config below.
// 3) Enable Authentication > Email/Password and create a Cloud Firestore database.
export const firebaseConfig = {
  apiKey: "AIzaSyDLVRdN5yIn_V6h3Pww_sjB5NeuBmQBhCk",
  authDomain: "faizan-hostel.firebaseapp.com",
  projectId: "faizan-hostel",
  storageBucket: "faizan-hostel.firebasestorage.app",
  messagingSenderId: "678807647563",
  appId: "1:678807647563:web:be7975617887c50a4064ce"
};

// Use the exact email you want to designate as the administrator.
// Also put the same email in firestore.rules before publishing the rules.
export const ADMIN_EMAIL = "fkgmb82@gmail.com";
