import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import DashboardLayout from './DashboardLayout';

const supabase = createClient(
  import.meta.env.VITE_PUBLIC_SUPABASE_URL,
  import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
);

export default function LandlordDashboard({ user }: { user: any }) {
  const [activeTab, setActiveTab] = useState('properties');
  const [properties, setProperties] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<any>(null);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [propertyImages, setPropertyImages] = useState<string[]>([]);
  const [propertyForm, setPropertyForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    price: '',
    bedrooms: '',
    bathrooms: '',
    square_feet: '',
    property_type: 'apartment',
    description: '',
    amenities: [] as string[],
    images: [] as string[],
    available: true
  });

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      // Fetch landlord's properties
      const { data: propertiesData } = await supabase
        .from('properties')
        .select('*')
        .eq('landlord_id', user.id)
        .order('created_at', { ascending: false });

      // Fetch bookings for landlord's properties
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select('*, properties(name, address), users!bookings_tenant_id_fkey(full_name, email, phone)')
        .eq('landlord_id', user.id)
        .order('created_at', { ascending: false });

      // Fetch maintenance requests for landlord's properties
      const { data: maintenanceData } = await supabase
        .from('maintenance_requests')
        .select('*, properties(name, address), users!maintenance_requests_tenant_id_fkey(full_name, phone)')
        .eq('landlord_id', user.id)
        .order('created_at', { ascending: false });

      // Fetch reviews for landlord's properties
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select('*, properties(name, address), users!reviews_tenant_id_fkey(full_name)')
        .eq('landlord_id', user.id)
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

  const handleReplyToReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      if (!selectedReview) return;

      const { error } = await supabase
        .from('reviews')
        .update({
          landlord_reply: formData.get('reply') as string,
        })
        .eq('id', selectedReview.id);

      if (error) throw error;

      // Send email notification
      await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          type: 'review_reply',
          reviewId: selectedReview.id,
        }),
      });

      alert('Reply posted successfully!');
      setShowReplyModal(false);
      setSelectedReview(null);
      fetchData();
    } catch (error) {
      console.error('Error posting reply:', error);
      alert('Failed to post reply');
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', bookingId);

      if (error) throw error;

      // Send email notification
      await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          type: status === 'confirmed' ? 'booking_confirmed' : 'booking_cancelled',
          bookingId: bookingId,
        }),
      });

      fetchData();
    } catch (error) {
      console.error('Error updating booking:', error);
    }
  };

  const handleUpdateMaintenanceStatus = async (requestId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('maintenance_requests')
        .update({ status })
        .eq('id', requestId);

      if (error) throw error;

      // Send email notification
      await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          type: 'maintenance_updated',
          maintenanceId: requestId,
        }),
      });

      fetchData();
    } catch (error) {
      console.error('Error updating maintenance:', error);
    }
  };

  const handleEditProperty = (property: any) => {
    setEditingProperty(property);
    setPropertyForm({
      name: property.name,
      address: property.address,
      city: property.city,
      state: property.state,
      zip_code: property.zip_code,
      price: property.price.toString(),
      bedrooms: property.bedrooms.toString(),
      bathrooms: property.bathrooms.toString(),
      square_feet: property.square_feet.toString(),
      property_type: property.property_type,
      description: property.description || '',
      amenities: property.amenities || [],
      images: property.images || [],
      available: property.available
    });
    setPropertyImages(property.images || []);
    setShowPropertyForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImages(true);

    try {
      const uploadedUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${i}.${fileExt}`;

        const { data, error } = await supabase.storage
          .from('property-images')
          .upload(fileName, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('property-images')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      }

      setPropertyImages([...propertyImages, ...uploadedUrls]);
      setPropertyForm({ ...propertyForm, images: [...propertyImages, ...uploadedUrls] });
    } catch (error) {
      console.error('Error uploading images:', error);
      alert('Failed to upload images. Please try again.');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImage = async (imageUrl: string) => {
    try {
      // Extract file path from URL
      const urlParts = imageUrl.split('/property-images/');
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from('property-images').remove([filePath]);
      }

      const updatedImages = propertyImages.filter(img => img !== imageUrl);
      setPropertyImages(updatedImages);
      setPropertyForm({ ...propertyForm, images: updatedImages });
    } catch (error) {
      console.error('Error removing image:', error);
    }
  };

  const handlePropertySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (!propertyForm.name || !propertyForm.address || !propertyForm.city || 
        !propertyForm.state || !propertyForm.zip_code || !propertyForm.price || 
        !propertyForm.bedrooms || !propertyForm.bathrooms || !propertyForm.square_feet) {
      alert('Please fill in all required fields');
      return;
    }

    // Validate numeric fields
    const price = parseFloat(propertyForm.price);
    const bedrooms = parseInt(propertyForm.bedrooms);
    const bathrooms = parseFloat(propertyForm.bathrooms);
    const squareFeet = parseInt(propertyForm.square_feet);

    if (isNaN(price) || price <= 0) {
      alert('Please enter a valid price');
      return;
    }

    if (isNaN(bedrooms) || bedrooms <= 0) {
      alert('Please enter a valid number of bedrooms');
      return;
    }

    if (isNaN(bathrooms) || bathrooms <= 0) {
      alert('Please enter a valid number of bathrooms');
      return;
    }

    if (isNaN(squareFeet) || squareFeet <= 0) {
      alert('Please enter a valid square footage');
      return;
    }

    try {
      const propertyData = {
        landlord_id: user.id,
        name: propertyForm.name,
        address: propertyForm.address,
        city: propertyForm.city,
        state: propertyForm.state,
        zip_code: propertyForm.zip_code,
        price: price,
        bedrooms: bedrooms,
        bathrooms: bathrooms,
        square_feet: squareFeet,
        property_type: propertyForm.property_type,
        description: propertyForm.description,
        amenities: propertyForm.amenities,
        images: propertyImages,
        available: propertyForm.available
      };

      if (editingProperty) {
        const { error } = await supabase
          .from('properties')
          .update(propertyData)
          .eq('id', editingProperty.id);

        if (error) throw error;
        alert('Property updated successfully!');
      } else {
        const { error } = await supabase
          .from('properties')
          .insert([propertyData]);

        if (error) throw error;
        alert('Property added successfully!');
      }

      setShowPropertyForm(false);
      setEditingProperty(null);
      setPropertyImages([]);
      setPropertyForm({
        name: '',
        address: '',
        city: '',
        state: '',
        zip_code: '',
        price: '',
        bedrooms: '',
        bathrooms: '',
        square_feet: '',
        property_type: 'apartment',
        description: '',
        amenities: [],
        images: [],
        available: true
      });
      fetchData();
    } catch (error) {
      console.error('Error saving property:', error);
      alert('Failed to save property. Please try again.');
    }
  };

  const handleMarkAsSold = async (propertyId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'sold' ? 'available' : 'sold';
      
      const { error } = await supabase
        .from('properties')
        .update({ status: newStatus })
        .eq('id', propertyId);

      if (error) throw error;

      // Refresh properties
      fetchData();
      
      // Show success message
      alert(`Property marked as ${newStatus === 'sold' ? 'Sold' : 'Available'} successfully!`);
    } catch (error) {
      console.error('Error updating property status:', error);
      alert('Failed to update property status. Please try again.');
    }
  };

  const handleMarkAsAvailable = async (propertyId: string) => {
    try {
      const { error } = await supabase
        .from('properties')
        .update({ available: true, status: 'available' })
        .eq('id', propertyId);

      if (error) throw error;

      alert('Property marked as available successfully!');
      fetchData();
    } catch (error) {
      console.error('Error marking property as available:', error);
      alert('Failed to update property status');
    }
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const handleMarkMaintenanceCompleted = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('maintenance_requests')
        .update({ status: 'completed' })
        .eq('id', requestId);

      if (error) throw error;

      // Get request details for notification
      const { data: request } = await supabase
        .from('maintenance_requests')
        .select(`
          *,
          properties (name),
          users (full_name, email)
        `)
        .eq('id', requestId)
        .single();

      if (request) {
        // Create notification for tenant
        await supabase.from('notifications').insert({
          user_id: request.tenant_id,
          title: 'Maintenance Completed',
          message: `Your maintenance request for ${request.properties.name} has been completed.`,
          type: 'maintenance',
          related_id: requestId,
        });

        // Send email notification
        try {
          await fetch(import.meta.env.VITE_PUBLIC_SUPABASE_URL + '/functions/v1/send-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              to: request.users.email,
              subject: 'Maintenance Request Completed',
              type: 'maintenance_updated',
              data: {
                name: request.users.full_name,
                propertyName: request.properties.name,
                description: request.description,
                status: 'completed',
                dashboardUrl: `${window.location.origin}/dashboard`,
              },
            }),
          });
        } catch (emailError) {
          console.error('Email error:', emailError);
        }
      }

      fetchData();
    } catch (error) {
      console.error('Error marking maintenance as completed:', error);
      alert('Failed to update maintenance status');
    }
  };

  return (
    <DashboardLayout user={user} role="landlord">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Properties</p>
              <p className="text-3xl font-bold text-gray-800">{properties.length}</p>
            </div>
            <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
              <i className="ri-home-4-line text-2xl text-teal-600"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Active Bookings</p>
              <p className="text-3xl font-bold text-gray-800">
                {bookings.filter(b => b.status === 'confirmed').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-calendar-check-line text-2xl text-blue-600"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-800">
                ${bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').reduce((sum, b) => sum + b.total_price, 0).toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-money-dollar-circle-line text-2xl text-green-600"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Average Rating</p>
              <p className="text-3xl font-bold text-gray-800">{getAverageRating()}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <i className="ri-star-fill text-2xl text-yellow-600"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto">
        <button
          onClick={() => setActiveTab('properties')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === 'properties'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          My Properties
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === 'bookings'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          Bookings
        </button>
        <button
          onClick={() => setActiveTab('maintenance')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === 'maintenance'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          Maintenance
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === 'reviews'
              ? 'bg-teal-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          Reviews
        </button>
      </div>

      {/* Properties Tab */}
      {activeTab === 'properties' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">My Properties</h2>
            <button
              onClick={() => setShowPropertyForm(true)}
              className="px-6 py-3 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
            >
              <i className="ri-add-line mr-2"></i>
              Add Property
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : properties.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <i className="ri-home-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No properties yet</p>
              <p className="text-gray-400 mt-2">Add your first property to get started</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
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
                    <p className="text-sm text-gray-600 mb-4">{property.address}</p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-bold text-teal-600">${property.price}/mo</span>
                      <span className="text-sm text-gray-600 capitalize">{property.property_type}</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleEditProperty(property)}
                        className="w-full px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
                      >
                        <i className="ri-edit-line mr-1"></i>
                        Edit
                      </button>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditProperty(property)}
                          className="w-full px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
                        >
                          <i className="ri-edit-line mr-1"></i>
                          Edit Property
                        </button>
                        <button
                          onClick={() => handleMarkAsSold(property.id, property.status)}
                          className={`w-full px-4 py-2 ${
                            property.status === 'sold' 
                              ? 'bg-green-500 hover:bg-green-600' 
                              : 'bg-orange-500 hover:bg-orange-600'
                          } text-white rounded-lg transition-colors text-sm font-medium whitespace-nowrap cursor-pointer`}
                        >
                          <i className={`${property.status === 'sold' ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'} mr-1`}></i>
                          {property.status === 'sold' ? 'Mark as Available' : 'Mark as Sold'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">Booking Requests</h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : bookings.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <i className="ri-calendar-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No bookings yet</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {bookings.map((booking) => (
                <div key={booking.id} className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-800">{booking.properties?.name || 'Property'}</h3>
                      <p className="text-sm text-gray-500">{booking.properties?.address || 'Address not available'}</p>
                      <p className="text-sm text-gray-600 mt-2">Tenant: {booking.users?.full_name || booking.users?.email || 'Not available'}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Check-in</p>
                      <p className="font-medium">{new Date(booking.start_date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Price</p>
                      <p className="font-medium">${booking.total_price}</p>
                    </div>
                  </div>

                  {booking.status === 'pending' && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleUpdateBookingStatus(booking.id, 'confirmed')}
                        className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                      >
                        <i className="ri-check-line mr-2"></i>
                        Confirm
                      </button>
                      <button
                        onClick={() => handleUpdateBookingStatus(booking.id, 'cancelled')}
                        className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                      >
                        <i className="ri-close-line mr-2"></i>
                        Decline
                      </button>
                    </div>
                  )}
                  {booking.status === 'confirmed' && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleUpdateBookingStatus(booking.id, 'completed')}
                        className="flex-1 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                      >
                        <i className="ri-checkbox-circle-line mr-2"></i>
                        Mark as Completed
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Maintenance Tab */}
      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">Maintenance Requests</h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : maintenanceRequests.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <i className="ri-tools-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No maintenance requests</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {maintenanceRequests.map((request) => (
                <div key={request.id} className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-800">{request.title}</h3>
                      <p className="text-sm text-gray-500">{request.properties?.name || 'Property'}</p>
                      <p className="text-sm text-gray-600 mt-2">Tenant: {request.users?.full_name || 'Not available'}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                      request.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                      request.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {request.priority}
                    </span>
                  </div>

                  <p className="text-gray-700 mb-4">{request.description}</p>

                  {request.images && request.images.length > 0 && (
                    <div className="flex gap-2 mb-4 overflow-x-auto">
                      {request.images.map((img: string, idx: number) => (
                        <img
                          key={idx}
                          src={img}
                          alt={`Issue ${idx + 1}`}
                          className="w-24 h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => openLightbox(request.images, idx)}
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                      request.status === 'completed' ? 'bg-green-100 text-green-700' :
                      request.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {request.status.replace('_', ' ')}
                    </span>

                    {request.status !== 'completed' && (
                      <select
                        value={request.status}
                        onChange={(e) => handleUpdateMaintenanceStatus(request.id, e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-sm cursor-pointer"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    )}
                  </div>

                  {request.status === 'in_progress' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleMarkMaintenanceCompleted(request.id)}
                        className="flex-1 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium whitespace-nowrap cursor-pointer"
                      >
                        <i className="ri-checkbox-circle-line mr-2"></i>
                        Mark as Completed
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Property Reviews</h2>
            <div className="bg-white rounded-lg px-6 py-3 shadow-sm">
              <div className="flex items-center gap-2">
                <i className="ri-star-fill text-2xl text-yellow-400"></i>
                <div>
                  <p className="text-sm text-gray-500">Average Rating</p>
                  <p className="text-xl font-bold text-gray-800">{getAverageRating()} / 5.0</p>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <i className="ri-star-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No reviews yet</p>
              <p className="text-gray-400 mt-2">Reviews from tenants will appear here</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-800">{review.properties?.name || 'Property'}</h3>
                      <p className="text-sm text-gray-500">{review.properties?.address || 'Address not available'}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        By {review.users?.full_name || 'Anonymous'} on {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i
                          key={star}
                          className={`${
                            star <= review.rating ? 'ri-star-fill text-yellow-400' : 'ri-star-line text-gray-300'
                          } text-lg`}
                        ></i>
                      ))}
                      <span className="text-sm text-gray-600 ml-2">{review.rating}/5</span>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4">{review.comment}</p>

                  {review.landlord_reply ? (
                    <div className="bg-teal-50 rounded-lg p-4 border-l-4 border-teal-500">
                      <p className="text-sm font-semibold text-gray-700 mb-2">
                        <i className="ri-reply-line mr-2"></i>
                        Your Reply:
                      </p>
                      <p className="text-gray-600">{review.landlord_reply}</p>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedReview(review);
                        setShowReplyModal(true);
                      }}
                      className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium whitespace-nowrap"
                    >
                      <i className="ri-reply-line mr-2"></i>
                      Reply to Review
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reply Modal */}
      {showReplyModal && selectedReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-800">Reply to Review</h3>
                <button
                  onClick={() => {
                    setShowReplyModal(false);
                    setSelectedReview(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <i
                      key={star}
                      className={`${
                        star <= selectedReview.rating ? 'ri-star-fill text-yellow-400' : 'ri-star-line text-gray-300'
                      } text-lg`}
                    ></i>
                  ))}
                </div>
                <p className="text-gray-700">{selectedReview.comment}</p>
                <p className="text-xs text-gray-500 mt-2">
                  - {selectedReview.users?.full_name || 'Anonymous'}
                </p>
              </div>

              <form onSubmit={handleReplyToReview} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Reply <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="reply"
                    required
                    rows={6}
                    maxLength={500}
                    placeholder="Thank you for your feedback..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                  ></textarea>
                  <p className="text-xs text-gray-500 mt-1">Maximum 500 characters</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowReplyModal(false);
                      setSelectedReview(null);
                    }}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium whitespace-nowrap"
                  >
                    Post Reply
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Property Form Modal */}
      {showPropertyForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-900">
                {editingProperty ? 'Edit Property' : 'Add New Property'}
              </h3>
              <button
                onClick={() => {
                  setShowPropertyForm(false);
                  setEditingProperty(null);
                  setPropertyImages([]);
                  setPropertyForm({
                    name: '',
                    address: '',
                    city: '',
                    state: '',
                    zip_code: '',
                    price: '',
                    bedrooms: '',
                    bathrooms: '',
                    square_feet: '',
                    property_type: 'apartment',
                    description: '',
                    amenities: [],
                    images: [],
                    available: true
                  });
                }}
                className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <form onSubmit={handlePropertySubmit} className="p-8 space-y-6">
              {/* Image Upload Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Property Images
                </label>
                
                {/* Image Preview Grid */}
                {propertyImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    {propertyImages.map((imageUrl, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={imageUrl}
                          alt={`Property ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(imageUrl)}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Button */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-teal-500 transition-colors">
                  <input
                    type="file"
                    id="property-images"
                    multiple
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploadingImages}
                  />
                  <label
                    htmlFor="property-images"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    {uploadingImages ? (
                      <>
                        <i className="ri-loader-4-line text-4xl text-teal-500 animate-spin mb-3"></i>
                        <p className="text-sm text-gray-600">Uploading images...</p>
                      </>
                    ) : (
                      <>
                        <i className="ri-image-add-line text-4xl text-gray-400 mb-3"></i>
                        <p className="text-sm font-medium text-gray-700 mb-1">
                          Click to upload property images
                        </p>
                        <p className="text-xs text-gray-500">
                          PNG, JPG, WEBP up to 5MB (multiple files allowed)
                        </p>
                      </>
                    )}
                  </label>
                </div>
              </div>

              {/* Property Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={propertyForm.name}
                  onChange={(e) => setPropertyForm({ ...propertyForm, name: e.target.value })}
                  placeholder="e.g., Luxury Downtown Apartment"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Street Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={propertyForm.address}
                  onChange={(e) => setPropertyForm({ ...propertyForm, address: e.target.value })}
                  placeholder="e.g., 123 Main Street"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>

              {/* City, State, Zip */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={propertyForm.city}
                    onChange={(e) => setPropertyForm({ ...propertyForm, city: e.target.value })}
                    placeholder="City"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={propertyForm.state}
                    onChange={(e) => setPropertyForm({ ...propertyForm, state: e.target.value })}
                    placeholder="State"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zip Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={propertyForm.zip_code}
                    onChange={(e) => setPropertyForm({ ...propertyForm, zip_code: e.target.value })}
                    placeholder="Zip"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Property Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Type <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={propertyForm.property_type}
                  onChange={(e) => setPropertyForm({ ...propertyForm, property_type: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
                >
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="condo">Condo</option>
                  <option value="townhouse">Townhouse</option>
                  <option value="studio">Studio</option>
                </select>
              </div>

              {/* Price, Bedrooms, Bathrooms, Square Feet */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Monthly Rent ($) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={propertyForm.price}
                    onChange={(e) => setPropertyForm({ ...propertyForm, price: e.target.value })}
                    placeholder="e.g., 1500"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Square Feet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={propertyForm.square_feet}
                    onChange={(e) => setPropertyForm({ ...propertyForm, square_feet: e.target.value })}
                    placeholder="e.g., 1200"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bedrooms <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={propertyForm.bedrooms}
                    onChange={(e) => setPropertyForm({ ...propertyForm, bedrooms: e.target.value })}
                    placeholder="e.g., 2"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bathrooms <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.5"
                    value={propertyForm.bathrooms}
                    onChange={(e) => setPropertyForm({ ...propertyForm, bathrooms: e.target.value })}
                    placeholder="e.g., 2"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={propertyForm.description}
                  onChange={(e) => setPropertyForm({ ...propertyForm, description: e.target.value })}
                  placeholder="Describe your property..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                ></textarea>
              </div>

              {/* Amenities */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Amenities
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['Parking', 'Gym', 'Pool', 'Laundry', 'Pet Friendly', 'Air Conditioning', 'Heating', 'Balcony'].map((amenity) => (
                    <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={propertyForm.amenities.includes(amenity)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setPropertyForm({ ...propertyForm, amenities: [...propertyForm.amenities, amenity] });
                          } else {
                            setPropertyForm({ ...propertyForm, amenities: propertyForm.amenities.filter(a => a !== amenity) });
                          }
                        }}
                        className="w-4 h-4 text-teal-500 border-gray-300 rounded focus:ring-teal-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-700">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={propertyForm.available}
                    onChange={(e) => setPropertyForm({ ...propertyForm, available: e.target.checked })}
                    className="w-4 h-4 text-teal-500 border-gray-300 rounded focus:ring-teal-500 cursor-pointer"
                  />
                  <span className="text-sm font-medium text-gray-700">Property is available for rent</span>
                </label>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowPropertyForm(false);
                    setEditingProperty(null);
                    setPropertyImages([]);
                    setPropertyForm({
                      name: '',
                      address: '',
                      city: '',
                      state: '',
                      zip_code: '',
                      price: '',
                      bedrooms: '',
                      bathrooms: '',
                      square_feet: '',
                      property_type: 'apartment',
                      description: '',
                      amenities: [],
                      images: [],
                      available: true
                    });
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-full hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingImages}
                  className="flex-1 px-6 py-3 bg-teal-500 text-white font-semibold rounded-full hover:bg-teal-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  {editingProperty ? 'Update Property' : 'Add Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center">
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer z-10"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>

          {lightboxImages.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer z-10"
              >
                <i className="ri-arrow-left-s-line text-2xl"></i>
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer z-10"
              >
                <i className="ri-arrow-right-s-line text-2xl"></i>
              </button>
            </>
          )}

          <div className="max-w-6xl max-h-[90vh] w-full h-full flex items-center justify-center p-4">
            <img
              src={lightboxImages[currentImageIndex]}
              alt={`Image ${currentImageIndex + 1}`}
              className="max-w-full max-h-full object-contain"
            />
          </div>

          {lightboxImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 px-4 py-2 rounded-full text-white text-sm">
              {currentImageIndex + 1} / {lightboxImages.length}
            </div>
          )}

          {lightboxImages.length > 1 && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2 max-w-full overflow-x-auto px-4">
              {lightboxImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all cursor-pointer ${
                    idx === currentImageIndex ? 'border-teal-500 scale-110' : 'border-white/30 hover:border-white/60'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
