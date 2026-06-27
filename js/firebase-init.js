const firebaseConfig = {
  apiKey: "AIzaSyABe408XCR1Ek8rd0yMXfPok2do2TxvzxU",
  authDomain: "myportfolio-f466e.firebaseapp.com",
  projectId: "myportfolio-f466e",
  storageBucket: "myportfolio-f466e.firebasestorage.app",
  messagingSenderId: "783191217865",
  appId: "1:783191217865:web:e01a5deadf80d699435f18",
  measurementId: "G-H210DKDT8K"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
