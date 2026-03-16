"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Users, CheckSquare, Clock, TrendingUp, BookOpen, AlertCircle, Calendar } from 'lucide-react';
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
const Pie = dynamic(() => import('react-chartjs-2').then(mod => mod.Pie), { 
  ssr: false,
  loading: () => <div className="h-64 flex items-center justify-center">Loading chart...</div>
});

const TeacherDashboard = () => {
  const [classStats, setClassStats] = useState({
    totalStudents: 45,
    presentToday: 38,
    absentToday: 7,
    attendanceRate: 84.4
  });

  const [subjectData, setSubjectData] = useState([
    { subject: 'Math', attendance: 92, students: 45 },
    { subject: 'Science', attendance: 88, students: 45 },
    { subject: 'English', attendance: 95, students: 45 },
    { subject: 'History', attendance: 78, students: 45 },
  ]);

  const [recentActivities, setRecentActivities] = useState([
    { id: 1, action: 'Marked attendance', time: '10:30 AM', class: 'Math 10A' },
    { id: 2, action: 'Updated grades', time: '9:15 AM', class: 'Science 10B' },
    { id: 3, action: 'Added new student', time: 'Yesterday', class: 'English 10A' },
  ]);

  // Memoize chart data to prevent unnecessary re-calculations
  const doughnutData = useMemo(() => ({
    labels: ['Present', 'Absent'],
    datasets: [
      {
        data: [classStats.presentToday, classStats.absentToday],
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
  }), [classStats.presentToday, classStats.absentToday]);

  const subjectPerformanceData = useMemo(() => ({
    labels: subjectData.map(s => s.subject),
    datasets: [
      {
        label: 'Attendance %',
        data: subjectData.map(s => s.attendance),
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(251, 146, 60, 0.8)',
          'rgba(163, 230, 53, 0.8)',
        ],
        borderColor: [
          'rgba(99, 102, 241, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(251, 146, 60, 1)',
          'rgba(163, 230, 53, 1)',
        ],
        borderWidth: 2,
      },
    ],
  }), [subjectData]);

  const weeklyTrendData = useMemo(() => ({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    datasets: [
      {
        label: 'Present',
        data: [42, 40, 38, 43, 38],
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 2,
      },
      {
        label: 'Absent',
        data: [3, 5, 7, 2, 7],
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 2,
      },
    ],
  }), []);

  // Memoize stat cards to prevent re-renders
  const statCards = useMemo(() => [
    {
      title: "Total Students",
      value: classStats.totalStudents,
      icon: <Users className="w-6 h-6" />,
      color: "from-blue-400 to-blue-600",
      animation: { scale: [1, 1.05, 1] },
      change: "+2 this week"
    },
    {
      title: "Present Today",
      value: classStats.presentToday,
      icon: <CheckSquare className="w-6 h-6" />,
      color: "from-green-400 to-green-600",
      animation: { y: [0, -5, 0] },
      change: "+5 from yesterday"
    },
    {
      title: "Attendance Rate",
      value: `${classStats.attendanceRate}%`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: "from-purple-400 to-purple-600",
      animation: { rotate: [0, 5, -5, 0] },
      change: "+2.3% this week"
    },
    {
      title: "Classes Today",
      value: "4",
      icon: <BookOpen className="w-6 h-6" />,
      color: "from-orange-400 to-orange-600",
      animation: { scale: [1, 1.1, 1] },
      change: "2 completed"
    },
  ], [classStats]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Teacher Dashboard</h1>
            <p className="text-emerald-100">Manage your classes and track student attendance</p>
          </div>
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="bg-white/20 backdrop-blur-sm rounded-full p-4"
          >
            <BookOpen className="w-8 h-8" />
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
            <p className="text-3xl font-bold mb-2">{stat.value}</p>
            <p className="text-xs opacity-75">{stat.change}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Attendance */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <CheckSquare className="w-5 h-5 mr-2 text-emerald-600" />
            Today's Attendance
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

        {/* Subject Performance */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
            Subject Performance
          </h2>
          <div className="h-64">
            <Pie 
              data={subjectPerformanceData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'right',
                  },
                },
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Weekly Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
      >
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <Calendar className="w-5 h-5 mr-2 text-purple-600" />
          Weekly Attendance Trend
        </h2>
        <div className="h-64">
          <Bar 
            data={weeklyTrendData} 
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'top',
                },
              },
              scales: {
                x: {
                  stacked: true,
                },
                y: {
                  stacked: true,
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>
      </motion.div>

      {/* Quick Actions & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-orange-600" />
            Quick Actions
          </h2>
          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-between"
            >
              <span className="font-medium">Mark Attendance</span>
              <CheckSquare className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-between"
            >
              <span className="font-medium">View Reports</span>
              <TrendingUp className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-between"
            >
              <span className="font-medium">Manage Students</span>
              <Users className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.div>

        {/* Recent Activities */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-red-600" />
            Recent Activities
          </h2>
          <div className="space-y-3">
            {recentActivities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                <div>
                  <p className="font-medium text-gray-800">{activity.action}</p>
                  <p className="text-sm text-gray-500">{activity.class}</p>
                </div>
                <span className="text-sm text-gray-400">{activity.time}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
