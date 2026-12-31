import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const firebaseConfig = {
  apiKey: 'AIzaSyAVopDHwr10OUIA4MMURQi1V6CGLqLeduQ',
  authDomain: 'metafixerhub-56de2.firebaseapp.com',
  projectId: 'metafixerhub-56de2',
  storageBucket: 'metafixerhub-56de2.firebasestorage.app',
  messagingSenderId: '218288959328',
  appId: '1:218288959328:web:cdc960cceab90d5b02f805',
  measurementId: 'G-3TJCN3EH2Y',
};

let firebaseApp = null;
let auth = null;

function initFirebase() {
  if (firebaseApp) return { app: firebaseApp, auth };
  import('firebase/app').then(({ initializeApp }) => {
    firebaseApp = initializeApp(firebaseConfig);
  });
  import('firebase/auth').then(({ getAuth }) => {
    auth = getAuth(firebaseApp);
  });
  return { app: firebaseApp, auth };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { auth: a } = initFirebase();
    if (!a) {
      setLoading(false);
      return;
    }
    // Wait for firebase auth to load
    setTimeout(() => {
      import('firebase/auth').then(({ onAuthStateChanged }) => {
        onAuthStateChanged(a, (u) => {
          setUser(u);
          setLoading(false);
        });
      });
    }, 100);
  }, []);

  async function signIn(email, password) {
    const { signInWithEmailAndPassword } = await import('firebase/auth');
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function signUp(email, password, name) {
    const { createUserWithEmailAndPassword } = await import('firebase/auth');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) {
      const { updateProfile } = await import('firebase/auth');
      await updateProfile(cred.user, { displayName: name });
    }
    return cred;
  }

  async function signOut() {
    const { signOut: so } = await import('firebase/auth');
    return so(auth);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
