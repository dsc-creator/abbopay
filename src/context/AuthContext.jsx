import React, { createContext, useContext, useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const generateAccountNumber = () =>
  "0" + Math.floor(Math.random() * 9000000000 + 1000000000);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const signup = async (email, password, fullName, phone) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: fullName });
    await setDoc(doc(db, "users", result.user.uid), {
      uid: result.user.uid,
      fullName,
      email,
      phone,
      balance: 50000,
      savingsBalance: 0,
      accountNumber: generateAccountNumber(),
      createdAt: new Date().toISOString(),
      transactions: [],
    });
    return result;
  };

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(auth, provider);
    // Create Firestore doc only if it doesn't exist yet (new Google user)
    const userRef = doc(db, "users", result.user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: result.user.uid,
        fullName: result.user.displayName || "",
        email: result.user.email || "",
        phone: result.user.phoneNumber || "",
        balance: 50000,
        savingsBalance: 0,
        accountNumber: generateAccountNumber(),
        createdAt: new Date().toISOString(),
        transactions: [],
      });
    }
    return result;
  };

  const logout = () => signOut(auth);

  const fetchUserData = async (uid) => {
    const snap = await getDoc(doc(db, "users", uid));
    if (snap.exists()) setUserData(snap.data());
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) await fetchUserData(firebaseUser.uid);
      else setUserData(null);
      setLoading(false);
    });
    return unsub;
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, userData, loading, signup, login, loginWithGoogle, logout, fetchUserData }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
