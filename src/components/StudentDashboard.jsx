"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { User, Calendar, TrendingUp, Award, Clock, BookOpen } from 'lucide-react';
import dynamic from 'next/dynamic';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

// Dynamically import charts to reduce initial bundle size
const Line = dynamic(() => import('react-chartjs-2').then(mod => mod.Line), { 
  ssr: false,
  loading: () => <div className="h-64 flex items-center justify-center">Loading chart...</div>
});
const Doughnut = dynamic(() => import('react-chartjs-2').then(mod => mod.Doughnut), { 
  ssr: false,
  loading: () => <div className="h-64 flex items-center justify-center">Loading chart...</div>
});
const Bar = dynamic(() => import('react-chartjs-2').then(mod => mod.Bar), { 
  ssr: false,
  loading: () => <div className="h-64 flex items-center justify-center">Loading chart...</div>
});

const StudentDashboard = ({ studentData }) => {
  const [attendanceStats, setAttendanceStats] = useState({
    totalDays: 0,
    presentDays: 0,
    absentDays: 0,
    percentage: 0
  });

  const [weeklyData, setWeeklyData] = useState([]);

  useEffect(() => {
    // Mock data - replace with actual data from your backend
    setAttendanceStats({
      totalDays: 30,
      presentDays: 25,
      absentDays: 5,
      percentage: 83.3
    });

    setWeeklyData([
      { day: 'Mon', status: 'present' },
      { day: 'Tue', status: 'present' },
      { day: 'Wed', status: 'absent' },
      { day: 'Thu', status: 'present' },
      { day: 'Fri', status: 'present' },
    ]);
  }, []);

  // Memoize chart data to prevent unnecessary re-calculations
  const doughnutData = useMemo(() => ({
    labels: ['Present', 'Absent'],
    datasets: [
      {
        data: [attendanceStats.presentDays, attendanceStats.absentDays],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
      },
    ],
  }), [attendanceStats.presentDays, attendanceStats.absentDays]);

  const lineData = useMemo(() => ({
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Attendance %',
        data: [85, 90, 82, 88],
        fill: true,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        borderColor: 'rgba(99, 102, 241, 1)',
        tension: 0.4,
      },
    ],
  }), []);

  const barData = useMemo(() => ({
    labels: weeklyData.map(d => d.day),
    datasets: [
      {
        label: 'Attendance',
        data: weeklyData.map(d => d.status === 'present' ? 1 : 0),
        backgroundColor: weeklyData.map(d => 
          d.status === 'present' ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'
        ),
        borderColor: weeklyData.map(d => 
          d.status === 'present' ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)'
        ),
        borderWidth: 2,
      },
    ],
  }), [weeklyData]);

  // Memoize stat cards to prevent re-renders
  const statCards = useMemo(() => [
    {
      title: "Total Classes",
      value: attendanceStats.totalDays,
      icon: <Calendar className="w-6 h-6" />,
      color: "from-blue-400 to-blue-600",
      animation: { scale: [1, 1.05, 1] }
    },
    {
      title: "Present Days",
      value: attendanceStats.presentDays,
      icon: <TrendingUp className="w-6 h-6" />,
      color: "from-green-400 to-green-600",
      animation: { y: [0, -5, 0] }
    },
    {
      title: "Attendance %",
      value: `${attendanceStats.percentage}%`,
      icon: <Award className="w-6 h-6" />,
      color: "from-purple-400 to-purple-600",
      animation: { rotate: [0, 5, -5, 0] }
    },
    {
      title: "This Week",
      value: "4/5",
      icon: <Clock className="w-6 h-6" />,
      color: "from-orange-400 to-orange-600",
      animation: { scale: [1, 1.1, 1] }
    },
  ], [attendanceStats]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Student Dashboard</h1>
            <p className="text-indigo-100">Welcome back! Here's your attendance overview</p>
          </div>
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="bg-white/20 backdrop-blur-sm rounded-full p-4"
          >
            <User className="w-8 h-8" />
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ scale: 1.05, y: -5 }}
            className={`bg-gradient-to-br ${stat.color} rounded-2xl p-6 text-white shadow-lg hover:shadow-2xl transition-all duration-300`}
          >
            <motion.div
              animate={stat.animation}
              transition={{ duration: 2, repeat: Infinity }}
              className="mb-4"
            >
              {stat.icon}
            </motion.div>
            <h3 className="text-sm font-medium opacity-90 mb-1">{stat.title}</h3>
            <p className="text-3xl font-bold">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Overview */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <BookOpen className="w-5 h-5 mr-2 text-indigo-600" />
            Attendance Overview
          </h2>
          <div className="h-64">
            <Doughnut 
              data={doughnutData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                  },
                },
              }}
            />
          </div>
        </motion.div>

        {/* Weekly Trend */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
            Monthly Trend
          </h2>
          <div className="h-64">
            <Line 
              data={lineData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    max: 100,
                  },
                },
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* This Week's Attendance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
      >
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <Calendar className="w-5 h-5 mr-2 text-purple-600" />
          This Week's Attendance
        </h2>
        <div className="h-64">
          <Bar 
            data={barData} 
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: false,
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  max: 1,
                  ticks: {
                    stepSize: 1,
                    callback: function(value) {
                      return value === 1 ? 'Present' : 'Absent';
                    }
                  }
                },
              },
            }}
          />
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <Calendar className="w-6 h-6 mb-2" />
          <span className="font-medium">View Calendar</span>
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <Award className="w-6 h-6 mb-2" />
          <span className="font-medium">View Certificates</span>
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <User className="w-6 h-6 mb-2" />
          <span className="font-medium">Update Profile</span>
        </motion.button>
      </motion.div>
    </div>
  );
};

export default StudentDashboard;
