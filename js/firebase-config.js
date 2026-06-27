import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyABe408XCR1Ek8rd0yMXfPok2do2TxvzxU",
  authDomain: "myportfolio-f466e.firebaseapp.com",
  projectId: "myportfolio-f466e",
  storageBucket: "myportfolio-f466e.firebasestorage.app",
  messagingSenderId: "783191217865",
  appId: "1:783191217865:web:e01a5deadf80d699435f18",
  measurementId: "G-H210DKDT8K"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
