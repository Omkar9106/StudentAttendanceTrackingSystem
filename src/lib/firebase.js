// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult,
  sendPasswordResetEmail
} from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  serverTimestamp,
  enableIndexedDbPersistence,
  runTransaction
} from "firebase/firestore";

// Firebase configuration with direct values
const firebaseConfig = {
  apiKey: "AIzaSyB6nClz5MJe0j_H84gsNBbWOWFvng1FZps",
  authDomain: "student-attendence-72d76.firebaseapp.com",
  projectId: "student-attendence-72d76",
  storageBucket: "student-attendence-72d76.firebasestorage.app",
  messagingSenderId: "1048572591897",
  appId: "1:1048572591897:web:2f0aec13754825060c8f88",
  measurementId: "G-1RB9GT0ZY0"
};

// Log Firebase initialization
console.log('Initializing Firebase with config:', {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain
});

// Initialize Firebase
let app;
let auth;
let db;
let analytics;
let googleProvider;

// Initialize Firebase only once
if (!getApps().length) {
  try {
    app = initializeApp(firebaseConfig);
    console.log('Firebase app initialized');
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    throw error;
  }
} else {
  app = getApp();
  console.log('Using existing Firebase app');
}

// Initialize services
try {
  // Initialize Auth
  auth = getAuth(app);
  auth.languageCode = 'en';
  console.log('Firebase Auth initialized');
  
  // Initialize Firestore with settings
  db = getFirestore(app);
  console.log('Firestore initialized');
  
  // Enable offline persistence
  if (typeof window !== 'undefined') {
    enableIndexedDbPersistence(db).catch((err) => {
      if (err.code === 'failed-precondition') {
        console.warn('Offline persistence can only be enabled in one tab at a time.');
      } else if (err.code === 'unimplemented') {
        console.warn('The current browser does not support offline persistence.');
      }
    });
  }
  
  // Initialize Google Auth Provider
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({
    prompt: 'select_account'
  });
  
  // Initialize Analytics if in browser environment and supported
  if (typeof window !== 'undefined') {
    isSupported().then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
        console.log('Analytics initialized');
      }
    }).catch(console.error);
  }
  
  console.log('Firebase initialized successfully');
  console.log('Project ID:', firebaseConfig.projectId);
  console.log('Auth Domain:', firebaseConfig.authDomain);
  
  // Set up auth state change listener
  auth.onAuthStateChanged((user) => {
    console.log('Auth state changed:', user ? 'User signed in' : 'No user signed in');
    if (user) {
      console.log('User email:', user.email);
      console.log('Email verified:', user.emailVerified);
    }
  });
  
} catch (error) {
  console.error('Firebase initialization error:', {
    message: error.message,
    code: error.code,
    stack: error.stack
  });
  throw error;
}

// Firestore collections
export const studentsCollection = collection(db, 'students');
export const attendanceCollection = collection(db, 'attendance');

// Helper functions
export const markAttendance = async (studentId, status = 'present') => {
  try {
    console.log('Starting markAttendance for student:', studentId, 'status:', status);
    
    // Verify Firebase is initialized
    if (!app) {
      const error = new Error('Firebase app not initialized');
      console.error('Firebase app not initialized');
      throw error;
    }
    
    // Verify authentication
    const currentUser = auth.currentUser;
    if (!currentUser) {
      const error = new Error('User not authenticated');
      console.error('User not authenticated');
      throw error;
    }
    
    const today = new Date().toISOString().split('T')[0];
    const attendanceId = `${studentId}_${today}`;
    const attendanceRef = doc(db, 'attendance', attendanceId);
    const timestamp = new Date();
    
    console.log('Fetching student data for:', studentId);
    // Get student data to include in the attendance record
    const studentDoc = await getDoc(doc(db, 'students', studentId));
    
    if (!studentDoc.exists()) {
      const error = new Error(`Student with ID ${studentId} not found`);
      error.code = 'student/not-found';
      throw error;
    }
    
    const studentData = studentDoc.data();
    console.log('Student data:', studentData);
    
    const attendanceData = {
      studentId,
      status,
      date: today,
      timestamp: serverTimestamp(),
      markedBy: currentUser.email,
      studentName: studentData.name || 'Unknown',
      rollNumber: studentData.rollNumber || studentData.rollNo || 'N/A',
      class: studentData.class || studentData.className || 'N/A',
      _searchName: (studentData.name || '').toLowerCase(),
      _searchRoll: (studentData.rollNumber || studentData.rollNo || '').toLowerCase(),
      _searchClass: (studentData.class || studentData.className || '').toLowerCase(),
      _timestamp: timestamp.getTime()
    };
    
    console.log('Saving attendance data:', attendanceData);
    
    // Use a transaction to ensure data consistency
    await runTransaction(db, async (transaction) => {
      // Check if attendance already exists
      const attendanceDoc = await transaction.get(attendanceRef);
      
      if (attendanceDoc.exists()) {
        console.log('Attendance already exists, updating...');
        transaction.update(attendanceRef, {
          status,
          timestamp: serverTimestamp(),
          markedBy: currentUser.email
        });
      } else {
        console.log('Creating new attendance record...');
        transaction.set(attendanceRef, attendanceData);
      }
    });
    
    console.log('Attendance marked successfully');
    
    return {
      id: attendanceId,
      ...attendanceData,
      timestamp: timestamp
    };
    
  } catch (error) {
    console.error('Error in markAttendance:', {
      message: error.message,
      code: error.code,
      studentId,
      status,
      stack: error.stack
    });
    throw error;
  }
};

export const getStudentById = async (studentId) => {
  try {
    if (!studentId) {
      throw new Error('Student ID is required');
    }
    
    console.log('Fetching student with ID:', studentId);
    const docRef = doc(studentsCollection, studentId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const studentData = { id: docSnap.id, ...docSnap.data() };
      console.log('Found student data:', studentData);
      return studentData;
    } else {
      console.log('No student found with ID:', studentId);
      return null;
    }
  } catch (error) {
    console.error('Error in getStudentById:', {
      message: error.message,
      code: error.code,
      studentId,
      stack: error.stack
    });
    throw error;
  }
};

export const getTodaysAttendance = async () => {
  const today = new Date().toISOString().split('T')[0];
  // This would need to be implemented with a query in your Firestore rules
  // For now, we'll return an empty array and handle the query in the component
  return [];
};

export { 
  app, 
  auth, 
  db,
  analytics, 
  googleProvider, 
  sendPasswordResetEmail,
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult 
};
