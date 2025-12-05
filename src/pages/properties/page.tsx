import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_PUBLIC_SUPABASE_URL,
  import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
);

interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  images: string[];
  status: string;
  landlord_id: string;
  created_at: string;
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [locationFilter, setLocationFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedroomFilter, setBedroomFilter] = useState('');

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('status', 'available')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProperties = properties.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = !locationFilter || property.location.toLowerCase().includes(locationFilter.toLowerCase());
    const matchesMinPrice = !minPrice || property.price >= parseInt(minPrice);
    const matchesMaxPrice = !maxPrice || property.price <= parseInt(maxPrice);
    const matchesBedrooms = !bedroomFilter || property.bedrooms === parseInt(bedroomFilter);

    return matchesSearch && matchesLocation && matchesMinPrice && matchesMaxPrice && matchesBedrooms;
  });

  const handleClearFilters = () => {
    setSearchTerm('');
    setLocationFilter('');
    setMinPrice('');
    setMaxPrice('');
    setBedroomFilter('');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setLocationFilter('');
    setMinPrice('');
    setMaxPrice('');
    setBedroomFilter('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-3">
              <img
                src="https://public.readdy.ai/ai/img_res/8ac537f6-3690-4103-bfd7-baaca2c126cd.png"
                alt="SmartRent Logo"
                className="h-8 w-8 object-contain"
              />
              <span className="text-xl font-bold text-gray-900">SmartRent</span>
            </Link>

            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="px-5 py-2 text-sm font-medium text-gray-700 hover:text-teal-600 transition-colors whitespace-nowrap cursor-pointer"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-5 py-2 bg-teal-500 text-white text-sm font-semibold rounded-full hover:bg-teal-600 transition-colors whitespace-nowrap cursor-pointer"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Search Section */}
      <div className="bg-gradient-to-br from-slate-900 via-teal-900 to-cyan-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-3">Find Your Perfect Home</h1>
            <p className="text-lg text-teal-100">Browse {properties.length} available properties</p>
          </div>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"></i>
                    <input
                      type="text"
                      placeholder="Search by title or description..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2 whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-filter-3-line"></i>
                  <span>Filters</span>
                  {(locationFilter || minPrice || maxPrice || bedroomFilter) && (
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                  )}
                </button>
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                      <input
                        type="text"
                        placeholder="City or area"
                        value={locationFilter}
                        onChange={(e) => setLocationFilter(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Min Price</label>
                      <input
                        type="number"
                        placeholder="$0"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Price</label>
                      <input
                        type="number"
                        placeholder="Any"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
                      <select
                        value={bedroomFilter}
                        onChange={(e) => setBedroomFilter(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer"
                      >
                        <option value="">Any</option>
                        <option value="1">1 Bedroom</option>
                        <option value="2">2 Bedrooms</option>
                        <option value="3">3 Bedrooms</option>
                        <option value="4">4+ Bedrooms</option>
                      </select>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={clearFilters}
                      className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 font-medium cursor-pointer whitespace-nowrap"
                    >
                      Clear All Filters
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Properties Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {filteredProperties.length} {filteredProperties.length === 1 ? 'Property' : 'Properties'} Found
              </h2>
              {(searchTerm || locationFilter || minPrice || maxPrice || bedroomFilter) && (
                <p className="text-sm text-gray-600 mt-1">Showing filtered results</p>
              )}
            </div>
            <button 
              onClick={handleClearFilters}
              className="px-6 py-3 bg-teal-500 text-white font-medium rounded-full hover:bg-teal-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading properties...</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredProperties.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-home-line text-4xl text-gray-400"></i>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Properties Found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search filters</p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-teal-500 text-white font-medium rounded-full hover:bg-teal-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Properties Grid */}
        {!loading && filteredProperties.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProperties.map((property) => (
              <Link
                key={property.id}
                to={`/property/${property.id}`}
                className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer"
              >
                {/* Property Image */}
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={property.images[0] || 'https://readdy.ai/api/search-image?query=modern%20apartment%20interior%20with%20clean%20minimalist%20design%20bright%20natural%20lighting%20and%20contemporary%20furniture%20professional%20real%20estate%20photography%20style&width=800&height=600&seq=prop-default&orientation=landscape'}
                    alt={property.title}
                    className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 px-3 py-1 bg-teal-500 text-white text-sm font-semibold rounded-full">
                    ${property.price}/mo
                  </div>
                </div>

                {/* Property Details */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-teal-600 transition-colors">
                    {property.title}
                  </h3>
                  <div className="flex items-center text-gray-600 mb-3">
                    <i className="ri-map-pin-line mr-2"></i>
                    <span className="text-sm">{property.location}</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {property.description}
                  </p>

                  {/* Property Features */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <i className="ri-hotel-bed-line"></i>
                        <span>{property.bedrooms} Bed</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <i className="ri-drop-line"></i>
                        <span>{property.bathrooms} Bath</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <i className="ri-ruler-line"></i>
                        <span>{property.area} sqft</span>
                      </div>
                    </div>
                  </div>

                  {/* View Details Button */}
                  <div className="mt-4">
                    <div className="w-full py-3 bg-teal-50 text-teal-600 font-semibold rounded-lg group-hover:bg-teal-500 group-hover:text-white transition-colors text-center">
                      View Details
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-slate-900 via-teal-900 to-cyan-900 text-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <img
                  src="https://public.readdy.ai/ai/img_res/8ac537f6-3690-4103-bfd7-baaca2c126cd.png"
                  alt="SmartRent Logo"
                  className="h-8 w-8 object-contain"
                />
                <span className="text-xl font-bold">SmartRent</span>
              </div>
              <p className="text-teal-100 text-sm">
                Your trusted platform for finding and managing rental properties.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-teal-100">
                <li><Link to="/" className="hover:text-white transition-colors cursor-pointer">Home</Link></li>
                <li><Link to="/properties" className="hover:text-white transition-colors cursor-pointer">Properties</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors cursor-pointer">Login</Link></li>
                <li><Link to="/signup" className="hover:text-white transition-colors cursor-pointer">Sign Up</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">For Landlords</h4>
              <ul className="space-y-2 text-sm text-teal-100">
                <li><a href="#" className="hover:text-white transition-colors cursor-pointer">List Property</a></li>
                <li><a href="#" className="hover:text-white transition-colors cursor-pointer">Manage Bookings</a></li>
                <li><a href="#" className="hover:text-white transition-colors cursor-pointer">Dashboard</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-teal-100">
                <li className="flex items-center space-x-2">
                  <i className="ri-mail-line"></i>
                  <span>support@smartrent.com</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="ri-phone-line"></i>
                  <span>+1 (555) 123-4567</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-teal-800 mt-8 pt-8 text-center text-sm text-teal-100">
            <p>© 2024 SmartRent. All rights reserved. | <a href="https://readdy.ai/?origin=logo" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors cursor-pointer">Powered by Readdy</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
