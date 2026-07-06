import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaTrophy, FaSearch, FaFilter, FaDownload, FaChartLine, FaCalendarAlt, FaHeart, FaReceipt, FaMedal, FaAward, FaStar, FaRocket } from "react-icons/fa";

function UserDashboard() {
  const [user, setUser] = useState(null);
  const [donations, setDonations] = useState([]);
  const [filteredDonations, setFilteredDonations] = useState([]);
  const [stats, setStats] = useState({ totalAmount: 0, totalDonations: 0, averageDonation: 0, highestDonation: 0, lowestDonation: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [amountFilter, setAmountFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [showChart, setShowChart] = useState(true);
  const [showAdvancedStats, setShowAdvancedStats] = useState(false);
  const [animateStats, setAnimateStats] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [chartAnimating, setChartAnimating] = useState(false);

  // Sample data for demonstration
  const sampleDonations = [
    { id: 1, amount: 1000, paymentStatus: 'Success', transactionId: 'TXN001', createdAt: '2024-01-15', paymentProvider: 'razorpay' },
    { id: 2, amount: 500, paymentStatus: 'Success', transactionId: 'TXN002', createdAt: '2024-02-20', paymentProvider: 'razorpay' },
    { id: 3, amount: 750, paymentStatus: 'Pending', transactionId: 'TXN003', createdAt: '2024-03-10', paymentProvider: 'razorpay' },
    { id: 4, amount: 2000, paymentStatus: 'Success', transactionId: 'TXN004', createdAt: '2024-04-05', paymentProvider: 'razorpay' },
    { id: 5, amount: 300, paymentStatus: 'Pending', transactionId: 'TXN005', createdAt: '2024-04-25', paymentProvider: 'razorpay' },
  ];

  const sampleStats = {
    totalAmount: 4250,
    totalDonations: 5,
    averageDonation: 850,
    highestDonation: 2000,
    lowestDonation: 300,
    impactScore: 85,
    monthlyGrowth: 15,
    totalImpact: 4250 * 0.8 // 80% impact on pets
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);

    // Simulate loading animation
    setTimeout(() => {
      setDonations(sampleDonations);
      setFilteredDonations(sampleDonations);
      setStats(sampleStats);
      setLoading(false);
      
      // Trigger animations after data loads
      setTimeout(() => {
        setAnimateStats(true);
        setChartAnimating(true);
      }, 100);
    }, 1500);

    // Uncomment below when backend is ready
    // fetchDonationStats();
    // fetchDonationHistory();
  }, []);

  useEffect(() => {
    filterAndSortDonations();
  }, [searchTerm, statusFilter, dateFilter, amountFilter, sortBy, donations]);

  const filterAndSortDonations = () => {
    let filtered = [...donations];
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(d => 
        d.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.amount.toString().includes(searchTerm)
      );
    }
    
    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(d => d.paymentStatus === statusFilter);
    }
    
    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      switch(dateFilter) {
        case '7days':
          filterDate.setDate(now.getDate() - 7);
          break;
        case '30days':
          filterDate.setDate(now.getDate() - 30);
          break;
        case '90days':
          filterDate.setDate(now.getDate() - 90);
          break;
        default:
          break;
      }
      if (dateFilter !== 'all') {
        filtered = filtered.filter(d => new Date(d.createdAt) >= filterDate);
      }
    }
    
    // Amount filter
    if (amountFilter !== 'all') {
      switch(amountFilter) {
        case '0-500':
          filtered = filtered.filter(d => d.amount <= 500);
          break;
        case '500-1000':
          filtered = filtered.filter(d => d.amount > 500 && d.amount <= 1000);
          break;
        case '1000-2000':
          filtered = filtered.filter(d => d.amount > 1000 && d.amount <= 2000);
          break;
        case '2000+':
          filtered = filtered.filter(d => d.amount > 2000);
          break;
        default:
          break;
      }
    }
    
    // Sort
    filtered.sort((a, b) => {
      switch(sortBy) {
        case 'amount_high':
          return b.amount - a.amount;
        case 'amount_low':
          return a.amount - b.amount;
        case 'date':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });
    
    setFilteredDonations(filtered);
  };

  const getAchievementBadge = (totalAmount) => {
    if (totalAmount >= 10000) return { 
      level: 'Platinum', 
      color: 'bg-gradient-to-r from-purple-600 to-purple-800', 
      icon: FaAward,
      benefits: ['Priority Support', 'Exclusive Events', 'Impact Reports']
    };
    if (totalAmount >= 5000) return { 
      level: 'Gold', 
      color: 'bg-gradient-to-r from-yellow-500 to-yellow-700', 
      icon: FaTrophy,
      benefits: ['Monthly Newsletter', 'Donor Certificate', 'Pet Updates']
    };
    if (totalAmount >= 1000) return { 
      level: 'Silver', 
      color: 'bg-gradient-to-r from-gray-500 to-gray-700', 
      icon: FaMedal,
      benefits: ['Thank You Card', 'Impact Summary']
    };
    return { 
      level: 'Bronze', 
      color: 'bg-gradient-to-r from-orange-600 to-orange-800', 
      icon: FaStar,
      benefits: ['Digital Badge']
    };
  };

  const exportToCSV = () => {
    const csv = [
      ['Date', 'Amount', 'Transaction ID', 'Status', 'Payment Method'],
      ...filteredDonations.map(d => [
        new Date(d.createdAt).toLocaleDateString(),
        d.amount,
        d.transactionId || 'N/A',
        d.paymentStatus,
        d.paymentProvider
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `donation-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadReceipt = (donation) => {
    // Create a simple receipt
    const receiptContent = `
      DONATION RECEIPT
      =================
      
      Transaction ID: ${donation.transactionId}
      Date: ${new Date(donation.createdAt).toLocaleDateString()}
      Amount: ₹${donation.amount.toLocaleString()}
      Status: ${donation.paymentStatus}
      Payment Method: ${donation.paymentProvider}
      
      Thank you for your generous donation!
      Pet NGO - Making a difference for pets
    `;
    
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${donation.transactionId}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const achievement = getAchievementBadge(stats.totalAmount);
  const AchievementIcon = achievement.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            My Donation Dashboard 🐾
          </h1>
          <p className="text-gray-600">Making a difference, one donation at a time</p>
        </div>

        {/* Achievement Badge */}
        <div className={`${achievement.color} rounded-2xl shadow-xl p-6 mb-8 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-white/20 rounded-xl flex items-center justify-center">
                <AchievementIcon className="text-4xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{achievement.level} Donor</h2>
                <p className="opacity-90">Total Contribution: ₹{stats.totalAmount.toLocaleString()}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {achievement.benefits.map((benefit, i) => (
                    <span key={i} className="bg-white/20 px-3 py-1 rounded-full text-xs">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm opacity-90">Impact Score</div>
              <div className="text-3xl font-bold">{stats.impactScore}%</div>
            </div>
          </div>
        </div>

        {/* User Info Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{user?.name || 'User'}</h2>
                <p className="text-gray-600">{user?.email || 'user@example.com'}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Member Since</div>
              <div className="text-lg font-semibold text-gray-800">Jan 2024</div>
            </div>
          </div>
        </div>

        {/* ENHANCED LOADING ANIMATION */}
        {loading ? (
          <div className="flex flex-col justify-center items-center h-96 space-y-6">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <FaHeart className="text-blue-600 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <div className="flex space-x-2 justify-center">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <p className="text-gray-600 font-medium animate-pulse">Loading your donation impact...</p>
              <p className="text-sm text-gray-500">Preparing your dashboard 🐾</p>
            </div>
          </div>
        ) : (
          <>
            {/* Animated Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-8">
              <div 
                className={`bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '0ms' }}
                onMouseEnter={() => setHoveredCard('total')}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-2xl transform transition-transform ${hoveredCard === 'total' ? 'scale-125 rotate-12' : ''}`}>💰</span>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Total</span>
                </div>
                <h3 className="text-sm font-medium mb-1 opacity-90">Total Donated</h3>
                <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                  ₹{stats.totalAmount.toLocaleString()}
                </p>
                {hoveredCard === 'total' && (
                  <div className="mt-2 text-xs opacity-75 animate-pulse">
                    <FaStar className="inline mr-1" />Great contribution!
                  </div>
                )}
              </div>

              <div 
                className={`bg-gradient-to-r from-green-500 to-green-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '100ms' }}
                onMouseEnter={() => setHoveredCard('count')}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-2xl transform transition-transform ${hoveredCard === 'count' ? 'scale-125 rotate-12' : ''}`}>🎯</span>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Count</span>
                </div>
                <h3 className="text-sm font-medium mb-1 opacity-90">Donations</h3>
                <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                  {stats.totalDonations}
                </p>
                {hoveredCard === 'count' && (
                  <div className="mt-2 text-xs opacity-75 animate-pulse">
                    <FaRocket className="inline mr-1" />Consistent giver!
                  </div>
                )}
              </div>

              <div 
                className={`bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '200ms' }}
                onMouseEnter={() => setHoveredCard('average')}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-2xl transform transition-transform ${hoveredCard === 'average' ? 'scale-125 rotate-12' : ''}`}>📊</span>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Average</span>
                </div>
                <h3 className="text-sm font-medium mb-1 opacity-90">Average</h3>
                <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                  ₹{Math.round(stats.averageDonation).toLocaleString()}
                </p>
                {hoveredCard === 'average' && (
                  <div className="mt-2 text-xs opacity-75 animate-pulse">
                    <FaStar className="inline mr-1" />Above average!
                  </div>
                )}
              </div>

              <div 
                className={`bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '300ms' }}
                onMouseEnter={() => setHoveredCard('impact')}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-2xl transform transition-transform ${hoveredCard === 'impact' ? 'scale-125 rotate-12' : ''}`}>🏆</span>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Impact</span>
                </div>
                <h3 className="text-sm font-medium mb-1 opacity-90">Impact Score</h3>
                <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                  {stats.impactScore}%
                </p>
                {hoveredCard === 'impact' && (
                  <div className="mt-2 text-xs opacity-75 animate-pulse">
                    <FaTrophy className="inline mr-1" />Amazing impact!
                  </div>
                )}
              </div>

              <div 
                className={`bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '400ms' }}
                onMouseEnter={() => setHoveredCard('growth')}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-2xl transform transition-transform ${hoveredCard === 'growth' ? 'scale-125 rotate-12' : ''}`}>📈</span>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Growth</span>
                </div>
                <h3 className="text-sm font-medium mb-1 opacity-90">Monthly Growth</h3>
                <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                  +{stats.monthlyGrowth}%
                </p>
                {hoveredCard === 'growth' && (
                  <div className="mt-2 text-xs opacity-75 animate-pulse">
                    <FaRocket className="inline mr-1" />Growing fast!
                  </div>
                )}
              </div>

              <div 
                className={`bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '500ms' }}
                onMouseEnter={() => setHoveredCard('totalImpact')}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-2xl transform transition-transform ${hoveredCard === 'totalImpact' ? 'scale-125 rotate-12' : ''}`}>❤️</span>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Impact</span>
                </div>
                <h3 className="text-sm font-medium mb-1 opacity-90">Total Impact</h3>
                <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                  ₹{Math.round(stats.totalImpact).toLocaleString()}
                </p>
                {hoveredCard === 'totalImpact' && (
                  <div className="mt-2 text-xs opacity-75 animate-pulse">
                    <FaHeart className="inline mr-1" />Huge impact!
                  </div>
                )}
              </div>
            </div>

            {/* Advanced Filters Section */}
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Advanced Filters & Search</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAdvancedStats(!showAdvancedStats)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                  >
                    <FaChartLine />
                    {showAdvancedStats ? 'Hide' : 'Show'} Analytics
                  </button>
                  <button
                    onClick={exportToCSV}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  >
                    <FaDownload />
                    Export CSV
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search donations..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <select
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="Success">Success</option>
                  <option value="Pending">Pending</option>
                </select>

                <select
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                >
                  <option value="all">All Time</option>
                  <option value="7days">Last 7 Days</option>
                  <option value="30days">Last 30 Days</option>
                  <option value="90days">Last 90 Days</option>
                </select>

                <select
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={amountFilter}
                  onChange={(e) => setAmountFilter(e.target.value)}
                >
                  <option value="all">All Amounts</option>
                  <option value="0-500">₹0 - ₹500</option>
                  <option value="500-1000">₹500 - ₹1000</option>
                  <option value="1000-2000">₹1000 - ₹2000</option>
                  <option value="2000+">₹2000+</option>
                </select>

                <select
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="date">Sort by Date</option>
                  <option value="amount_high">Highest Amount</option>
                  <option value="amount_low">Lowest Amount</option>
                </select>
              </div>
            </div>

            {/* Advanced Analytics Section */}
            {showAdvancedStats && (
              <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Advanced Analytics</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">Donation Frequency</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">This Month</span>
                        <span className="font-semibold">2 donations</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Last Month</span>
                        <span className="font-semibold">1 donation</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Average/Month</span>
                        <span className="font-semibold">1.2 donations</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">Success Rate</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Successful</span>
                        <span className="font-semibold text-green-600">60%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Pending</span>
                        <span className="font-semibold text-yellow-600">40%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Failed</span>
                        <span className="font-semibold text-red-600">0%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-purple-800 mb-2">Peak Times</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Most Active</span>
                        <span className="font-semibold">Weekend</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Avg. Time</span>
                        <span className="font-semibold">2:30 PM</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Best Day</span>
                        <span className="font-semibold">Saturday</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Chart Section */}
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800">Donation Trend Analysis</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowChart(!showChart)}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 text-sm"
                  >
                    {showChart ? 'Hide' : 'Show'} Chart
                  </button>
                </div>
              </div>
              
              {showChart && (
                <div className="space-y-4">
                  <div className="h-48 flex items-end justify-between gap-3">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, i) => {
                      const amount = Math.round(Math.random() * 2000 + 500);
                      const percentage = (amount / 2500) * 100;
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2">
                          <div 
                            className={`w-full bg-gradient-to-t from-blue-500 to-blue-300 rounded-t-lg relative group cursor-pointer transition-all duration-700 hover:from-blue-600 hover:to-blue-400 ${
                              chartAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                            }`}
                            style={{ 
                              height: chartAnimating ? `${percentage}%` : '0%',
                              transitionDelay: `${i * 100}ms`
                            }}
                          >
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                              ₹{amount.toLocaleString()}
                            </div>
                            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity rounded-t-lg"></div>
                          </div>
                          <span className={`text-xs text-gray-600 font-medium transition-all duration-500 ${
                            chartAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                          }`} style={{ transitionDelay: `${i * 100 + 600}ms` }}>
                            {month}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <span className="text-gray-600">Highest Month:</span>
                      <span className="font-semibold text-blue-800 ml-2">March (₹2,450)</span>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <span className="text-gray-600">Growth:</span>
                      <span className="font-semibold text-green-800 ml-2">+15.3%</span>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <span className="text-gray-600">Total This Year:</span>
                      <span className="font-semibold text-purple-800 ml-2">₹12,750</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Enhanced Donation History */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Donation History</h3>
                  <p className="text-sm text-gray-500">{filteredDonations.length} of {donations.length} transactions shown</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowChart(!showChart)}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 text-sm"
                  >
                    <FaChartLine className="inline mr-1" />
                    Analytics
                  </button>
                </div>
              </div>

              {filteredDonations.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">💝</span>
                  </div>
                  <p className="text-gray-500 text-lg">No donations found</p>
                  <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredDonations.map((d, index) => (
                    <div 
                      key={d.id} 
                      className={`border rounded-xl p-4 transition-all duration-500 hover:shadow-xl hover:scale-[1.02] cursor-pointer ${
                        index === 0 ? 'border-blue-200 bg-blue-50' : 'border-gray-200'
                      } ${animateStats ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'}`}
                      style={{ transitionDelay: `${index * 150}ms` }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold transition-all duration-300 hover:scale-110 ${
                            d.paymentStatus === 'Success' ? 'bg-green-500 hover:bg-green-600' : 'bg-yellow-500 hover:bg-yellow-600'
                          }`}>
                            <span className={`transition-transform duration-300 ${animateStats ? 'scale-100' : 'scale-0'}`} style={{ transitionDelay: `${index * 150 + 300}ms` }}>
                              {d.paymentStatus === 'Success' ? '✓' : '⏳'}
                            </span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-lg font-bold text-gray-800 transition-all duration-500 ${
                                animateStats ? 'scale-100' : 'scale-0'
                              }`} style={{ transitionDelay: `${index * 150 + 400}ms` }}>
                                ₹{d.amount.toLocaleString()}
                              </span>
                              {index === 0 && (
                                <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full animate-pulse">
                                  Latest
                                </span>
                              )}
                              {d.amount >= 1000 && (
                                <span className="text-xs bg-purple-500 text-white px-2 py-1 rounded-full hover:scale-110 transition-transform">
                                  Major
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-gray-600">
                              {new Date(d.createdAt).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </div>
                            <div className="text-xs text-gray-500 font-mono mt-1">{d.transactionId}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 ${
                            d.paymentStatus === 'Success' 
                              ? 'bg-green-100 text-green-800 border border-green-200 hover:bg-green-200' 
                              : 'bg-yellow-100 text-yellow-800 border border-yellow-200 hover:bg-yellow-200'
                          }`}>
                            {d.paymentStatus}
                          </div>
                          <button
                            onClick={() => downloadReceipt(d)}
                            className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-300 hover:scale-110 hover:rotate-12"
                            title="Download Receipt"
                          >
                            <FaReceipt className="text-gray-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;