import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [email, setEmail] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll for navbar
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', () => {
      setIsScrolled(window.scrollY > 50);
    });
  }

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    try {
      await fetch('https://readdy.ai/api/form/d4ost1qr20r5k3vfkdhg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(formData as any).toString(),
      });
      setEmail('');
      alert('Thank you for subscribing!');
    } catch (error) {
      console.error('Subscription error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
              <img src="https://public.readdy.ai/ai/img_res/8ac537f6-3690-4103-bfd7-baaca2c126cd.png" alt="SmartRent Logo" className="h-10 w-10 object-contain" />
              <span className={`text-2xl font-bold ${isScrolled ? 'text-gray-900' : 'text-white'}`}>SmartRent</span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#home" className={`text-base font-medium transition-colors ${isScrolled ? 'text-gray-700 hover:text-teal-600' : 'text-white hover:text-teal-300'}`}>Home</a>
              <a href="#properties" className={`text-base font-medium transition-colors ${isScrolled ? 'text-gray-700 hover:text-teal-600' : 'text-white hover:text-teal-300'}`}>Properties</a>
              <a href="#bookings" className={`text-base font-medium transition-colors ${isScrolled ? 'text-gray-700 hover:text-teal-600' : 'text-white hover:text-teal-300'}`}>Bookings</a>
              <a href="#maintenance" className={`text-base font-medium transition-colors ${isScrolled ? 'text-gray-700 hover:text-teal-600' : 'text-white hover:text-teal-300'}`}>Maintenance</a>
              <a href="#reviews" className={`text-base font-medium transition-colors ${isScrolled ? 'text-gray-700 hover:text-teal-600' : 'text-white hover:text-teal-300'}`}>Reviews</a>
              <Link to="/dashboard" className={`text-base font-medium transition-colors ${isScrolled ? 'text-gray-700 hover:text-teal-600' : 'text-white hover:text-teal-300'}`}>Dashboard</Link>
            </div>

            <div className="flex items-center space-x-4">
              <Link to="/login" className={`px-5 py-2 text-sm font-medium rounded-full transition-colors ${isScrolled ? 'text-gray-700 hover:text-teal-600' : 'text-white hover:text-teal-300'}`}>Login</Link>
              <Link to="/signup" className="px-6 py-2.5 bg-teal-500 text-white text-sm font-medium rounded-full hover:bg-teal-600 transition-colors whitespace-nowrap">Sign Up</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://readdy.ai/api/search-image?query=Modern%20luxury%20apartment%20interior%20with%20floor-to-ceiling%20windows%2C%20natural%20sunlight%20streaming%20through%2C%20contemporary%20furniture%2C%20minimalist%20design%2C%20warm%20neutral%20tones%2C%20wooden%20floors%2C%20open%20space%20living%20room%20with%20city%20view%2C%20professional%20real%20estate%20photography%2C%20bright%20and%20airy%20atmosphere%2C%20clean%20lines%2C%20sophisticated%20decor&width=1920&height=1080&seq=hero-bg-001&orientation=landscape" 
            alt="Hero Background" 
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/40"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight" style={{ fontFamily: 'Georgia, serif', letterSpacing: '0.02em' }}>
                Find Your Perfect Rental Space
              </h1>
              <p className="text-xl text-gray-200 mb-8 leading-relaxed">
                SmartRent connects tenants with quality properties and simplifies property management for landlords
              </p>
              
              <div className="flex flex-wrap gap-4 mb-12">
                <a href="#properties" className="px-8 py-4 bg-teal-500 text-white font-semibold rounded-full hover:bg-teal-600 transition-all hover:scale-105 flex items-center space-x-2 whitespace-nowrap cursor-pointer">
                  <span>Browse Properties</span>
                  <i className="ri-arrow-right-line"></i>
                </a>
                <Link to="/list-property" className="px-8 py-4 bg-white text-teal-600 font-semibold rounded-full hover:bg-gray-50 transition-all hover:scale-105 border-2 border-white whitespace-nowrap">
                  List Your Property
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div>
                  <div className="text-4xl font-bold text-teal-400 mb-1">2,500+</div>
                  <div className="text-sm text-gray-300">Properties</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-teal-400 mb-1">15,000+</div>
                  <div className="text-sm text-gray-300">Happy Tenants</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-teal-400 mb-1">98%</div>
                  <div className="text-sm text-gray-300">Satisfaction</div>
                </div>
              </div>
            </div>

            {/* Search Card */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Find Your Perfect Home</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <div className="relative">
                    <i className="ri-map-pin-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                    <input
                      type="text"
                      placeholder="Enter city or neighborhood"
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Min Price</label>
                    <input
                      type="number"
                      placeholder="$500"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Price</label>
                    <input
                      type="number"
                      placeholder="$5000"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer">
                    <option>All Types</option>
                    <option>Apartment</option>
                    <option>House</option>
                    <option>Condo</option>
                    <option>Studio</option>
                  </select>
                </div>

                <button
                  onClick={() => window.REACT_APP_NAVIGATE('/properties')}
                  className="w-full py-4 bg-teal-500 text-white font-semibold rounded-full hover:bg-teal-600 transition-colors flex items-center justify-center space-x-2 whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-search-line"></i>
                  <span>Search Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16">
            <h2 className="text-6xl font-thin text-gray-900 mb-4" style={{ maxWidth: '40%' }}>Why Choose SmartRent</h2>
            <p className="text-lg text-gray-600" style={{ maxWidth: '480px' }}>Experience seamless property management and rental solutions</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="group relative overflow-hidden rounded-3xl h-96 transition-all duration-500 hover:scale-105 cursor-pointer">
              <div className="absolute inset-0">
                <img 
                  src="https://readdy.ai/api/search-image?query=Happy%20young%20tenant%20holding%20keys%20to%20new%20apartment%2C%20smiling%20person%20moving%20into%20modern%20home%2C%20joyful%20renter%20with%20cardboard%20boxes%2C%20bright%20natural%20lighting%2C%20warm%20welcoming%20atmosphere%2C%20professional%20lifestyle%20photography%2C%20diverse%20millennial%20homeowner%2C%20simple%20clean%20background&width=600&height=800&seq=tenant-feature-001&orientation=portrait" 
                  alt="For Tenants" 
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-teal-600/90 via-teal-500/60 to-transparent"></div>
              </div>
              
              <div className="relative h-full p-8 flex flex-col justify-between">
                <div className="w-12 h-12 flex items-center justify-center">
                  <i className="ri-home-smile-line text-5xl text-white"></i>
                </div>
                
                <div>
                  <h3 className="text-3xl font-bold text-white mb-4">Seamless Booking</h3>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-white mb-4 leading-relaxed">Find and book your dream property with ease</p>
                    <ul className="space-y-2">
                      <li className="flex items-center text-white text-sm">
                        <i className="ri-check-line mr-2"></i>
                        <span>Instant booking confirmation</span>
                      </li>
                      <li className="flex items-center text-white text-sm">
                        <i className="ri-check-line mr-2"></i>
                        <span>Virtual property tours</span>
                      </li>
                      <li className="flex items-center text-white text-sm">
                        <i className="ri-check-line mr-2"></i>
                        <span>Secure payment processing</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-3xl h-96 bg-gradient-to-br from-slate-900 to-slate-800 transition-all duration-500 hover:scale-105 cursor-pointer">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,.05) 10px, rgba(255,255,255,.05) 20px)' }}></div>
              </div>
              
              <div className="relative h-full p-8 flex flex-col justify-between">
                <div className="w-12 h-12 flex items-center justify-center">
                  <i className="ri-key-2-line text-5xl text-amber-400"></i>
                </div>
                
                <div>
                  <h3 className="text-3xl font-bold text-white mb-4">Effortless Management</h3>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-white mb-4 leading-relaxed">Manage your properties with powerful tools</p>
                    <ul className="space-y-2">
                      <li className="flex items-center text-white text-sm">
                        <i className="ri-check-line mr-2"></i>
                        <span>Real-time dashboard analytics</span>
                      </li>
                      <li className="flex items-center text-white text-sm">
                        <i className="ri-check-line mr-2"></i>
                        <span>Automated rent collection</span>
                      </li>
                      <li className="flex items-center text-white text-sm">
                        <i className="ri-check-line mr-2"></i>
                        <span>Maintenance tracking</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-3xl h-96 bg-gradient-to-br from-teal-500 to-cyan-500 transition-all duration-500 hover:scale-105 cursor-pointer">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, transparent 20%, rgba(255,255,255,.2) 21%, rgba(255,255,255,.2) 34%, transparent 35%, transparent), radial-gradient(circle at 60% 80%, transparent 20%, rgba(255,255,255,.2) 21%, rgba(255,255,255,.2) 34%, transparent 35%, transparent)' }}></div>
              </div>
              
              <div className="relative h-full p-8 flex flex-col justify-between">
                <div className="w-12 h-12 flex items-center justify-center">
                  <i className="ri-shield-check-line text-5xl text-white"></i>
                </div>
                
                <div>
                  <h3 className="text-3xl font-bold text-white mb-4">Secure &amp; Trusted</h3>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-white mb-4 leading-relaxed">Your data and transactions are always protected</p>
                    <div className="flex flex-wrap gap-3">
                      <div className="px-4 py-2 bg-white/20 rounded-lg text-white text-xs font-semibold">SSL Encrypted</div>
                      <div className="px-4 py-2 bg-white/20 rounded-lg text-white text-xs font-semibold">Verified Listings</div>
                      <div className="px-4 py-2 bg-white/20 rounded-lg text-white text-xs font-semibold">24/7 Support</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Properties Section */}
      <section id="properties" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">Featured Properties</h2>
            <p className="text-lg text-gray-600">Discover your next home from our curated selection</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8" data-product-shop>
            {/* Featured Property */}
            <div className="md:col-span-2 group relative overflow-hidden rounded-3xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
              <div className="relative h-96">
                <img 
                  src="https://readdy.ai/api/search-image?query=Luxurious%20modern%20penthouse%20apartment%20exterior%20and%20interior%2C%20spacious%20open-plan%20living%20area%20with%20designer%20furniture%2C%20floor-to-ceiling%20windows%20with%20panoramic%20city%20skyline%20view%2C%20high-end%20kitchen%20with%20marble%20countertops%2C%20contemporary%20architecture%2C%20premium%20real%20estate%20photography%2C%20bright%20natural%20lighting%2C%20elegant%20sophisticated%20design%2C%20simple%20clean%20background&width=1200&height=800&seq=featured-prop-001&orientation=landscape" 
                  alt="Featured Property" 
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4 bg-teal-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center space-x-1">
                  <i className="ri-star-fill"></i>
                  <span>Featured</span>
                </div>
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-medium flex items-center space-x-1">
                  <i className="ri-map-pin-line text-teal-500"></i>
                  <span>Manhattan, NY</span>
                </div>
                <button className="absolute top-4 right-20 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors">
                  <i className="ri-heart-line text-gray-700"></i>
                </button>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                  <div className="text-3xl font-bold text-white mb-2">$2,800/mo</div>
                  <div className="text-lg text-white mb-3">Luxury Downtown Penthouse</div>
                  <div className="flex items-center space-x-4 text-white text-sm">
                    <div className="flex items-center space-x-1">
                      <i className="ri-hotel-bed-line"></i>
                      <span>3 Beds</span>
                    </div>
                    <div className="w-px h-4 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-drop-line"></i>
                      <span>2 Baths</span>
                    </div>
                    <div className="w-px h-4 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-ruler-line"></i>
                      <span>1,800 sq ft</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
                <button className="px-8 py-3 bg-white text-teal-600 font-semibold rounded-full hover:bg-gray-50 transition-colors whitespace-nowrap">
                  View Details
                </button>
              </div>
            </div>

            {/* Property Card 1 */}
            <div className="group relative overflow-hidden rounded-3xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
              <div className="relative h-80">
                <img 
                  src="https://readdy.ai/api/search-image?query=Modern%20cozy%20apartment%20bedroom%20with%20comfortable%20bed%2C%20minimalist%20furniture%2C%20warm%20lighting%2C%20wooden%20accents%2C%20plants%2C%20contemporary%20interior%20design%2C%20clean%20organized%20space%2C%20neutral%20color%20palette%2C%20professional%20real%20estate%20photography%2C%20inviting%20atmosphere%2C%20simple%20clean%20background&width=600&height=800&seq=property-card-001&orientation=portrait" 
                  alt="Property" 
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-medium flex items-center space-x-1">
                  <i className="ri-map-pin-line text-teal-500"></i>
                  <span>Brooklyn, NY</span>
                </div>
                <button className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors">
                  <i className="ri-heart-line text-gray-700"></i>
                </button>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                  <div className="text-2xl font-bold text-white mb-2">$1,600/mo</div>
                  <div className="text-base text-white mb-3">Cozy Studio Apartment</div>
                  <div className="flex items-center space-x-3 text-white text-xs">
                    <div className="flex items-center space-x-1">
                      <i className="ri-hotel-bed-line"></i>
                      <span>1 Bed</span>
                    </div>
                    <div className="w-px h-3 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-drop-line"></i>
                      <span>1 Bath</span>
                    </div>
                    <div className="w-px h-3 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-ruler-line"></i>
                      <span>650 sq ft</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
                <button className="px-6 py-2.5 bg-white text-teal-600 font-semibold rounded-full hover:bg-gray-50 transition-colors whitespace-nowrap">
                  View Details
                </button>
              </div>
            </div>

            {/* Property Card 2 */}
            <div className="group relative overflow-hidden rounded-3xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
              <div className="relative h-80">
                <img 
                  src="https://readdy.ai/api/search-image?query=Spacious%20family%20house%20living%20room%20with%20comfortable%20sofa%2C%20large%20windows%2C%20natural%20light%2C%20modern%20suburban%20home%20interior%2C%20warm%20inviting%20atmosphere%2C%20hardwood%20floors%2C%20contemporary%20furniture%2C%20professional%20real%20estate%20photography%2C%20clean%20organized%20space%2C%20simple%20clean%20background&width=600&height=800&seq=property-card-002&orientation=portrait" 
                  alt="Property" 
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-medium flex items-center space-x-1">
                  <i className="ri-map-pin-line text-teal-500"></i>
                  <span>Queens, NY</span>
                </div>
                <button className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors">
                  <i className="ri-heart-line text-gray-700"></i>
                </button>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                  <div className="text-2xl font-bold text-white mb-2">$2,200/mo</div>
                  <div className="text-base text-white mb-3">Spacious Family House</div>
                  <div className="flex items-center space-x-3 text-white text-xs">
                    <div className="flex items-center space-x-1">
                      <i className="ri-hotel-bed-line"></i>
                      <span>4 Beds</span>
                    </div>
                    <div className="w-px h-3 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-drop-line"></i>
                      <span>3 Baths</span>
                    </div>
                    <div className="w-px h-3 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-ruler-line"></i>
                      <span>2,100 sq ft</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
                <button className="px-6 py-2.5 bg-white text-teal-600 font-semibold rounded-full hover:bg-gray-50 transition-colors whitespace-nowrap">
                  View Details
                </button>
              </div>
            </div>

            {/* Property Card 3 */}
            <div className="group relative overflow-hidden rounded-3xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
              <div className="relative h-80">
                <img 
                  src="https://readdy.ai/api/search-image?query=Modern%20loft%20apartment%20with%20exposed%20brick%20walls%2C%20high%20ceilings%2C%20industrial%20design%20elements%2C%20open%20floor%20plan%2C%20large%20windows%2C%20contemporary%20urban%20living%20space%2C%20stylish%20furniture%2C%20professional%20real%20estate%20photography%2C%20bright%20natural%20lighting%2C%20simple%20clean%20background&width=600&height=800&seq=property-card-003&orientation=portrait" 
                  alt="Property" 
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-medium flex items-center space-x-1">
                  <i className="ri-map-pin-line text-teal-500"></i>
                  <span>Bronx, NY</span>
                </div>
                <button className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors">
                  <i className="ri-heart-line text-gray-700"></i>
                </button>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                  <div className="text-2xl font-bold text-white mb-2">$1,900/mo</div>
                  <div className="text-base text-white mb-3">Industrial Loft Space</div>
                  <div className="flex items-center space-x-3 text-white text-xs">
                    <div className="flex items-center space-x-1">
                      <i className="ri-hotel-bed-line"></i>
                      <span>2 Beds</span>
                    </div>
                    <div className="w-px h-3 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-drop-line"></i>
                      <span>2 Baths</span>
                    </div>
                    <div className="w-px h-3 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-ruler-line"></i>
                      <span>1,400 sq ft</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
                <button className="px-6 py-2.5 bg-white text-teal-600 font-semibold rounded-full hover:bg-gray-50 transition-colors whitespace-nowrap">
                  View Details
                </button>
              </div>
            </div>

            {/* Property Card 4 */}
            <div className="group relative overflow-hidden rounded-3xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
              <div className="relative h-80">
                <img 
                  src="https://readdy.ai/api/search-image?query=Elegant%20condo%20apartment%20with%20modern%20kitchen%2C%20granite%20countertops%2C%20stainless%20steel%20appliances%2C%20open%20concept%20design%2C%20dining%20area%2C%20contemporary%20interior%2C%20professional%20real%20estate%20photography%2C%20bright%20clean%20space%2C%20neutral%20colors%2C%20simple%20clean%20background&width=600&height=800&seq=property-card-004&orientation=portrait" 
                  alt="Property" 
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-medium flex items-center space-x-1">
                  <i className="ri-map-pin-line text-teal-500"></i>
                  <span>Chicago, IL</span>
                </div>
                <button className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors">
                  <i className="ri-heart-line text-gray-700"></i>
                </button>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                  <div className="text-2xl font-bold text-white mb-2">$1,750/mo</div>
                  <div className="text-base text-white mb-3">Modern Condo Unit</div>
                  <div className="flex items-center space-x-3 text-white text-xs">
                    <div className="flex items-center space-x-1">
                      <i className="ri-hotel-bed-line"></i>
                      <span>2 Beds</span>
                    </div>
                    <div className="w-px h-3 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-drop-line"></i>
                      <span>2 Baths</span>
                    </div>
                    <div className="w-px h-3 bg-white/30"></div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-ruler-line"></i>
                      <span>1,100 sq ft</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
                <button className="px-6 py-2.5 bg-white text-teal-600 font-semibold rounded-full hover:bg-gray-50 transition-colors whitespace-nowrap">
                  View Details
                </button>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link to="/properties" className="inline-flex items-center space-x-2 px-8 py-4 bg-teal-500 text-white font-semibold rounded-full hover:bg-teal-600 transition-colors whitespace-nowrap">
              <span>View All Properties</span>
              <i className="ri-arrow-right-line"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* Bookings Section */}
      <section id="bookings" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-5xl font-bold text-gray-900 mb-6">Simple &amp; Secure Booking Process</h2>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Book your ideal property in just a few clicks. Our streamlined process ensures a hassle-free experience from search to move-in.
              </p>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                    <span className="text-teal-600 font-bold text-lg">1</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Browse Properties</h3>
                    <p className="text-gray-600">Search through thousands of verified listings with detailed information and photos</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                    <span className="text-teal-600 font-bold text-lg">2</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Schedule a Viewing</h3>
                    <p className="text-gray-600">Book virtual or in-person tours at your convenience with instant confirmation</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                    <span className="text-teal-600 font-bold text-lg">3</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Complete Booking</h3>
                    <p className="text-gray-600">Submit your application and secure your rental with our protected payment system</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                    <span className="text-teal-600 font-bold text-lg">4</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Move In</h3>
                    <p className="text-gray-600">Get your keys and enjoy your new home with ongoing support from our team</p>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <Link to="/bookings" className="inline-flex items-center space-x-2 px-8 py-4 bg-teal-500 text-white font-semibold rounded-full hover:bg-teal-600 transition-colors whitespace-nowrap">
                  <span>Start Booking</span>
                  <i className="ri-arrow-right-line"></i>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://readdy.ai/api/search-image?query=Professional%20real%20estate%20agent%20showing%20apartment%20to%20happy%20young%20couple%2C%20property%20viewing%20tour%2C%20landlord%20presenting%20modern%20home%20interior%20to%20potential%20tenants%2C%20friendly%20consultation%20meeting%2C%20bright%20welcoming%20atmosphere%2C%20diverse%20people%2C%20professional%20business%20interaction%2C%20simple%20clean%20background&width=800&height=1000&seq=booking-process-001&orientation=portrait" 
                  alt="Booking Process" 
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl shadow-xl p-6 max-w-xs">
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="ri-check-line text-2xl text-green-600"></i>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">98%</div>
                    <div className="text-sm text-gray-600">Success Rate</div>
                  </div>
                </div>
                <p className="text-sm text-gray-600">Over 15,000 successful bookings completed</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Maintenance Section */}
      <section id="maintenance" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">24/7 Maintenance Support</h2>
            <p className="text-lg text-gray-600">Quick response times and professional service for all your property needs</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mb-6">
                <i className="ri-tools-line text-3xl text-teal-600"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Easy Request Submission</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Submit maintenance requests instantly through our platform with photo uploads and detailed descriptions
              </p>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-teal-500 mr-2"></i>
                  <span>Photo and video uploads</span>
                </li>
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-teal-500 mr-2"></i>
                  <span>Priority level selection</span>
                </li>
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-teal-500 mr-2"></i>
                  <span>Real-time status tracking</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mb-6">
                <i className="ri-time-line text-3xl text-amber-600"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Fast Response Time</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Our team responds to all requests within 24 hours, with emergency issues handled immediately
              </p>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-amber-500 mr-2"></i>
                  <span>Emergency 2-hour response</span>
                </li>
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-amber-500 mr-2"></i>
                  <span>Regular 24-hour response</span>
                </li>
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-amber-500 mr-2"></i>
                  <span>Scheduled maintenance</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
                <i className="ri-user-star-line text-3xl text-green-600"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Professional Technicians</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                All work performed by licensed, insured professionals with verified credentials and reviews
              </p>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span>Licensed &amp; insured</span>
                </li>
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span>Background checked</span>
                </li>
                <li className="flex items-center text-gray-700 text-sm">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span>Quality guaranteed</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-16 bg-white rounded-3xl p-12 shadow-lg">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-teal-600 mb-2">&lt;2hrs</div>
                <div className="text-gray-600">Emergency Response</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-teal-600 mb-2">24/7</div>
                <div className="text-gray-600">Support Available</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-teal-600 mb-2">5,000+</div>
                <div className="text-gray-600">Requests Completed</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-teal-600 mb-2">4.9/5</div>
                <div className="text-gray-600">Average Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">What Our Users Say</h2>
            <p className="text-lg text-gray-600">Real experiences from tenants and landlords using SmartRent</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className="ri-star-fill text-amber-400 text-xl"></i>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "SmartRent made finding my apartment so easy! The booking process was seamless, and the landlord was very responsive. Highly recommend!"
              </p>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-teal-600 font-bold">SJ</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Sarah Johnson</div>
                  <div className="text-sm text-gray-600">Tenant, Brooklyn</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className="ri-star-fill text-amber-400 text-xl"></i>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "As a landlord, SmartRent has simplified my property management. The maintenance tracking feature is a game-changer!"
              </p>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-teal-600 font-bold">MC</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Michael Chen</div>
                  <div className="text-sm text-gray-600">Landlord, Manhattan</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className="ri-star-fill text-amber-400 text-xl"></i>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "The platform is user-friendly and secure. I found my dream apartment within a week. The support team was amazing!"
              </p>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-teal-600 font-bold">EP</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Emily Parker</div>
                  <div className="text-sm text-gray-600">Tenant, Queens</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className="ri-star-fill text-amber-400 text-xl"></i>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "Managing multiple properties has never been easier. The dashboard gives me all the insights I need at a glance."
              </p>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-teal-600 font-bold">DW</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">David Williams</div>
                  <div className="text-sm text-gray-600">Landlord, Chicago</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className="ri-star-fill text-amber-400 text-xl"></i>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "The maintenance request system is fantastic. Issues are resolved quickly, and I always know the status of my requests."
              </p>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-teal-600 font-bold">LM</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Lisa Martinez</div>
                  <div className="text-sm text-gray-600">Tenant, Bronx</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className="ri-star-fill text-amber-400 text-xl"></i>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "SmartRent connected me with quality tenants quickly. The screening process gives me peace of mind about who I rent to."
              </p>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-teal-600 font-bold">JT</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">James Thompson</div>
                  <div className="text-sm text-gray-600">Landlord, Boston</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://readdy.ai/api/search-image?query=Modern%20city%20skyline%20at%20dusk%20with%20warm%20golden%20hour%20lighting%2C%20urban%20downtown%20buildings%20silhouette%2C%20beautiful%20sunset%20sky%20with%20soft%20clouds%2C%20architectural%20cityscape%20panorama%2C%20professional%20real%20estate%20background%2C%20cinematic%20atmosphere%2C%20wide%20angle%20view%2C%20simple%20clean%20composition&width=1920&height=800&seq=cta-bg-001&orientation=landscape" 
            alt="CTA Background" 
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/70 via-slate-900/60 to-slate-900/70"></div>
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-8 md:mb-0">
              <h2 className="text-6xl font-bold text-white mb-4 lowercase" style={{ fontFamily: 'Georgia, serif' }}>
                ready to find your next home?
              </h2>
              <div className="h-1 w-32 bg-teal-500"></div>
            </div>

            <div className="text-right">
              <p className="text-2xl text-white mb-2 font-light">Join thousands of satisfied tenants</p>
              <p className="text-2xl text-white font-light">and landlords on SmartRent today</p>
            </div>
          </div>

          <div className="mt-16">
            <Link to="/signup" className="inline-flex items-center bg-white rounded-full overflow-hidden hover:scale-105 transition-transform shadow-2xl">
              <span className="px-10 py-5 text-teal-600 text-lg font-bold">Get Started</span>
              <div className="w-14 h-14 bg-teal-500 flex items-center justify-center">
                <i className="ri-arrow-right-line text-2xl text-white"></i>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white m-6 rounded-3xl relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-white/5 font-black text-9xl md:text-[180px] leading-none pointer-events-none select-none">
          SMARTRENT
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-8 py-16">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <img src="https://public.readdy.ai/ai/img_res/8ac537f6-3690-4103-bfd7-baaca2c126cd.png" alt="SmartRent Logo" className="h-10 w-10 object-contain" />
                <span className="text-2xl font-bold">SmartRent</span>
              </div>
              <p className="text-gray-400 leading-relaxed mb-6">
                Connecting tenants with quality properties and simplifying property management for landlords.
              </p>
              <div className="flex items-center space-x-4">
                <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-teal-500 rounded-full flex items-center justify-center transition-colors cursor-pointer">
                  <i className="ri-facebook-fill"></i>
                </a>
                <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-teal-500 rounded-full flex items-center justify-center transition-colors cursor-pointer">
                  <i className="ri-twitter-fill"></i>
                </a>
                <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-teal-500 rounded-full flex items-center justify-center transition-colors cursor-pointer">
                  <i className="ri-instagram-fill"></i>
                </a>
                <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-teal-500 rounded-full flex items-center justify-center transition-colors cursor-pointer">
                  <i className="ri-linkedin-fill"></i>
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-6">Platform</h3>
              <ul className="space-y-4">
                <li><a href="#properties" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>Browse Properties</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
                <li><Link to="/list-property" className="text-gray-400 hover:text-white transition-colors flex items-center group">
                  <span>List Property</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </Link></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>How It Works</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>Pricing</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>Success Stories</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-6">Resources</h3>
              <ul className="space-y-4">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>Help Center</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>Landlord Guide</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>Tenant Guide</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>Blog</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors flex items-center group cursor-pointer">
                  <span>API Documentation</span>
                  <i className="ri-arrow-right-line ml-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-6">Stay Updated</h3>
              <p className="text-gray-400 text-sm mb-4">Get the latest properties and platform updates</p>
              <form onSubmit={handleNewsletterSubmit} className="relative" data-readdy-form id="newsletter-form">
                <input 
                  type="email" 
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email" 
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-full text-white placeholder-gray-500 focus:outline-none focus:border-teal-500 pr-12 text-sm"
                  required
                />
                <button type="submit" className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 bg-teal-500 hover:bg-teal-600 rounded-full flex items-center justify-center transition-colors cursor-pointer">
                  <i className="ri-arrow-right-line text-white"></i>
                </button>
              </form>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between text-sm text-gray-400">
              <div className="mb-4 md:mb-0">
                © 2024 SmartRent. All rights reserved.
              </div>
              <div className="flex items-center space-x-6">
                <a href="#" className="hover:text-white transition-colors cursor-pointer">Terms of Service</a>
                <a href="#" className="hover:text-white transition-colors cursor-pointer">Privacy Policy</a>
                <a href="https://readdy.ai/?origin=logo" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Powered by Readdy</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
