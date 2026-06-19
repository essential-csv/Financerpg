/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Web Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCSPmTiiTC1WWLhLeKhvxRrPPKp6J4H4RM",
  authDomain: "gen-lang-client-0656525680.firebaseapp.com",
  projectId: "gen-lang-client-0656525680",
  storageBucket: "gen-lang-client-0656525680.firebasestorage.app",
  messagingSenderId: "132333101894",
  appId: "1:132333101894:web:78cc81f9a339480893fb47"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
