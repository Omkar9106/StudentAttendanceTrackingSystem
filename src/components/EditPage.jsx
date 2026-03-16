"use client";

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { PlusIcon, PencilIcon, TrashIcon, QrCodeIcon, EnvelopeIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { QRCodeSVG } from 'qrcode.react';
import { v4 as uuidv4 } from 'uuid';
import emailjs from '@emailjs/browser';

export default function EditPage() {
  // Load students from localStorage on initial render
  const [students, setStudents] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('students');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  // Email configuration
  const sendEmail = async (to, subject, html) => {
    console.log('Sending email to:', to);
    console.log('Email subject:', subject);
    
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to,
          subject,
          html,
          text: html.replace(/<[^>]*>?/gm, '') // Convert HTML to plain text
        }),
      });

      const data = await response.json();
      console.log('Email API response:', data);
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send email');
      }
      
      if (data.previewUrl) {
        console.log('Email preview URL:', data.previewUrl);
      }
      
      return data;
    } catch (error) {
      console.error('Email sending error:', {
        message: error.message,
        status: error.status,
        stack: error.stack
      });
      throw error;
    }
  };
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState({
    id: '',
    name: '',
    rollNo: '',
    className: '',
    department: '',
    email: '',
    contactNo: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [showQR, setShowQR] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ type: '', message: '' });
  const qrRef = useRef(null);

  // Save students to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('students', JSON.stringify(students));
    }
  }, [students]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentStudent({
      ...currentStudent,
      [name]: value
    });
  };

  const resetForm = () => {
    setCurrentStudent({
      id: '',
      name: '',
      rollNo: '',
      className: '',
      department: '',
      email: '',
      contactNo: ''
    });
    setIsEditing(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (isEditing) {
      // Update existing student
      setStudents(students.map(student => 
        student.id === currentStudent.id ? currentStudent : student
      ));
    } else {
      // Add new student
      const newStudent = {
        ...currentStudent,
        id: uuidv4()
      };
      setStudents([...students, newStudent]);
    }
    
    resetForm();
    setIsFormOpen(false);
  };

  const handleEdit = (student) => {
    setCurrentStudent(student);
    setIsEditing(true);
    setIsFormOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setStudents(students.filter(student => student.id !== id));
    }
  };

  const downloadQRCode = (student) => {
    // Get the QR code SVG element
    const svg = document.getElementById(`qrcode-${student.id}`);
    if (!svg) return;

    // Get the SVG data
    const serializer = new XMLSerializer();
    let svgData = serializer.serializeToString(svg);
    
    // Add XML declaration and SVG namespace if needed
    if (!svgData.match(/^<svg[^>]+"http\:\/\/www\.w3\.org\/2000\/svg"/)) {
      svgData = svgData.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    
    // Add XML declaration
    svgData = '<?xml version="1.0" standalone="no"?>\r\n' + svgData;
    
    // Convert SVG to canvas
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = function() {
      // Set canvas size with extra space for text
      canvas.width = 300;
      canvas.height = 350; // Extra space for text
      
      // Fill with white background
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw QR code centered
      const qrSize = 250;
      const x = (canvas.width - qrSize) / 2;
      ctx.drawImage(img, x, 0, qrSize, qrSize);
      
      // Add student name below QR code
      ctx.fillStyle = 'black';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      
      // Split name into multiple lines if too long
      const maxWidth = 250;
      const lineHeight = 24;
      const name = student.name;
      let y = qrSize + 30;
      
      if (name.length > 15) {
        // Split name into words and create lines
        const words = name.split(' ');
        let line = '';
        
        for (let i = 0; i < words.length; i++) {
          const testLine = line + words[i] + ' ';
          const metrics = ctx.measureText(testLine);
          
          if (metrics.width > maxWidth && i > 0) {
            ctx.fillText(line, canvas.width / 2, y);
            line = words[i] + ' ';
            y += lineHeight;
          } else {
            line = testLine;
          }
        }
        
        ctx.fillText(line, canvas.width / 2, y);
      } else {
        ctx.fillText(name, canvas.width / 2, y);
      }
      
      // Convert canvas to image and download
      const link = document.createElement('a');
      link.download = `${student.name.replace(/\s+/g, '_')}_QRCode.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    
    // Set image source to SVG data URL
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  // Test email functionality
  const sendTestEmail = async () => {
    const testEmail = prompt('Enter email address to send test email:');
    if (!testEmail) return;
    
    const testStudent = {
      id: 'test123',
      name: 'Test Student',
      email: testEmail,
      rollNo: 'TEST001',
      className: 'Test Class',
      department: 'Test Department'
    };
    
    await sendQRCodeEmail(testStudent, true);
  };

  const sendQRCodeEmail = async (student, isTest = false) => {
    if (!student.email) {
      setEmailStatus({ type: 'error', message: 'No email address provided for this student' });
      return;
    }

    setIsSending(true);
    setEmailStatus({ type: 'sending', message: 'Sending email...' });
    
    console.log(`[${new Date().toISOString()}] Starting email send to ${student.email}${isTest ? ' (TEST EMAIL)' : ''}`);

    try {
      // Generate QR code data
      const qrData = JSON.stringify({
        id: student.id,
        name: student.name,
        rollNo: student.rollNo,
        className: student.className,
        department: student.department,
        timestamp: new Date().toISOString()
      });

      // Create email content
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Hello ${student.name},</h2>
          <p>Here are your attendance details:</p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Roll No:</strong> ${student.rollNo || 'N/A'}</p>
            <p><strong>Class:</strong> ${student.className || 'N/A'}</p>
            <p><strong>Department:</strong> ${student.department || 'N/A'}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            <p><strong>QR Code Data:</strong></p>
            <pre style="background: white; padding: 10px; border: 1px solid #ddd; overflow-x: auto;">
              ${qrData}
            </pre>
          </div>
          <p>Thank you for using our attendance system.</p>
          <hr>
          <p style="font-size: 0.9em; color: #666;">
            This is an automated message. Please do not reply to this email.
          </p>
        </div>
      `;

      const subject = `Your Attendance QR Code - ${student.name}`;
      
      // Send email using our API endpoint
      const response = await sendEmail(student.email, subject, emailHtml);
      
      console.log('Email sent successfully:', response);
      
      // Show success message
      setEmailStatus({ 
        type: 'success', 
        message: `QR code sent to ${student.email} successfully!` 
      });
      
      // Hide success message after 5 seconds
      setTimeout(() => {
        setEmailStatus(prev => prev.type === 'success' ? { type: '', message: '' } : prev);
      }, 5000);
      
    } catch (error) {
      console.error('Email sending failed:', error);
      
      setEmailStatus({ 
        type: 'error', 
        message: `Failed to send email: ${error.message || 'Unknown error'}`
      });
      
      // Clear error after 10 seconds
      setTimeout(() => {
        setEmailStatus(prev => prev.type === 'error' ? { type: '', message: '' } : prev);
      }, 10000);
    } finally {
      setIsSending(false);
    }
  };

  const toggleQR = (id) => {
    setShowQR(showQR === id ? null : id);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Student Management</h1>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Student
        </motion.button>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-900">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-gray-600">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-gray-600">Roll No</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-gray-600">Class</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-gray-600">Department</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-900">
            {students.length > 0 ? (
              students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{student.name}</div>
                    <div className="text-sm text-gray-500">{student.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
                    {student.rollNo}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
                    {student.className}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
                    {student.department}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end items-center space-x-2">
                      <div className="flex space-x-1">
                        <button
                          onClick={() => setShowQR(showQR === student.id ? null : student.id)}
                          className="p-1.5 text-gray-500 hover:text-blue-600 transition-colors"
                          title="View QR Code"
                        >
                          <QrCodeIcon className="h-5 w-5" />
                        </button>
                        <div className="flex flex-col items-center space-y-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              sendQRCodeEmail(student);
                            }}
                            disabled={isSending || !student.email}
                            className={`p-1 rounded-full transition-colors ${
                              isSending || !student.email 
                                ? 'text-gray-400 cursor-not-allowed' 
                                : 'text-green-600 hover:text-green-900 hover:bg-green-50'
                            }`}
                            title={!student.email ? 'No email address provided' : 'Send QR Code via Email'}
                          >
                            <EnvelopeIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              sendTestEmail();
                            }}
                            className="text-xs text-blue-600 hover:underline text-center w-full"
                            title="Send test email"
                          >
                            Test
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => handleEdit(student)}
                        className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-50"
                        title="Edit"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50"
                        title="Delete"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                    {emailStatus.message && emailStatus.type !== 'sending' && (
                      <div className={`mt-2 text-sm p-2 rounded ${
                        emailStatus.type === 'success' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {emailStatus.message}
                      </div>
                    )}
                    {showQR === student.id && (
                      <div className="mt-2 p-3 bg-white border rounded-lg shadow-lg absolute z-10">
                        <div className="flex flex-col items-center p-4 bg-white rounded-lg shadow">
                          <div className="relative">
                            <QRCodeSVG
                              id={`qrcode-${student.id}`}
                              value={JSON.stringify({
                                id: student.id,
                                name: student.name,
                                rollNo: student.rollNo,
                                className: student.className,
                                department: student.department
                              })}
                              size={200}
                              level="H"
                              includeMargin={true}
                            />
                          </div>
                          <p className="mt-2 text-sm text-gray-600">{student.name}</p>
                          <button
                            onClick={() => downloadQRCode(student)}
                            className="mt-2 flex items-center justify-center px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                            title="Download QR Code"
                          >
                            <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
                            Download
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                  No students found. Click 'Add Student' to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Student Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div 
            className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl text-black font-bold font-sans ">
                {isEditing ? 'Edit Student' : 'Add New Student'}
              </h2>
              <button 
                onClick={() => {
                  setIsFormOpen(false);
                  resetForm();
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={currentStudent.name}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number *</label>
                  <input
                    type="text"
                    name="rollNo"
                    value={currentStudent.rollNo}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Class *</label>
                  <input
                    type="text"
                    name="className"
                    value={currentStudent.className}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                  <select
                    name="department"
                    value={currentStudent.department}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={currentStudent.email}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number *</label>
                  <input
                    type="tel"
                    name="contactNo"
                    value={currentStudent.contactNo}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  {isEditing ? 'Update Student' : 'Add Student'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
