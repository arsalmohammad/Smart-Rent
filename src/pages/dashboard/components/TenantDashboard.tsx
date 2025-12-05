import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import DashboardLayout from './DashboardLayout';

const supabase = createClient(
  import.meta.env.VITE_PUBLIC_SUPABASE_URL,
  import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
);

export default function TenantDashboard({ user }: { user: any }) {
  const [activeTab, setActiveTab] = useState<'browse' | 'bookings' | 'maintenance' | 'reviews'>('browse');
  const [properties, setProperties] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [maintenanceImages, setMaintenanceImages] = useState<string[]>([]);
  // Unified maintenance form state – used for both the “Submit Maintenance Request” tab
  // and the “Report Issue” modal. Includes optional fields needed by each context.
  const [maintenanceForm, setMaintenanceForm] = useState({
    property_id: '',
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    category: 'plumbing' as 'plumbing' | 'electrical' | 'hvac' | 'appliance' | 'structural' | 'other',
    images: [] as string[],
  });

  // Search & filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    bathrooms: '',
    propertyType: 'all',
    minSquareFeet: '',
    maxSquareFeet: '',
    city: '',
    state: '',
    amenities: [] as string[],
  });

  const [showReviewModal, setShowReviewModal] = useState(false);
  // State for the booking that the tenant is currently reviewing
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [selectedBookingForMaintenance, setSelectedBookingForMaintenance] = useState<any>(null);
  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const propertyTypes = ['all', 'apartment', 'house', 'condo', 'townhouse', 'studio'];
  const commonAmenities = [
    'Parking',
    'Gym',
    'Pool',
    'Laundry',
    'Pet Friendly',
    'Balcony',
    'Air Conditioning',
    'Heating',
    'Dishwasher',
    'Furnished',
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      // Fetch data
      const { data: propertiesData } = await supabase
        .from('properties')
        .select('*, users!properties_landlord_id_fkey(full_name, email, phone)')
        .eq('available', true)
        .order('created_at', { ascending: false });

      const { data: bookingsData } = await supabase
        .from('bookings')
        .select('*, properties(name, address, price), users!bookings_landlord_id_fkey(full_name, phone)')
        .eq('tenant_id', user.id)
        .order('created_at', { ascending: false });

      const { data: maintenanceData } = await supabase
        .from('maintenance_requests')
        .select('*, properties(name, address)')
        .eq('tenant_id', user.id)
        .order('created_at', { ascending: false });

      const { data: reviewsData } = await supabase
        .from('reviews')
        .select('*, properties(name, address), users!reviews_landlord_id_fkey(full_name)')
        .eq('tenant_id', user.id)
        .order('created_at', { ascending: false });

      setProperties(propertiesData || []);
      setBookings(bookingsData || []);
      setMaintenanceRequests(maintenanceData || []);
      setReviews(reviewsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookProperty = async (propertyId: string, landlordId: string, price: number) => {
    try {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);

      const { data: booking, error } = await supabase.from('bookings').insert({
        tenant_id: user.id,
        landlord_id: landlordId,
        property_id: propertyId,
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        total_price: price,
        status: 'pending',
      }).select().single();

      if (error) throw error;

      // Send email notification
      await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          type: 'booking_created',
          bookingId: booking.id,
        }),
      });

      alert('Booking request submitted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error booking property:', error);
      alert('Failed to book property');
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', bookingId);
      
      // Send email notification
      await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          type: 'booking_cancelled',
          bookingId: bookingId,
        }),
      });

      fetchData();
    } catch (error) {
      console.error('Error cancelling booking:', error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    setUploadingImages(true);

    try {
      const uploadedUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${i}.${fileExt}`;

        const { data, error } = await supabase.storage
          .from('maintenance-images')
          .upload(fileName, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('maintenance-images')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      }

      const newImages = [...maintenanceImages, ...uploadedUrls];
      setMaintenanceImages(newImages);
      setMaintenanceForm({ ...maintenanceForm, images: newImages });
    } catch (error) {
      console.error('Error uploading images:', error);
      alert('Failed to upload images. Please try again.');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImage = async (imageUrl: string) => {
    try {
      const urlParts = imageUrl.split('/maintenance-images/');
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from('maintenance-images').remove([filePath]);
      }

      const updated = maintenanceImages.filter((img) => img !== imageUrl);
      setMaintenanceImages(updated);
      setMaintenanceForm({ ...maintenanceForm, images: updated });
    } catch (error) {
      console.error('Error removing image:', error);
    }
  };

  const handleMaintenanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: request, error } = await supabase
        .from('maintenance_requests')
        .insert([
          {
            tenant_id: user.id,
            property_id: maintenanceForm.property_id,
            title: maintenanceForm.title,
            description: maintenanceForm.description,
            priority: maintenanceForm.priority,
            images: maintenanceImages,
            status: 'pending',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      // Send email notification
      await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          type: 'maintenance_created',
          maintenanceId: request.id,
        }),
      });

      setShowMaintenanceForm(false);
      setMaintenanceImages([]);
      setMaintenanceForm({
        property_id: '',
        title: '',
        description: '',
        priority: 'medium',
        category: 'plumbing',
        images: [],
      });

      fetchData();
    } catch (error) {
      console.error('Error submitting maintenance request:', error);
      alert('Failed to submit maintenance request. Please try again.');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !selectedBooking) return;

      const { data: review, error } = await supabase
        .from('reviews')
        .insert({
          tenant_id: user.id,
          landlord_id: selectedBooking.landlord_id,
          property_id: selectedBooking.property_id,
          booking_id: selectedBooking.id,
          rating: parseInt(formData.get('rating') as string),
          comment: formData.get('comment') as string,
        })
        .select()
        .single();

      if (error) throw error;

      // Send email notification
      await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          type: 'review_created',
          reviewId: review.id,
        }),
      });

      alert('Review submitted successfully!');
      setShowReviewModal(false);
      setSelectedBooking(null);
      fetchData();
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review');
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
      const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
      if (error) throw error;

      alert('Review deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  const canReview = (booking: any) => {
    if (booking.status !== 'completed') return false;
    const hasReview = reviews.some((r) => r.booking_id === booking.id);
    return !hasReview;
  };

  const toggleAmenity = (amenity: string) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const clearFilters = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: '',
      propertyType: 'all',
      minSquareFeet: '',
      maxSquareFeet: '',
      city: '',
      state: '',
      amenities: [],
    });
    setSearchTerm('');
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.minPrice) count++;
    if (filters.maxPrice) count++;
    if (filters.bedrooms) count++;
    if (filters.bathrooms) count++;
    if (filters.propertyType !== 'all') count++;
    if (filters.minSquareFeet) count++;
    if (filters.maxSquareFeet) count++;
    if (filters.city) count++;
    if (filters.state) count++;
    if (filters.amenities.length) count++;
    return count;
  };

  const filteredProperties = properties.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchTerm.toLowerCase());

    if (searchTerm && !matchesSearch) return false;
    if (filters.minPrice && p.price < parseFloat(filters.minPrice)) return false;
    if (filters.maxPrice && p.price > parseFloat(filters.maxPrice)) return false;
    if (filters.bedrooms && p.bedrooms < parseInt(filters.bedrooms)) return false;
    if (filters.bathrooms && p.bathrooms < parseFloat(filters.bathrooms)) return false;
    if (filters.propertyType !== 'all' && p.property_type !== filters.propertyType) return false;
    if (filters.minSquareFeet && p.square_feet < parseInt(filters.minSquareFeet)) return false;
    if (filters.maxSquareFeet && p.square_feet > parseInt(filters.maxSquareFeet)) return false;
    if (filters.city && !p.city?.toLowerCase().includes(filters.city.toLowerCase())) return false;
    if (filters.state && !p.state?.toLowerCase().includes(filters.state.toLowerCase())) return false;
    if (filters.amenities.length) {
      const propertyAmenities = p.amenities || [];
      const hasAll = filters.amenities.every((am) =>
        propertyAmenities.some((pa: string) => pa.toLowerCase() === am.toLowerCase())
      );
      if (!hasAll) return false;
    }
    return true;
  });

  const handleReportIssue = (booking: any) => {
    setSelectedBookingForMaintenance(booking);
    // Reset only the fields used in the report modal; keep property_id unchanged for the other form
    setMaintenanceForm({
      ...maintenanceForm,
      title: '',
      description: '',
      priority: 'medium',
      category: 'plumbing',
    });
    setShowMaintenanceModal(true);
  };

  const submitMaintenanceRequest = async () => {
    if (!maintenanceForm.title.trim() || !maintenanceForm.description.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);

      // Insert maintenance request
      const { error: maintenanceError } = await supabase
        .from('maintenance_requests')
        .insert({
          booking_id: selectedBookingForMaintenance.id,
          property_id: selectedBookingForMaintenance.property_id,
          tenant_id: selectedBookingForMaintenance.tenant_id,
          landlord_id: selectedBookingForMaintenance.properties.landlord_id,
          title: maintenanceForm.title,
          description: maintenanceForm.description,
          priority: maintenanceForm.priority,
          category: maintenanceForm.category,
          status: 'pending',
        });

      if (maintenanceError) throw maintenanceError;

      // Create notification for landlord
      const { error: notificationError } = await supabase
        .from('notifications')
        .insert({
          user_id: selectedBookingForMaintenance.properties.landlord_id,
          title: 'New Maintenance Request',
          message: `${maintenanceForm.title} - ${selectedBookingForMaintenance.properties.title}`,
          type: 'maintenance',
          related_id: selectedBookingForMaintenance.id,
        });

      if (notificationError) throw notificationError;

      // Send email notification to landlord
      await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/send-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          to: selectedBookingForMaintenance.properties.users.email,
          subject: 'New Maintenance Request',
          html: `
            <h2>New Maintenance Request</h2>
            <p><strong>Property:</strong> ${selectedBookingForMaintenance.properties.title}</p>
            <p><strong>Issue:</strong> ${maintenanceForm.title}</p>
            <p><strong>Priority:</strong> ${maintenanceForm.priority}</p>
            <p><strong>Category:</strong> ${maintenanceForm.category}</p>
            <p><strong>Description:</strong> ${maintenanceForm.description}</p>
            <p>Please log in to your dashboard to view and respond to this request.</p>
          `,
        }),
      });

      // Show success modal
      const successModal = document.createElement('div');
      successModal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
      successModal.innerHTML = `
        <div class="bg-white rounded-2xl p-8 max-w-md mx-4 text-center">
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="ri-check-line text-3xl text-green-600"></i>
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h3>
          <p class="text-gray-600 mb-6">Your maintenance request has been sent to the landlord.</p>
          <button onclick="this.parentElement.parentElement.remove()" class="px-8 py-3 bg-teal-500 text-white font-semibold rounded-full hover:bg-teal-600 transition-colors whitespace-nowrap cursor-pointer">
            OK
          </button>
        </div>
      `;
      document.body.appendChild(successModal);

      setTimeout(() => {
        successModal.remove();
      }, 2000);

      setShowMaintenanceModal(false);
      setSelectedBookingForMaintenance(null);
      fetchBookings();

    } catch (error) {
      console.error('Error submitting maintenance request:', error);
      alert('Failed to submit maintenance request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    // Helper to refresh only bookings (used after report issue)
    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('*, properties(name, address, price), users!bookings_landlord_id_fkey(full_name, phone)')
      .eq('tenant_id', user.id)
      .order('created_at', { ascending: false });
    setBookings(bookingsData || []);
  };

  const openLightbox = (images: string[], startIndex: number = 0) => {
    setLightboxImages(images);
    setCurrentImageIndex(startIndex);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    setLightboxImages([]);
    setCurrentImageIndex(0);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % lightboxImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + lightboxImages.length) % lightboxImages.length);
  };

  return (
    <DashboardLayout user={user} role="tenant">
      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto">
        <button
          onClick={() => setActiveTab('browse')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === 'browse' ? 'bg-teal-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          Browse Properties
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === 'bookings' ? 'bg-teal-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          My Bookings
        </button>
        <button
          onClick={() => setActiveTab('maintenance')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === 'maintenance' ? 'bg-teal-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          Maintenance
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === 'reviews' ? 'bg-teal-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          My Reviews
        </button>
      </div>

      {/* Browse Properties Tab */}
      {activeTab === 'browse' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Available Properties</h2>
            <div className="flex gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:flex-initial">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Search properties..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full md:w-64 pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer flex items-center gap-2"
              >
                <i className="ri-filter-3-line"></i>
                Filters
                {getActiveFilterCount() > 0 && (
                  <span className="bg-teal-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {getActiveFilterCount()}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-800">Filter Properties</h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-teal-600 hover:text-teal-700 font-medium cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* Bedrooms */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Min Bedrooms</label>
                  <input
                    type="number"
                    placeholder="Any"
                    value={filters.bedrooms}
                    onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                {/* Bathrooms */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Min Bathrooms</label>
                  <input
                    type="number"
                    placeholder="Any"
                    value={filters.bathrooms}
                    onChange={(e) => setFilters({ ...filters, bathrooms: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                {/* Property Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
                  <select
                    value={filters.propertyType}
                    onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm cursor-pointer"
                  >
                    {propertyTypes.map((type) => (
                      <option key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Square Feet */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Square Feet</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minSquareFeet}
                      onChange={(e) => setFilters({ ...filters, minSquareFeet: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxSquareFeet}
                      onChange={(e) => setFilters({ ...filters, maxSquareFeet: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* City */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <input
                    type="text"
                    placeholder="Enter city"
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                {/* State */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                  <input
                    type="text"
                    placeholder="Enter state"
                    value={filters.state}
                    onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Amenities */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-3">Amenities</label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {commonAmenities.map((amenity) => (
                    <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.amenities.includes(amenity)}
                        onChange={() => toggleAmenity(amenity)}
                        className="w-4 h-4 text-teal-500 border-gray-300 rounded focus:ring-teal-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-700">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <i className="ri-home-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No properties found</p>
              <p className="text-gray-400 mt-2">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProperties.map((property) => (
                <div key={property.id} className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow">
                  <div className="h-48 w-full bg-gray-200 relative cursor-pointer" onClick={() => property.images?.length > 0 && openLightbox(property.images, 0)}>
                    <img
                      src={property.images?.[0] || `https://readdy.ai/api/search-image?query=modern%20residential%20property%20exterior&width=400&height=300&seq=${property.id}&orientation=landscape`}
                      alt={property.name}
                      className="w-full h-full object-cover object-top"
                    />
                    {property.images && property.images.length > 1 && (
                      <div className="absolute bottom-3 right-3 bg-black/70 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                        <i className="ri-image-line"></i>
                        {property.images.length} photos
                      </div>
                    )}
                    <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${
                      property.status === 'sold' ? 'bg-red-100 text-red-700' :
                      property.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {property.status === 'sold' ? 'Sold' : property.available ? 'Available' : 'Unavailable'}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{property.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{property.address}</p>
                    <p className="text-xs text-gray-500 mb-4">{property.city}, {property.state}</p>
                    
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-bold text-teal-600">${property.price}/mo</span>
                      <span className="text-sm text-gray-600 capitalize">{property.property_type}</span>
                    </div>

                    <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <i className="ri-hotel-bed-line"></i>
                        <span>{property.bedrooms} bed</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <i className="ri-drop-line"></i>
                        <span>{property.bathrooms} bath</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <i className="ri-ruler-line"></i>
                        <span>{property.square_feet} sqft</span>
                      </div>
                    </div>

                    {property.amenities && property.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {property.amenities.slice(0, 3).map((amenity: string, idx: number) => (
                          <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {amenity}
                          </span>
                        ))}
                        {property.amenities.length > 3 && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            +{property.amenities.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {property.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{property.description}</p>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="text-xs text-gray-500">
                        <i className="ri-user-line mr-1"></i>
                        {property.users?.full_name || 'Landlord'}
                      </div>
                      {property.status === 'sold' ? (
                        <button
                          disabled
                          className="px-4 py-2 bg-gray-300 text-gray-500 rounded-lg font-medium text-sm whitespace-nowrap cursor-not-allowed"
                        >
                          <i className="ri-close-circle-line mr-1"></i>
                          Sold
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBookProperty(property.id, property.landlord_id, property.price)}
                          className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium text-sm whitespace-nowrap cursor-pointer"
                        >
                          <i className="ri-calendar-check-line mr-1"></i>
                          Book Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">My Bookings</h2>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : bookings.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <i className="ri-calendar-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No bookings yet</p>
              <p className="text-gray-400 mt-2">Browse properties to make your first booking</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {bookings.map((booking) => (
                <div key={booking.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-1">{booking.properties?.name}</h3>
                          <p className="text-sm text-gray-600">{booking.properties?.address}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          booking.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Start Date</p>
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(booking.start_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">End Date</p>
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(booking.end_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Monthly Rent</p>
                          <p className="text-sm font-medium text-teal-600">
                            ${booking.properties?.price}/mo
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Total Price</p>
                          <p className="text-sm font-medium text-gray-900">
                            ${booking.total_price}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                        <i className="ri-user-line"></i>
                        <span>Landlord: {booking.users?.full_name}</span>
                        {booking.users?.phone && (
                          <>
                            <span className="text-gray-300">|</span>
                            <i className="ri-phone-line"></i>
                            <span>{booking.users.phone}</span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {booking.status === 'pending' && (
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm whitespace-nowrap cursor-pointer"
                          >
                            <i className="ri-close-line mr-1"></i>
                            Cancel Booking
                          </button>
                        )}
                        
                        {(booking.status === 'confirmed' || booking.status === 'completed') && (
                          <button
                            onClick={() => handleReportIssue(booking)}
                            className="px-4 py-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors font-medium text-sm whitespace-nowrap cursor-pointer"
                          >
                            <i className="ri-tools-line mr-1"></i>
                            Report Issue
                          </button>
                        )}

                        {booking.status === 'completed' && canReview(booking) && (
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowReviewModal(true);
                            }}
                            className="px-4 py-2 bg-teal-50 text-teal-600 rounded-lg hover:bg-teal-100 transition-colors font-medium text-sm whitespace-nowrap cursor-pointer"
                          >
                            <i className="ri-star-line mr-1"></i>
                            Write Review
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Maintenance Tab */}
      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Maintenance Requests</h2>
            <button
              onClick={() => setShowMaintenanceForm(!showMaintenanceForm)}
              className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium text-sm whitespace-nowrap cursor-pointer"
            >
              <i className="ri-add-line mr-1"></i>
              New Request
            </button>
          </div>

          {showMaintenanceForm && (
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Submit Maintenance Request</h3>
              <form onSubmit={handleMaintenanceSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Property</label>
                  <select
                    value={maintenanceForm.property_id}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, property_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
                    required
                  >
                    <option value="">Select a property</option>
                    {bookings
                      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
                      .map((booking) => (
                        <option key={booking.id} value={booking.property_id}>
                          {booking.properties?.name} - {booking.properties?.address}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                  <input
                    type="text"
                    value={maintenanceForm.title}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Brief description of the issue"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={maintenanceForm.description}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    rows={4}
                    placeholder="Detailed description of the maintenance issue"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={maintenanceForm.priority}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, priority: e.target.value as any })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Images (Optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
                    disabled={uploadingImages}
                  />
                  {uploadingImages && (
                    <p className="text-sm text-gray-500 mt-2">Uploading images...</p>
                  )}
                  {maintenanceImages.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {maintenanceImages.map((img, idx) => (
                        <div key={idx} className="relative group">
                          <img src={img} alt={`Upload ${idx + 1}`} className="w-full h-20 object-cover rounded-lg" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(img)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          >
                            <i className="ri-close-line text-xs"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    Submit Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMaintenanceForm(false);
                      setMaintenanceImages([]);
                      setMaintenanceForm({
                        property_id: '',
                        title: '',
                        description: '',
                        priority: 'medium',
                        category: 'plumbing',
                        images: [],
                      });
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : maintenanceRequests.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <i className="ri-tools-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No maintenance requests</p>
              <p className="text-gray-400 mt-2">Submit a request if you need any repairs</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {maintenanceRequests.map((request) => (
                <div key={request.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{request.title}</h3>
                      <p className="text-sm text-gray-600">{request.properties?.name}</p>
                      <p className="text-xs text-gray-500">{request.properties?.address}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      request.status === 'completed' ? 'bg-green-100 text-green-700' :
                      request.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {request.status === 'in_progress' ? 'In Progress' : request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </div>

                  <p className="text-sm text-gray-700 mb-4">{request.description}</p>

                  <div className="flex items-center gap-4 mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      request.priority === 'high' ? 'bg-red-100 text-red-700' :
                      request.priority === 'medium' ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {request.priority.charAt(0).toUpperCase() + request.priority.slice(1)} Priority
                    </span>
                    <span className="text-xs text-gray-500">
                      Submitted {new Date(request.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {request.images && request.images.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {request.images.map((img: string, idx: number) => (
                        <img
                          key={idx}
                          src={img}
                          alt={`Issue ${idx + 1}`}
                          className="w-full h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => openLightbox(request.images, idx)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Reviews Tab */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">My Reviews</h2>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <i className="ri-star-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No reviews yet</p>
              <p className="text-gray-400 mt-2">Complete a booking to leave your first review</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{review.properties?.name}</h3>
                      <p className="text-sm text-gray-600">{review.properties?.address}</p>
                      <p className="text-xs text-gray-500 mt-1">Landlord: {review.users?.full_name}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      className="text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                      title="Delete review"
                    >
                      <i className="ri-delete-bin-line text-lg"></i>
                    </button>
                  </div>

                  <div className="flex items-center gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <i
                        key={star}
                        className={`${
                          star <= review.rating ? 'ri-star-fill text-yellow-400' : 'ri-star-line text-gray-300'
                        } text-lg`}
                      ></i>
                    ))}
                    <span className="ml-2 text-sm font-medium text-gray-700">{review.rating}/5</span>
                  </div>

                  <p className="text-sm text-gray-700 mb-3">{review.comment}</p>

                  <p className="text-xs text-gray-500">
                    Posted {new Date(review.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Write a Review</h3>
            <p className="text-sm text-gray-600 mb-6">{selectedBooking.properties?.name}</p>
            
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <select
                  name="rating"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
                  required
                >
                  <option value="">Select rating</option>
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Very Good</option>
                  <option value="3">3 - Good</option>
                  <option value="2">2 - Fair</option>
                  <option value="1">1 - Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
                <textarea
                  name="comment"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  rows={4}
                  placeholder="Share your experience..."
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Submit Review
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReviewModal(false);
                    setSelectedBooking(null);
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Maintenance Report Modal */}
      {showMaintenanceModal && selectedBookingForMaintenance && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Report Maintenance Issue</h3>
            <p className="text-sm text-gray-600 mb-6">{selectedBookingForMaintenance.properties?.name}</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Issue Title</label>
                <input
                  type="text"
                  value={maintenanceForm.title}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Brief description"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={maintenanceForm.category}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, category: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
                >
                  <option value="plumbing">Plumbing</option>
                  <option value="electrical">Electrical</option>
                  <option value="hvac">HVAC</option>
                  <option value="appliance">Appliance</option>
                  <option value="structural">Structural</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  value={maintenanceForm.priority}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, priority: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={maintenanceForm.description}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  rows={4}
                  placeholder="Detailed description of the issue"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={submitMaintenanceRequest}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting...' : 'Submit Request'}
                </button>
                <button
                  onClick={() => {
                    setShowMaintenanceModal(false);
                    setSelectedBookingForMaintenance(null);
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300 transition-colors cursor-pointer"
          >
            <i className="ri-close-line"></i>
          </button>
          
          {lightboxImages.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 text-white text-4xl hover:text-gray-300 transition-colors cursor-pointer"
              >
                <i className="ri-arrow-left-s-line"></i>
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 text-white text-4xl hover:text-gray-300 transition-colors cursor-pointer"
              >
                <i className="ri-arrow-right-s-line"></i>
              </button>
            </>
          )}

          <img
            src={lightboxImages[currentImageIndex]}
            alt={`Image ${currentImageIndex + 1}`}
            className="max-w-full max-h-full object-contain"
          />

          {lightboxImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm">
              {currentImageIndex + 1} / {lightboxImages.length}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}