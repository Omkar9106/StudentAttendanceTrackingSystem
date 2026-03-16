"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, School, TrendingUp, AlertTriangle, Settings, Database, Shield } from 'lucide-react';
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
  RadialLinearScale,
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
  BarElement,
  RadialLinearScale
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
const Radar = dynamic(() => import('react-chartjs-2').then(mod => mod.Radar), { 
  ssr: false,
  loading: () => <div className="h-64 flex items-center justify-center">Loading chart...</div>
});

const AdminDashboard = () => {
  const [systemStats, setSystemStats] = useState({
    totalStudents: 1250,
    totalTeachers: 85,
    totalClasses: 45,
    avgAttendance: 87.5,
    activeUsers: 980,
    systemHealth: 98.2
  });

  const [departmentData, setDepartmentData] = useState([
    { department: 'Science', students: 420, teachers: 28, attendance: 92 },
    { department: 'Commerce', students: 380, teachers: 22, attendance: 85 },
    { department: 'Arts', students: 450, teachers: 35, attendance: 86 },
  ]);

  const [alerts, setAlerts] = useState([
    { id: 1, type: 'warning', message: 'Low attendance in Commerce department', time: '2 hours ago' },
    { id: 2, type: 'info', message: 'New teacher registration pending approval', time: '5 hours ago' },
    { id: 3, type: 'error', message: 'Database backup scheduled for tonight', time: '1 day ago' },
  ]);

  // Memoize chart data to prevent unnecessary re-calculations
  const monthlyTrendData = useMemo(() => ({
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Students',
        data: [1100, 1150, 1180, 1200, 1230, 1250],
        borderColor: 'rgba(99, 102, 241, 1)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Teachers',
        data: [75, 78, 80, 82, 83, 85],
        borderColor: 'rgba(34, 197, 94, 1)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
      },
    ],
  }), []);

  const attendanceDistributionData = useMemo(() => ({
    labels: ['Excellent (90-100%)', 'Good (75-89%)', 'Average (60-74%)', 'Poor (<60%)'],
    datasets: [
      {
        data: [45, 30, 20, 5],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(99, 102, 241, 0.8)',
          'rgba(251, 146, 60, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(99, 102, 241, 1)',
          'rgba(251, 146, 60, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
      },
    ],
  }), []);

  const departmentPerformanceData = useMemo(() => ({
    labels: departmentData.map(d => d.department),
    datasets: [
      {
        label: 'Students',
        data: departmentData.map(d => d.students),
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 2,
      },
      {
        label: 'Teachers',
        data: departmentData.map(d => d.teachers),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 2,
      },
    ],
  }), [departmentData]);

  const performanceRadarData = useMemo(() => ({
    labels: ['Attendance', 'Performance', 'Engagement', 'Satisfaction', 'Retention'],
    datasets: [
      {
        label: 'Science',
        data: [92, 88, 85, 90, 87],
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 2,
      },
      {
        label: 'Commerce',
        data: [85, 82, 78, 85, 83],
        backgroundColor: 'rgba(34, 197, 94, 0.2)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 2,
      },
      {
        label: 'Arts',
        data: [86, 90, 88, 82, 85],
        backgroundColor: 'rgba(251, 146, 60, 0.2)',
        borderColor: 'rgba(251, 146, 60, 1)',
        borderWidth: 2,
      },
    ],
  }), []);

  // Memoize stat cards to prevent re-renders
  const statCards = useMemo(() => [
    {
      title: "Total Students",
      value: systemStats.totalStudents.toLocaleString(),
      icon: <Users className="w-6 h-6" />,
      color: "from-blue-400 to-blue-600",
      animation: { scale: [1, 1.05, 1] },
      change: "+5.2% from last month"
    },
    {
      title: "Total Teachers",
      value: systemStats.totalTeachers,
      icon: <UserCheck className="w-6 h-6" />,
      color: "from-green-400 to-green-600",
      animation: { y: [0, -5, 0] },
      change: "+3 new this month"
    },
    {
      title: "Avg Attendance",
      value: `${systemStats.avgAttendance}%`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: "from-purple-400 to-purple-600",
      animation: { rotate: [0, 5, -5, 0] },
      change: "+2.1% improvement"
    },
    {
      title: "System Health",
      value: `${systemStats.systemHealth}%`,
      icon: <Shield className="w-6 h-6" />,
      color: "from-emerald-400 to-emerald-600",
      animation: { scale: [1, 1.1, 1] },
      change: "All systems operational"
    },
  ], [systemStats]);

  // Memoize alert icon function
  const getAlertIcon = useCallback((type) => {
    switch (type) {
      case 'error':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-blue-500" />;
    }
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-slate-700 to-slate-900 rounded-2xl p-6 text-white shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-slate-300">System overview and administrative controls</p>
          </div>
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="bg-white/20 backdrop-blur-sm rounded-full p-4"
          >
            <Settings className="w-8 h-8" />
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
        {/* Monthly Growth Trend */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
            Monthly Growth Trend
          </h2>
          <div className="h-64">
            <Line 
              data={monthlyTrendData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top',
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </div>
        </motion.div>

        {/* Attendance Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Database className="w-5 h-5 mr-2 text-purple-600" />
            Attendance Distribution
          </h2>
          <div className="h-64">
            <Doughnut 
              data={attendanceDistributionData} 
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

      {/* Department Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <School className="w-5 h-5 mr-2 text-green-600" />
            Department Overview
          </h2>
          <div className="h-64">
            <Bar 
              data={departmentPerformanceData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top',
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </div>
        </motion.div>

        {/* Performance Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-indigo-600" />
            Department Performance
          </h2>
          <div className="h-64">
            <Radar 
              data={performanceRadarData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top',
                  },
                },
                scales: {
                  r: {
                    beginAtZero: true,
                    max: 100,
                  },
                },
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* System Alerts & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Alerts */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
            System Alerts
          </h2>
          <div className="space-y-3">
            {alerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                {getAlertIcon(alert.type)}
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{alert.message}</p>
                  <p className="text-sm text-gray-500">{alert.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Admin Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-slate-600" />
            Admin Actions
          </h2>
          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-between"
            >
              <span className="font-medium">User Management</span>
              <Users className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-between"
            >
              <span className="font-medium">System Settings</span>
              <Settings className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-between"
            >
              <span className="font-medium">Generate Reports</span>
              <Database className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
