import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import DashboardLayout from './DashboardLayout';

const supabase = createClient(
  import.meta.env.VITE_PUBLIC_SUPABASE_URL,
  import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
);

export default function AdminDashboard({ user }: { user: any }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState<any[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch all users
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      console.log('Fetched users:', usersData);
      console.log('Users error:', usersError);

      // Fetch all properties
      const { data: propertiesData } = await supabase
        .from('properties')
        .select('*, landlord:users!properties_landlord_id_fkey(full_name)')
        .order('created_at', { ascending: false });

      // Fetch all bookings
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select('*, properties(name, address), tenant:users!bookings_tenant_id_fkey(full_name), landlord:users!bookings_landlord_id_fkey(full_name)')
        .order('created_at', { ascending: false });

      // Fetch all maintenance requests
      const { data: maintenanceData } = await supabase
        .from('maintenance_requests')
        .select('*, properties(name, address), tenant:users!maintenance_requests_tenant_id_fkey(full_name)')
        .order('created_at', { ascending: false });

      // Fetch all reviews
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select(`
          *,
          properties(name, address),
          tenant:users!reviews_tenant_id_fkey(full_name),
          landlord:users!reviews_landlord_id_fkey(full_name)
        `)
        .order('created_at', { ascending: false });

      setUsers(usersData || []);
      setProperties(propertiesData || []);
      setBookings(bookingsData || []);
      setMaintenanceRequests(maintenanceData || []);
      setReviews(reviewsData || []);
      
      console.log('Users state set to:', usersData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    
    try {
      const { error } = await supabase
        .from('users')
        .update({ status: newStatus })
        .eq('id', userId);

      if (error) throw error;

      alert(`User ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully!`);
      fetchData();
    } catch (error) {
      console.error('Error updating user status:', error);
      alert('Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This will also delete all their associated data.')) return;
    
    try {
      const { error } = await supabase.from('users').delete().eq('id', userId);
      if (error) throw error;
      
      alert('User deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  const handleTogglePropertyStatus = async (propertyId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'available' ? 'unavailable' : 'available';
    
    try {
      const { error } = await supabase
        .from('properties')
        .update({ status: newStatus })
        .eq('id', propertyId);

      if (error) throw error;

      alert(`Property marked as ${newStatus}!`);
      fetchData();
    } catch (error) {
      console.error('Error updating property:', error);
      alert('Failed to update property');
    }
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm('Are you sure you want to delete this property? This will also delete all associated bookings.')) return;
    
    try {
      const { error } = await supabase.from('properties').delete().eq('id', propertyId);
      if (error) throw error;
      
      alert('Property deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting property:', error);
      alert('Failed to delete property');
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', bookingId);

      if (error) throw error;

      alert(`Booking status updated to ${newStatus}!`);
      fetchData();
    } catch (error) {
      console.error('Error updating booking:', error);
      alert('Failed to update booking');
    }
  };

  const handleDeleteBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to delete this booking?')) return;
    
    try {
      const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
      if (error) throw error;
      
      alert('Booking deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting booking:', error);
      alert('Failed to delete booking');
    }
  };

  const handleUpdateMaintenanceStatus = async (requestId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('maintenance_requests')
        .update({ status: newStatus })
        .eq('id', requestId);

      if (error) throw error;

      alert(`Maintenance request marked as ${newStatus}!`);
      fetchData();
    } catch (error) {
      console.error('Error updating maintenance request:', error);
      alert('Failed to update maintenance request');
    }
  };

  const handleDeleteMaintenance = async (requestId: string) => {
    if (!confirm('Are you sure you want to delete this maintenance request?')) return;
    
    try {
      const { error } = await supabase.from('maintenance_requests').delete().eq('id', requestId);
      if (error) throw error;
      
      alert('Maintenance request deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting maintenance request:', error);
      alert('Failed to delete maintenance request');
    }
  };

  const handleToggleFlagReview = async (reviewId: string, currentFlag: boolean) => {
    try {
      const { error } = await supabase
        .from('reviews')
        .update({ is_flagged: !currentFlag })
        .eq('id', reviewId);

      if (error) throw error;

      alert(`Review ${!currentFlag ? 'flagged' : 'unflagged'} successfully!`);
      fetchData();
    } catch (error) {
      console.error('Error toggling flag:', error);
      alert('Failed to update review');
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review? This action cannot be undone.')) return;

    try {
      const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId);

      if (error) throw error;

      alert('Review deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const filteredBookings = bookings.filter(b => {
    return statusFilter === 'all' || b.status === statusFilter;
  });

  const filteredMaintenance = maintenanceRequests.filter(m => {
    return statusFilter === 'all' || m.status === statusFilter;
  });

  const flaggedReviews = reviews.filter(r => r.is_flagged);

  const landlords = users.filter(u => u.role === 'landlord');
  const tenants = users.filter(u => u.role === 'tenant');

  console.log('Total users:', users.length);
  console.log('Landlords:', landlords.length, landlords);
  console.log('Tenants:', tenants.length, tenants);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <i className="ri-loader-4-line text-4xl text-teal-500 animate-spin"></i>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout user={user} role="admin">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Users</p>
              <p className="text-3xl font-bold text-gray-800">{users.length}</p>
              <p className="text-xs text-green-600 mt-1">
                {users.filter(u => u.status === 'active').length} active
              </p>
            </div>
            <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-line text-2xl text-slate-600"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Properties</p>
              <p className="text-3xl font-bold text-gray-800">{properties.length}</p>
              <p className="text-xs text-teal-600 mt-1">
                {properties.filter(p => p.status === 'available').length} available
              </p>
            </div>
            <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
              <i className="ri-home-4-line text-2xl text-teal-600"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Bookings</p>
              <p className="text-3xl font-bold text-gray-800">{bookings.length}</p>
              <p className="text-xs text-green-600 mt-1">
                {bookings.filter(b => b.status === 'confirmed').length} confirmed
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-calendar-check-line text-2xl text-green-600"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Maintenance</p>
              <p className="text-3xl font-bold text-gray-800">{maintenanceRequests.length}</p>
              <p className="text-xs text-orange-600 mt-1">
                {maintenanceRequests.filter(m => m.status === 'pending').length} pending
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-tools-line text-2xl text-orange-600"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Flagged Reviews</p>
              <p className="text-3xl font-bold text-gray-800">{flaggedReviews.length}</p>
              <p className="text-xs text-red-600 mt-1">
                Avg: {getAverageRating()} ★
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-flag-fill text-2xl text-red-600"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="ri-dashboard-line mr-2"></i>
          Overview
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'users'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="ri-user-settings-line mr-2"></i>
          All Users
        </button>
        <button
          onClick={() => setActiveTab('landlords')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'landlords'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="ri-building-line mr-2"></i>
          Landlords
        </button>
        <button
          onClick={() => setActiveTab('tenants')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'tenants'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="ri-user-3-line mr-2"></i>
          Tenants
        </button>
        <button
          onClick={() => setActiveTab('properties')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'properties'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="ri-home-gear-line mr-2"></i>
          Properties
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'bookings'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="ri-calendar-todo-line mr-2"></i>
          Bookings
        </button>
        <button
          onClick={() => setActiveTab('maintenance')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'maintenance'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="ri-tools-line mr-2"></i>
          Maintenance
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'reviews'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="ri-star-line mr-2"></i>
          Reviews
          {flaggedReviews.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
              {flaggedReviews.length}
            </span>
          )}
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* User Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Landlords</p>
                  <p className="text-3xl font-bold text-gray-800">{landlords.length}</p>
                  <p className="text-xs text-green-600 mt-1">
                    {landlords.filter(l => l.status === 'active').length} active
                  </p>
                </div>
                <div className="w-14 h-14 bg-slate-100 rounded-lg flex items-center justify-center">
                  <i className="ri-building-line text-3xl text-slate-600"></i>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('landlords')}
                className="w-full px-4 py-2 bg-slate-50 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                View All Landlords
              </button>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Tenants</p>
                  <p className="text-3xl font-bold text-gray-800">{tenants.length}</p>
                  <p className="text-xs text-green-600 mt-1">
                    {tenants.filter(t => t.status === 'active').length} active
                  </p>
                </div>
                <div className="w-14 h-14 bg-teal-100 rounded-lg flex items-center justify-center">
                  <i className="ri-user-3-line text-3xl text-teal-600"></i>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('tenants')}
                className="w-full px-4 py-2 bg-teal-50 text-teal-700 rounded-lg hover:bg-teal-100 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                View All Tenants
              </button>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">All Users</p>
                  <p className="text-3xl font-bold text-gray-800">{users.length}</p>
                  <p className="text-xs text-green-600 mt-1">
                    {users.filter(u => u.status === 'active').length} active
                  </p>
                </div>
                <div className="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="ri-team-line text-3xl text-green-600"></i>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('users')}
                className="w-full px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                View All Users
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              <i className="ri-alert-line text-red-500 mr-2"></i>
              Urgent Actions Required
            </h3>
            <div className="space-y-3">
              {flaggedReviews.length > 0 && (
                <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center space-x-3">
                    <i className="ri-flag-fill text-red-500 text-xl"></i>
                    <div>
                      <p className="font-semibold text-gray-900">{flaggedReviews.length} Flagged Reviews</p>
                      <p className="text-sm text-gray-600">Reviews need your attention</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    Review Now
                  </button>
                </div>
              )}
              
              {maintenanceRequests.filter(m => m.priority === 'urgent').length > 0 && (
                <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center space-x-3">
                    <i className="ri-error-warning-fill text-orange-500 text-xl"></i>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {maintenanceRequests.filter(m => m.priority === 'urgent').length} Urgent Maintenance
                      </p>
                      <p className="text-sm text-gray-600">Requires immediate attention</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('maintenance')}
                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
              )}

              {users.filter(u => u.status === 'inactive').length > 0 && (
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <i className="ri-user-unfollow-line text-gray-500 text-xl"></i>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {users.filter(u => u.status === 'inactive').length} Inactive Users
                      </p>
                      <p className="text-sm text-gray-600">Users currently deactivated</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('users')}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    Manage Users
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              <i className="ri-time-line mr-2"></i>
              Recent Activity
            </h3>
            <div className="space-y-4">
              {users.slice(0, 3).map((u) => (
                <div key={u.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                    <i className="ri-user-add-line text-teal-600"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">New user registered</p>
                    <p className="text-xs text-gray-600">{u.full_name} joined as a {u.role}</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(u.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
              {properties.slice(0, 2).map((p) => (
                <div key={p.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="ri-home-line text-green-600"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">New property listed</p>
                    <p className="text-xs text-gray-600">{p.name} added by {p.landlord?.full_name}</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
              <p className="text-gray-600 text-sm mt-1">Activate, deactivate, or remove users</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                />
              </div>
              <select 
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer"
              >
                <option value="all">All Roles</option>
                <option value="tenant">Tenant</option>
                <option value="landlord">Landlord</option>
                <option value="admin">Admin</option>
              </select>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">User</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Phone</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Joined</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-600 font-semibold">
                            {u.full_name?.charAt(0) || 'U'}
                          </div>
                          <span className="font-semibold text-gray-900">{u.full_name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                          u.role === 'landlord' ? 'text-slate-600 bg-slate-100' : 
                          u.role === 'admin' ? 'text-orange-600 bg-orange-50' :
                          'text-teal-600 bg-teal-50'
                        }`}>{u.role}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                          u.status === 'active' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
                        }`}>{u.status || 'active'}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{u.phone || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => handleToggleUserStatus(u.id, u.status || 'active')}
                            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                              u.status === 'active' 
                                ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                                : 'bg-green-100 text-green-600 hover:bg-green-200'
                            }`}
                            title={u.status === 'active' ? 'Deactivate' : 'Activate'}
                          >
                            <i className={`${u.status === 'active' ? 'ri-user-unfollow-line' : 'ri-user-follow-line'} mr-1`}></i>
                            {u.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(u.id)}
                            className="text-red-600 hover:text-red-700 cursor-pointer p-2"
                            title="Delete User"
                          >
                            <i className="ri-delete-bin-line text-lg"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Landlords Tab */}
      {activeTab === 'landlords' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Landlord Management</h2>
              <p className="text-gray-600 text-sm mt-1">Manage all property owners</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Search landlords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                />
              </div>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {landlords
              .filter(l => {
                const matchesSearch = l.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                     l.email?.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
                return matchesSearch && matchesStatus;
              })
              .map((landlord) => {
                const landlordProperties = properties.filter(p => p.landlord_id === landlord.id);
                const landlordBookings = bookings.filter(b => b.landlord_id === landlord.id);
                
                return (
                  <div key={landlord.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                          <span className="text-slate-600 font-bold text-lg">
                            {landlord.full_name?.charAt(0) || 'L'}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{landlord.full_name || 'Unknown'}</h3>
                          <p className="text-xs text-gray-500">{landlord.email}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                        landlord.status === 'active' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
                      }`}>
                        {landlord.status || 'active'}
                      </span>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Phone:</span>
                        <span className="font-medium text-gray-900">{landlord.phone || 'N/A'}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Properties:</span>
                        <span className="font-medium text-gray-900">{landlordProperties.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Bookings:</span>
                        <span className="font-medium text-gray-900">{landlordBookings.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Joined:</span>
                        <span className="font-medium text-gray-900">
                          {new Date(landlord.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-gray-200">
                      <button 
                        onClick={() => handleToggleUserStatus(landlord.id, landlord.status || 'active')}
                        className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                          landlord.status === 'active' 
                            ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                            : 'bg-green-100 text-green-600 hover:bg-green-200'
                        }`}
                      >
                        <i className={`${landlord.status === 'active' ? 'ri-user-unfollow-line' : 'ri-user-follow-line'} mr-1`}></i>
                        {landlord.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(landlord.id)}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-xs font-medium whitespace-nowrap cursor-pointer"
                        title="Delete Landlord"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Tenants Tab */}
      {activeTab === 'tenants' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Tenant Management</h2>
              <p className="text-gray-600 text-sm mt-1">Manage all property seekers</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Search tenants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                />
              </div>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tenants
              .filter(t => {
                const matchesSearch = t.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                     t.email?.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
                return matchesSearch && matchesStatus;
              })
              .map((tenant) => {
                const tenantBookings = bookings.filter(b => b.tenant_id === tenant.id);
                const tenantMaintenance = maintenanceRequests.filter(m => m.tenant_id === tenant.id);
                const tenantReviews = reviews.filter(r => r.tenant_id === tenant.id);
                
                return (
                  <div key={tenant.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                          <span className="text-teal-600 font-bold text-lg">
                            {tenant.full_name?.charAt(0) || 'T'}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{tenant.full_name || 'Unknown'}</h3>
                          <p className="text-xs text-gray-500">{tenant.email}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                        tenant.status === 'active' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
                      }`}>
                        {tenant.status || 'active'}
                      </span>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Phone:</span>
                        <span className="font-medium text-gray-900">{tenant.phone || 'N/A'}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Bookings:</span>
                        <span className="font-medium text-gray-900">{tenantBookings.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Maintenance:</span>
                        <span className="font-medium text-gray-900">{tenantMaintenance.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Reviews:</span>
                        <span className="font-medium text-gray-900">{tenantReviews.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Joined:</span>
                        <span className="font-medium text-gray-900">
                          {new Date(tenant.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-gray-200">
                      <button 
                        onClick={() => handleToggleUserStatus(tenant.id, tenant.status || 'active')}
                        className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                          tenant.status === 'active' 
                            ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                            : 'bg-green-100 text-green-600 hover:bg-green-200'
                        }`}
                      >
                        <i className={`${tenant.status === 'active' ? 'ri-user-unfollow-line' : 'ri-user-follow-line'} mr-1`}></i>
                        {tenant.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(tenant.id)}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-xs font-medium whitespace-nowrap cursor-pointer"
                        title="Delete Tenant"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Properties Tab */}
      {activeTab === 'properties' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Property Management</h2>
              <p className="text-gray-600 text-sm mt-1">Manage all properties globally</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Property</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Landlord</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Location</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Price</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {properties.map((property) => (
                    <tr key={property.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">{property.name}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{property.landlord?.full_name || 'Unknown'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{property.address}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">${property.price}/mo</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                          property.status === 'available' ? 'text-green-600 bg-green-50' : 
                          property.status === 'sold' ? 'text-red-600 bg-red-50' :
                          'text-gray-600 bg-gray-50'
                        }`}>{property.status}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => handleTogglePropertyStatus(property.id, property.status)}
                            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                              property.status === 'available' 
                                ? 'bg-orange-100 text-orange-600 hover:bg-orange-200' 
                                : 'bg-green-100 text-green-600 hover:bg-green-200'
                            }`}
                          >
                            <i className={`${property.status === 'available' ? 'ri-close-circle-line' : 'ri-checkbox-circle-line'} mr-1`}></i>
                            {property.status === 'available' ? 'Disable' : 'Enable'}
                          </button>
                          <button 
                            onClick={() => handleDeleteProperty(property.id)}
                            className="text-red-600 hover:text-red-700 cursor-pointer p-2"
                            title="Delete Property"
                          >
                            <i className="ri-delete-bin-line text-lg"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Booking Management</h2>
              <p className="text-gray-600 text-sm mt-1">Manage all bookings globally</p>
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Property</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tenant</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Landlord</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Dates</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Price</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">{booking.properties?.name || 'Unknown'}</div>
                        <div className="text-xs text-gray-500">{booking.properties?.address}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{booking.tenant?.full_name || 'Unknown'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{booking.landlord?.full_name || 'Unknown'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div>{new Date(booking.start_date).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-500">to {new Date(booking.end_date).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">${booking.total_price}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                          booking.status === 'confirmed' ? 'text-teal-600 bg-teal-50' :
                          booking.status === 'completed' ? 'text-green-600 bg-green-50' :
                          booking.status === 'pending' ? 'text-orange-600 bg-orange-50' :
                          'text-red-600 bg-red-50'
                        }`}>{booking.status}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          {booking.status === 'pending' && (
                            <button 
                              onClick={() => handleUpdateBookingStatus(booking.id, 'confirmed')}
                              className="px-3 py-1 bg-teal-100 text-teal-600 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer hover:bg-teal-200 transition-colors"
                            >
                              <i className="ri-checkbox-circle-line mr-1"></i>
                              Confirm
                            </button>
                          )}
                          {booking.status === 'confirmed' && (
                            <button 
                              onClick={() => handleUpdateBookingStatus(booking.id, 'completed')}
                              className="px-3 py-1 bg-green-100 text-green-600 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer hover:bg-green-200 transition-colors"
                            >
                              <i className="ri-check-double-line mr-1"></i>
                              Complete
                            </button>
                          )}
                          {(booking.status === 'pending' || booking.status === 'confirmed') && (
                            <button 
                              onClick={() => handleUpdateBookingStatus(booking.id, 'cancelled')}
                              className="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer hover:bg-red-200 transition-colors"
                            >
                              <i className="ri-close-circle-line mr-1"></i>
                              Cancel
                            </button>
                          )}
                          <button 
                            onClick={() => handleDeleteBooking(booking.id)}
                            className="text-red-600 hover:text-red-700 cursor-pointer p-2"
                            title="Delete Booking"
                          >
                            <i className="ri-delete-bin-line text-lg"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Tab */}
      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Maintenance Management</h2>
              <p className="text-gray-600 text-sm mt-1">Monitor and manage all maintenance requests</p>
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaintenance.map((request) => (
              <div key={request.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1">{request.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{request.properties?.name || 'Unknown Property'}</p>
                    <p className="text-xs text-gray-500">By {request.tenant?.full_name || 'Unknown'}</p>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                    request.priority === 'urgent' ? 'text-red-600 bg-red-50' :
                    request.priority === 'high' ? 'text-orange-600 bg-orange-50' :
                    request.priority === 'medium' ? 'text-yellow-600 bg-yellow-50' :
                    'text-gray-600 bg-gray-50'
                  }`}>{request.priority}</span>
                </div>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{request.description}</p>
                
                {request.image_url && (
                  <img 
                    src={request.image_url} 
                    alt="Issue" 
                    className="w-full h-32 object-cover rounded-lg mb-4"
                  />
                )}

                <div className="flex items-center justify-between mb-4">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                    request.status === 'completed' ? 'text-green-600 bg-green-50' :
                    request.status === 'in_progress' ? 'text-teal-600 bg-teal-50' :
                    'text-orange-600 bg-orange-50'
                  }`}>{request.status.replace('_', ' ')}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(request.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex gap-2">
                  {request.status === 'pending' && (
                    <button 
                      onClick={() => handleUpdateMaintenanceStatus(request.id, 'in_progress')}
                      className="flex-1 px-3 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-play-circle-line mr-1"></i>
                      Start
                    </button>
                  )}
                  {request.status === 'in_progress' && (
                    <button 
                      onClick={() => handleUpdateMaintenanceStatus(request.id, 'completed')}
                      className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-checkbox-circle-line mr-1"></i>
                      Complete
                    </button>
                  )}
                  <button 
                    onClick={() => handleDeleteMaintenance(request.id)}
                    className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
                    title="Delete Request"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Review Management</h2>
              <p className="text-gray-600 text-sm mt-1">Handle flagged reviews and moderate content</p>
            </div>
            <div className="flex gap-4">
              <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500">Total Reviews</p>
                <p className="text-xl font-bold text-gray-800">{reviews.length}</p>
              </div>
              <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-red-200">
                <p className="text-sm text-gray-500">Flagged</p>
                <p className="text-xl font-bold text-red-600">{flaggedReviews.length}</p>
              </div>
              <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500">Avg Rating</p>
                <p className="text-xl font-bold text-gray-800">{getAverageRating()} ★</p>
              </div>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center border border-gray-200">
              <i className="ri-star-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No reviews yet</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className={`bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border ${
                    review.is_flagged ? 'border-red-500 border-2' : 'border-gray-200'
                  }`}
                >
                  {review.is_flagged && (
                    <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 mb-4 flex items-center gap-2">
                      <i className="ri-flag-fill text-red-500"></i>
                      <span className="text-sm font-medium text-red-700">⚠️ Flagged for Review - Requires Admin Attention</span>
                    </div>
                  )}

                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-800">{review.properties?.name || 'Unknown Property'}</h3>
                      <p className="text-sm text-gray-500">{review.properties?.address || 'N/A'}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span>Tenant: {review.tenant?.full_name || 'Unknown'}</span>
                        <span>•</span>
                        <span>Landlord: {review.landlord?.full_name || 'Unknown'}</span>
                        <span>•</span>
                        <span>{new Date(review.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i
                          key={star}
                          className={`${
                            star <= review.rating ? 'ri-star-fill text-yellow-400' : 'ri-star-line text-gray-300'
                          } text-xl`}
                        ></i>
                      ))}
                      <span className="text-sm text-gray-600 ml-2">{review.rating}/5</span>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4">{review.comment}</p>

                  {review.landlord_reply && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-4 border-l-4 border-teal-500">
                      <p className="text-sm font-semibold text-gray-700 mb-2">
                        <i className="ri-reply-line mr-2"></i>
                        Landlord Reply:
                      </p>
                      <p className="text-gray-600">{review.landlord_reply}</p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleToggleFlagReview(review.id, review.is_flagged)}
                      className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        review.is_flagged
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-orange-500 text-white hover:bg-orange-600'
                      }`}
                    >
                      <i className={`${review.is_flagged ? 'ri-flag-line' : 'ri-flag-fill'} mr-2`}></i>
                      {review.is_flagged ? 'Unflag Review' : 'Flag Review'}
                    </button>
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-delete-bin-line mr-2"></i>
                      Delete Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
