"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Scanner } from "@yudiel/react-qr-scanner";
import QrScanner from 'qr-scanner';
import { getStudentById, markAttendance, db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, getDocs } from "firebase/firestore";

export default function TakeAttendancePage() {
  const [scannedData, setScannedData] = useState(null);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [attendanceList, setAttendanceList] = useState([]);
  const [todaysAttendance, setTodaysAttendance] = useState([]);
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });
  const fileInputRef = useRef(null);

  // Fetch today's attendance on component mount and when attendance is marked
  useEffect(() => {
    const fetchTodaysAttendance = async () => {
      try {
        setIsLoadingAttendance(true);
        const today = new Date().toISOString().split('T')[0];
        const q = query(
          collection(db, 'attendance'),
          where('date', '==', today)
        );

        const unsubscribe = onSnapshot(q, async (querySnapshot) => {
          const attendanceData = [];
          const processedStudents = new Set();
          
          // Process all attendance records
          for (const doc of querySnapshot.docs) {
            const data = doc.data();
            // Only process if we haven't seen this student yet
            if (processedStudents.has(data.studentId)) continue;
            
            try {
              // Get student details
              const student = await getStudentById(data.studentId);
              if (student) {
                attendanceData.push({
                  id: `${data.studentId}_${today}`,
                  studentId: data.studentId,
                  name: student.name || 'N/A',
                  rollNumber: student.rollNo || 'N/A',
                  class: student.className || 'N/A',
                  status: data.status || 'present',
                  timestamp: data.timestamp?.toDate() || new Date()
                });
                processedStudents.add(data.studentId);
              }
            } catch (error) {
              console.error('Error fetching student data:', error);
              // Add basic record even if student fetch fails
              attendanceData.push({
                id: `${data.studentId}_${today}`,
                studentId: data.studentId,
                name: 'Unknown Student',
                rollNumber: 'N/A',
                class: 'N/A',
                status: data.status || 'present',
                timestamp: data.timestamp?.toDate() || new Date()
              });
            }
          }
          
          // Sort by timestamp (newest first)
          const sortedAttendance = [...attendanceData].sort((a, b) => 
            new Date(b.timestamp) - new Date(a.timestamp)
          );
          
          setTodaysAttendance(sortedAttendance);
          setIsLoadingAttendance(false);
          
          // Update the parent component's attendance list
          setAttendanceList(sortedAttendance);
        });

        return () => unsubscribe();
      } catch (error) {
        console.error('Error fetching attendance:', error);
        setIsLoadingAttendance(false);
      }
    };

    fetchTodaysAttendance();
  }, [setAttendanceList]); // Add setAttendanceList to dependencies

  useEffect(() => {
    // Check camera permissions when component mounts
    const checkCameraPermission = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          // Stop all tracks to release the camera
          stream.getTracks().forEach(track => track.stop());
          setHasCameraPermission(true);
        } else {
          setCameraError('Camera API not supported in this browser');
        }
      } catch (error) {
        console.error('Camera access error:', error);
        setCameraError('Camera access denied. Please allow camera permissions to scan QR codes.');
      }
    };

    checkCameraPermission();

    // Reset scanned data after 5 seconds
    if (scannedData) {
      const timer = setTimeout(() => {
        setScannedData(null);
        setCurrentStudent(null);
        setMessage({ text: "", type: "" });
        setIsScanning(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [scannedData]);

  const processStudentId = async (studentId) => {
    console.log('Processing student data:', studentId);
    if (!studentId) {
      const error = new Error('No student data provided');
      console.error(error.message);
      setMessage({ text: 'No student data provided', type: 'error' });
      throw error;
    }
    
    try {
      // Try to parse the input as JSON if it's a string
      let studentData;
      if (typeof studentId === 'string') {
        try {
          // First try to parse as JSON
          studentData = JSON.parse(studentId);
          console.log('Parsed student data from JSON:', studentData);
          
          // If the parsed data is a string, it might be a raw ID
          if (typeof studentData === 'string') {
            studentData = { id: studentData };
          }
        } catch (e) {
          // If not JSON, treat as raw ID
          console.log('Input is not JSON, treating as raw ID');
          studentData = { id: studentId };
        }
      } else {
        // If not a string, use as is
        studentData = studentId;
      }
      
      // Ensure we have a valid student ID
      const studentIdToUse = studentData.id || studentData.studentId;
      if (!studentIdToUse) {
        const error = new Error('No valid student ID found');
        console.error(error.message, 'Data:', studentData);
        setMessage({ text: 'Invalid student data format', type: 'error' });
        throw error;
      }
      
      console.log('Processing attendance for student ID:', studentIdToUse);
      
      // Check if we already processed this student today using the latest data
      const today = new Date().toISOString().split('T')[0];
      const existingAttendance = todaysAttendance.find(
        a => a.studentId === studentIdToUse
      );
      
      if (existingAttendance) {
        const message = 'Attendance already marked for this student today';
        console.log(message);
        setMessage({ 
          text: message, 
          type: 'info' 
        });
        
        // Update UI to show existing attendance
        setCurrentStudent({
          id: studentIdToUse,
          name: existingAttendance.name,
          rollNumber: existingAttendance.rollNumber,
          class: existingAttendance.class,
          status: existingAttendance.status
        });
        setScannedData(studentIdToUse);
        setIsScanning(false);
        
        return;
      }
      
      // Mark attendance in Firestore
      console.log('Marking attendance in Firestore...');
      const attendanceResult = await markAttendance(studentIdToUse, 'present');
      console.log('Attendance marked successfully:', attendanceResult);
      
      // Get the latest student data to show in the UI
      const studentDoc = await getStudentById(studentIdToUse);
      const studentDisplayData = studentDoc || {
        name: 'Unknown Student',
        rollNumber: 'N/A',
        class: 'N/A'
      };
      
      // Show success message
      setMessage({ 
        text: `Attendance marked for ${studentDisplayData.name || 'student'}`,
        type: 'success' 
      });
      
      // Update UI with the latest data
      setCurrentStudent({
        ...studentDisplayData,
        id: studentIdToUse,
        status: 'present'
      });
      setScannedData(studentIdToUse);
      setIsScanning(false);
      
      return;
      
    } catch (error) {
      console.error('Error processing student ID:', error);
      setMessage({ 
        text: `❌ Error processing attendance: ${error.message}`,
        type: 'error' 
      });
      return null;
    }
  };

  const handleScan = async (result) => {
    if (result) {
      const studentId = result.text;
      await processStudentId(studentId);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) {
      console.log('No file selected');
      return;
    }
    
    console.log('File selected for upload:', file.name, file.type, file.size);
    setIsScanning(false);
    setMessage({ text: 'Processing image...', type: 'info' });

    try {
      // Create a file reader to read the image
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          // Create an image element
          const img = new Image();
          
          img.onload = async () => {
            try {
              // Create a canvas to draw the image
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');
              
              // Set canvas dimensions to match the image
              canvas.width = img.width;
              canvas.height = img.height;
              
              // Draw the image on the canvas
              context.drawImage(img, 0, 0, img.width, img.height);
              
              try {
                // Use QrScanner's static method to scan the image
                const result = await QrScanner.scanImage(canvas, { 
                  returnDetailedScanResult: true,
                  alsoTryWithoutScanRegion: true 
                });
                
                if (result?.data) {
                  console.log('QR code found:', result.data);
                  // Process the student ID and wait for it to complete
                  await processStudentId(result.data.trim());
                  
                  // After processing, refresh the attendance list
                  const today = new Date().toISOString().split('T')[0];
                  const q = query(
                    collection(db, 'attendance'),
                    where('date', '==', today)
                  );
                  
                  const querySnapshot = await getDocs(q);
                  const attendanceData = [];
                  const processedStudents = new Set();
                  
                  for (const doc of querySnapshot.docs) {
                    const data = doc.data();
                    if (processedStudents.has(data.studentId)) continue;
                    
                    try {
                      const student = await getStudentById(data.studentId);
                      if (student) {
                        attendanceData.push({
                          id: doc.id,
                          studentId: data.studentId,
                          name: student.name || 'N/A',
                          rollNumber: student.rollNumber || 'N/A',
                          class: student.class || 'N/A',
                          status: data.status || 'present',
                          timestamp: data.timestamp?.toDate() || new Date()
                        });
                        processedStudents.add(data.studentId);
                      }
                    } catch (error) {
                      console.error('Error fetching student data:', error);
                      attendanceData.push({
                        id: doc.id,
                        studentId: data.studentId,
                        name: 'Unknown Student',
                        rollNumber: 'N/A',
                        class: 'N/A',
                        status: data.status || 'present',
                        timestamp: data.timestamp?.toDate() || new Date()
                      });
                    }
                  }
                  
                  // Sort by timestamp (newest first)
                  attendanceData.sort((a, b) => b.timestamp - a.timestamp);
                  setTodaysAttendance(attendanceData);
                  
                  // Update the dashboard
                  setAttendanceList(attendanceData);
                  
                  setMessage({
                    text: 'Attendance marked successfully!',
                    type: 'success'
                  });
                } else {
                  console.log('No QR code found in the image');
                  setMessage({
                    text: 'No QR code found in the image',
                    type: 'error'
                  });
                }
              } catch (scanError) {
                console.error('Error scanning QR code:', scanError);
                setMessage({
                  text: 'Error scanning QR code. Please ensure the image contains a valid QR code.',
                  type: 'error'
                });
              }
            } catch (error) {
              console.error('Error in image processing:', error);
              setMessage({
                text: 'Error processing image. Please try another image.',
                type: 'error'
              });
            }
          };
          
          // Handle image load error
          img.onerror = () => {
            setMessage({
              text: 'Error loading image. Please try another image.',
              type: 'error'
            });
          };
          
          // Set the image source to the file data URL
          img.src = e.target.result;
          
        } catch (error) {
          console.error('Error in file processing:', error);
          setMessage({
            text: 'Error processing file. Please try again.',
            type: 'error'
          });
        }
      };
      
      reader.onerror = (error) => {
        console.error('FileReader error:', error);
        setMessage({
          text: 'Error reading file. Please try again.',
          type: 'error'
        });
      };
      
      // Read the file as a data URL
      reader.readAsDataURL(file);
      
    } catch (error) {
      console.error('Error in handleFileUpload:', error);
      setMessage({
        text: 'An error occurred while processing the file.',
        type: 'error'
      });
    } finally {
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <motion.h1
        className="text-3xl font-bold mb-6 text-center text-black"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Take Attendance
      </motion.h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* QR Scanner Section */}
        <motion.div
          className="bg-white p-4 rounded-lg shadow-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <h2 className="text-xl font-semibold mb-4 text-black">Scan QR Code</h2>
          <p className="text-sm text-gray-500 mb-4 ">
            Use your camera or upload a QR code image
          </p>
          
          {!isScanning ? (
            <div className="space-y-4">
              <button
                onClick={() => {
                  if (!hasCameraPermission && cameraError) {
                    alert(cameraError);
                    return;
                  }
                  setIsScanning(true);
                }}
                disabled={!hasCameraPermission && !!cameraError}
                className={`w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition-colors ${
                  (!hasCameraPermission || cameraError) ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                title={!hasCameraPermission ? cameraError : 'Open camera to scan QR code'}
              >
                <div className="flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {hasCameraPermission ? 'Use Camera' : 'Camera Not Available'}
                </div>
              </button>
              <div className="relative">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <button className="w-full bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 transition-colors">
                  Upload QR Code
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className="relative w-full aspect-square bg-black rounded-lg overflow-hidden">
                {cameraError ? (
                  <div className="flex flex-col items-center justify-center h-full p-4 text-center text-white">
                    <div className="text-red-400 mb-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <p className="text-sm">{cameraError}</p>
                    <button 
                      onClick={() => window.location.reload()} 
                      className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <Scanner
                    onScan={(results) => {
                      if (results.length > 0) {
                        handleScan({ text: results[0].rawValue });
                      }
                    }}
                    onError={(error) => {
                      console.error('Scanner error:', error);
                      setCameraError('Failed to start camera. Please check your camera permissions.');
                      setIsScanning(false);
                    }}
                    constraints={{ 
                      facingMode: 'environment',
                      aspectRatio: 1,
                      width: { ideal: 1280 },
                      height: { ideal: 1280 }
                    }}
                    styles={{
                      container: { 
                        width: '100%', 
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      },
                      video: { 
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }
                    }}
                  />
                )}
                <div className="absolute inset-0 border-4 border-blue-400 rounded-lg pointer-events-none"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-64 border-2 border-dashed border-white rounded-lg"></div>
                </div>
                <button
                  onClick={() => setIsScanning(false)}
                  className="absolute top-2 right-2 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 transition-colors"
                  title="Close camera"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {message.text && (
                <div className={`mt-4 p-3 rounded ${
                  message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {message.text}
                </div>
              )}
              {currentStudent && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                  <h3 className="font-semibold text-green-800">Student Found:</h3>
                  <p className="text-lg">{currentStudent.name}</p>
                  <p className="text-sm text-gray-600">ID: {currentStudent.id}</p>
                  <p className="mt-2 text-green-600 font-medium">✓ Attendance Marked</p>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Attendance List Section */}
        <motion.div
          className="bg-white p-4 rounded-lg shadow-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-xl font-semibold mb-4 text-black">Today's Attendance</h2>
          <div className="overflow-y-auto max-h-96">
            {isLoadingAttendance ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : todaysAttendance.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Roll No
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Class
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Time
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {todaysAttendance.map((record) => {
                      const timestamp = record.timestamp instanceof Date ? record.timestamp : new Date(record.timestamp);
                      return (
                        <tr key={`${record.id}-${record.timestamp?.getTime() || ''}`} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {record.name}
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {record.rollNumber || 'N/A'}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {record.class || 'N/A'}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              record.status === 'present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {record.status === 'present' ? 'Present' : 'Absent'}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {timestamp ? timestamp.toLocaleTimeString() : 'N/A'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No attendance records for today. Scan a student's QR code to begin.
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
