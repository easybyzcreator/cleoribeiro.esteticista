import {initializeApp, getApps, getApp} from 'firebase/app';
import {getAnalytics, isSupported} from 'firebase/analytics';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCKM12cN9OuIEfIksAiBAWyJ44ak0TPyyM',
  authDomain: 'app-cleo-ribeiro.firebaseapp.com',
  projectId: 'app-cleo-ribeiro',
  storageBucket: 'app-cleo-ribeiro.firebasestorage.app',
  messagingSenderId: '703557161095',
  appId: '1:703557161095:web:717ab3ff9c9d254819e822',
  measurementId: 'G-3PCMWP8YKZ',
};

export const firebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);

if (typeof window !== 'undefined') {
  void isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(firebaseApp);
      }
    })
    .catch(() => {
      // Analytics is optional inside sandboxed iframes or ad-blockers.
    });
}
