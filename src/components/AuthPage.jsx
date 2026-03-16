"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { initializeApp } from "firebase/app";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBz5mHl7EeauK245AVsLSqzE6_9xYF4HRw",
  authDomain: "studentattendance-250b1.firebaseapp.com",
  projectId: "studentattendance-250b1",
  storageBucket: "studentattendance-250b1.firebasestorage.app",
  messagingSenderId: "923621310364",
  appId: "1:923621310364:web:ab2ea1dc0788cbb8f05259",
  measurementId: "G-MZTCZ0TH1V",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export default function AuthPage() {
  const [mode, setMode] = useState("landing");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    signInWithEmailAndPassword(auth, email, password)
      .then(() => alert("Login successful!"))
      .catch((err) => alert(err.message));
  };

  const handleSignup = () => {
    createUserWithEmailAndPassword(auth, email, password)
      .then(() => alert("Account created!"))
      .catch((err) => alert(err.message));
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      <AnimatePresence mode="wait">
        {mode === "landing" && (
          <motion.div
            key="landing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            <h1 className="text-5xl font-bold mb-6">Welcome</h1>
            <p className="text-gray-400 mb-8">
              Manage your student attendance with ease
            </p>
            <div className="flex gap-6 justify-center">
              <button
                onClick={() => setMode("login")}
                className="px-8 py-3 rounded-full bg-yellow-400 text-black font-semibold hover:scale-105 transition"
              >
                Login
              </button>
              <button
                onClick={() => setMode("signup")}
                className="px-8 py-3 rounded-full bg-blue-500 text-white font-semibold hover:scale-105 transition"
              >
                Sign Up
              </button>
            </div>
          </motion.div>
        )}

        {mode === "login" && (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gray-800 p-8 rounded-xl w-96"
          >
            <h2 className="text-3xl font-bold mb-6 text-center">Login</h2>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mb-4 p-3 rounded bg-gray-700 focus:outline-none"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mb-6 p-3 rounded bg-gray-700 focus:outline-none"
            />
            <button
              onClick={handleLogin}
              className="w-full bg-blue-500 hover:bg-blue-600 p-3 rounded font-semibold"
            >
              Login
            </button>
            <p
              onClick={() => setMode("landing")}
              className="mt-4 text-sm text-gray-400 hover:text-gray-200 cursor-pointer"
            >
              ⬅ Back
            </p>
          </motion.div>
        )}

        {mode === "signup" && (
          <motion.div
            key="signup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gray-800 p-8 rounded-xl w-96"
          >
            <h2 className="text-3xl font-bold mb-6 text-center">Sign Up</h2>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mb-4 p-3 rounded bg-gray-700 focus:outline-none"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mb-6 p-3 rounded bg-gray-700 focus:outline-none"
            />
            <button
              onClick={handleSignup}
              className="w-full bg-green-500 hover:bg-green-600 p-3 rounded font-semibold"
            >
              Sign Up
            </button>
            <p
              onClick={() => setMode("landing")}
              className="mt-4 text-sm text-gray-400 hover:text-gray-200 cursor-pointer"
            >
              ⬅ Back
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
