import React, { useState, useEffect } from 'react';
import { FaSearch, FaFilter, FaDownload, FaChartLine, FaCalendarAlt, FaTrophy, FaHeart } from 'react-icons/fa';

const AdvancedDonationHistory = () => {
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showChart, setShowChart] = useState(false);

  useEffect(() => {
    fetchDonations();
  }, [currentPage, statusFilter, dateFilter]);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        ...(statusFilter !== 'all' && { status: statusFilter })
      });

      const response = await fetch(`/api/donations/my-donations?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      
      if (data.success) {
        setDonations(data.donations);
        setStats(data.statistics);
      }
    } catch (error) {
      console.error('Error fetching donations:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const csv = [
      ['Date', 'Amount', 'Transaction ID', 'Status', 'Payment Method'],
      ...donations.map(d => [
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
    a.download = 'donation-history.csv';
    a.click();
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Success': return <FaHeart className="text-green-600" />;
      case 'Pending': return <FaCalendarAlt className="text-yellow-600" />;
      default: return null;
    }
  };

  const getAchievementBadge = (amount) => {
    if (amount >= 10000) return { text: 'Gold Donor', color: 'bg-yellow-100 text-yellow-800' };
    if (amount >= 5000) return { text: 'Silver Donor', color: 'bg-gray-100 text-gray-800' };
    if (amount >= 1000) return { text: 'Bronze Donor', color: 'bg-orange-100 text-orange-800' };
    return null;
  };

  const filteredDonations = donations.filter(donation =>
    donation.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donation.amount.toString().includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Achievement Badge */}
      {getAchievementBadge(stats.totalAmount) && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${getAchievementBadge(stats.totalAmount).color}`}>
          <FaTrophy className="text-2xl" />
          <div>
            <h3 className="font-bold">{getAchievementBadge(stats.totalAmount).text}</h3>
            <p className="text-sm">Thank you for your generous support!</p>
          </div>
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 rounded-lg text-white">
          <h4 className="text-sm opacity-90">Total Donated</h4>
          <p className="text-2xl font-bold">₹{stats.totalAmount?.toLocaleString() || 0}</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 rounded-lg text-white">
          <h4 className="text-sm opacity-90">Donations Count</h4>
          <p className="text-2xl font-bold">{stats.totalDonations || 0}</p>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 rounded-lg text-white">
          <h4 className="text-sm opacity-90">Average Donation</h4>
          <p className="text-2xl font-bold">₹{Math.round(stats.averageDonation || 0).toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 rounded-lg text-white">
          <h4 className="text-sm opacity-90">Impact Score</h4>
          <p className="text-2xl font-bold">{Math.min(100, Math.round((stats.totalAmount || 0) / 100))}%</p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          <h3 className="text-xl font-semibold">Donation History</h3>
          
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search donations..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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

            <button
              onClick={() => setShowChart(!showChart)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <FaChartLine />
              {showChart ? 'Hide Chart' : 'Show Chart'}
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

        {/* Chart View */}
        {showChart && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-3">Donation Trend</h4>
            <div className="h-40 flex items-end justify-between gap-2">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="flex-1 bg-blue-500 rounded-t" style={{ height: `${Math.random() * 100 + 20}%` }}>
                  <div className="text-xs text-white text-center p-1">Month {i + 1}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Donations Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Amount</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Transaction ID</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonations.map((donation) => (
                <tr key={donation.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    {new Date(donation.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3 px-4 font-semibold text-gray-800">
                    ₹{donation.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm text-gray-600 font-mono">
                      {donation.transactionId || 'N/A'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(donation.paymentStatus)}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        donation.paymentStatus === 'Success' ? 'bg-green-100 text-green-800' :
                        donation.paymentStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {donation.paymentStatus}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <button className="text-blue-600 hover:text-blue-800 text-sm">
                      Download Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredDonations.length === 0 && (
          <div className="text-center py-8">
            <FaHeart className="text-4xl text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No donations found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedDonationHistory;
