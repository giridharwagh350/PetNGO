import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { FaSearch, FaFilter, FaLocationArrow, FaPaw, FaHeart, FaMapMarkerAlt, FaCrosshairs, FaRoute } from "react-icons/fa";
import "leaflet/dist/leaflet.css";

// Fix for default markers in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapEvents({ onMapClick, onLocationFound }) {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    },
    locationfound: (e) => {
      onLocationFound(e.latlng);
    },
  });
  return null;
}

function MapPage() {
  const [searchLocation, setSearchLocation] = useState('');
  const [petType, setPetType] = useState('all');
  const [selectedRadius, setSelectedRadius] = useState('10');
  const [userLocation, setUserLocation] = useState([19.07, 72.87]);
  const [mapCenter, setMapCenter] = useState([19.07, 72.87]);
  const [isLocating, setIsLocating] = useState(false);
  const [searchRadius, setSearchRadius] = useState(10);
  const [petAge, setPetAge] = useState('all');
  const [petSize, setPetSize] = useState('all');
  const [showRadiusCircle, setShowRadiusCircle] = useState(false);
  const [mapLoading, setMapLoading] = useState(true);
  const [animateStats, setAnimateStats] = useState(false);
  const [hoveredPet, setHoveredPet] = useState(null);
  const [searchAnimating, setSearchAnimating] = useState(false);
  
  // Sample pet data
  const pets = [
    { id: 1, name: 'Buddy', type: 'dog', breed: 'Labrador', age: 2, status: 'Available', lat: 19.07, lng: 72.87, distance: '0.5 km' },
    { id: 2, name: 'Whiskers', type: 'cat', breed: 'Persian', age: 1, status: 'Available', lat: 19.08, lng: 72.88, distance: '1.2 km' },
    { id: 3, name: 'Charlie', type: 'dog', breed: 'Beagle', age: 3, status: 'Available', lat: 19.06, lng: 72.86, distance: '2.1 km' },
    { id: 4, name: 'Luna', type: 'cat', breed: 'Siamese', age: 2, status: 'Available', lat: 19.09, lng: 72.89, distance: '3.5 km' },
  ];

  const filteredPets = pets.filter(pet => {
    const typeMatch = petType === 'all' || pet.type === petType;
    const ageMatch = petAge === 'all' || 
      (petAge === 'young' && pet.age <= 2) ||
      (petAge === 'adult' && pet.age > 2 && pet.age <= 7) ||
      (petAge === 'senior' && pet.age > 7);
    return typeMatch && ageMatch;
  });

  const getPetIcon = (type) => {
    return type === 'dog' ? '🐕' : '🐈';
  };

  const getCurrentLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newLocation = [latitude, longitude];
          setUserLocation(newLocation);
          setMapCenter(newLocation);
          setIsLocating(false);
          setShowRadiusCircle(true);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsLocating(false);
          alert('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      setIsLocating(false);
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleLocationSearch = async () => {
    if (searchLocation.trim()) {
      try {
        // In a real app, you'd use a geocoding API like Google Maps or OpenStreetMap Nominatim
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchLocation)}`);
        const data = await response.json();
        
        if (data && data.length > 0) {
          const { lat, lon } = data[0];
          const newLocation = [parseFloat(lat), parseFloat(lon)];
          setMapCenter(newLocation);
          setUserLocation(newLocation);
          setShowRadiusCircle(true);
        } else {
          alert('Location not found. Please try a different search term.');
        }
      } catch (error) {
        console.error('Error searching location:', error);
        alert('Error searching location. Please try again.');
      }
    }
  };

  const handleMapClick = (latlng) => {
    const newLocation = [latlng.lat, latlng.lng];
    setUserLocation(newLocation);
    setMapCenter(newLocation);
    setShowRadiusCircle(true);
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const petsWithDistance = filteredPets.map(pet => ({
    ...pet,
    distance: calculateDistance(userLocation[0], userLocation[1], pet.lat, pet.lng),
    withinRadius: calculateDistance(userLocation[0], userLocation[1], pet.lat, pet.lng) <= searchRadius
  })).filter(pet => pet.withinRadius);

  // Initialize animations
  React.useEffect(() => {
    setTimeout(() => {
      setMapLoading(false);
      setTimeout(() => {
        setAnimateStats(true);
      }, 500);
    }, 1000);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 pt-20 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Find Pets Near You 🐾
          </h1>
          <p className="text-gray-600">Discover your perfect companion in your neighborhood</p>
        </div>

        {/* Enhanced Search and Filter Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Real-Time Pet Search</h3>
            <p className="text-sm text-gray-600">Search any location or use your current location to find pets nearby</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Enter city, address, or zip code..."
                className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLocationSearch()}
              />
            </div>

            <select
              className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={petType}
              onChange={(e) => setPetType(e.target.value)}
            >
              <option value="all">All Pets 🐾</option>
              <option value="dog">Dogs Only 🐕</option>
              <option value="cat">Cats Only 🐈</option>
            </select>

            <select
              className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchRadius}
              onChange={(e) => setSearchRadius(parseInt(e.target.value))}
            >
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="25">Within 25 km</option>
              <option value="50">Within 50 km</option>
            </select>

            <div className="flex gap-2">
              <button 
                onClick={handleLocationSearch}
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-2"
              >
                <FaSearch />
                Search Location
              </button>
              <button 
                onClick={getCurrentLocation}
                disabled={isLocating}
                className="bg-green-600 text-white px-4 py-3 rounded-xl hover:bg-green-700 transition disabled:bg-gray-400"
              >
                {isLocating ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <FaCrosshairs />
                )}
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={petAge}
              onChange={(e) => setPetAge(e.target.value)}
            >
              <option value="all">All Ages</option>
              <option value="young">Young (0-2 years)</option>
              <option value="adult">Adult (3-7 years)</option>
              <option value="senior">Senior (8+ years)</option>
            </select>

            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={petSize}
              onChange={(e) => setPetSize(e.target.value)}
            >
              <option value="all">All Sizes</option>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="showRadius"
                checked={showRadiusCircle}
                onChange={(e) => setShowRadiusCircle(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <label htmlFor="showRadius" className="text-sm text-gray-700">
                Show search radius on map
              </label>
            </div>
          </div>
        </div>

        {mapLoading ? (
          <div className="flex flex-col justify-center items-center h-96 space-y-6">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-200 border-t-green-600"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <FaPaw className="text-green-600 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <div className="flex space-x-2 justify-center">
                <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <p className="text-gray-600 font-medium animate-pulse">Finding pets near you...</p>
              <p className="text-sm text-gray-500">Scanning your area 🗺️</p>
            </div>
          </div>
        ) : (
          <>
            {/* Animated Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div 
                className={`bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '0ms' }}
                onMouseEnter={() => setHoveredPet('pets')}
                onMouseLeave={() => setHoveredPet(null)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium mb-1 opacity-90">Pets Found</h3>
                    <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                      {petsWithDistance.length}
                    </p>
                    <p className="text-xs opacity-75">Within {searchRadius}km</p>
                  </div>
                  <div className={`w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center transition-transform duration-300 ${hoveredPet === 'pets' ? 'scale-125 rotate-12' : ''}`}>
                    <FaPaw className="text-xl" />
                  </div>
                </div>
              </div>
              
              <div 
                className={`bg-gradient-to-r from-green-500 to-green-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '100ms' }}
                onMouseEnter={() => setHoveredPet('available')}
                onMouseLeave={() => setHoveredPet(null)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium mb-1 opacity-90">Available</h3>
                    <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                      {petsWithDistance.filter(p => p.status === 'Available').length}
                    </p>
                    <p className="text-xs opacity-75">Ready for adoption</p>
                  </div>
                  <div className={`w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center transition-transform duration-300 ${hoveredPet === 'available' ? 'scale-125 rotate-12' : ''}`}>
                    <FaHeart className="text-xl" />
                  </div>
                </div>
              </div>
              
              <div 
                className={`bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '200ms' }}
                onMouseEnter={() => setHoveredPet('area')}
                onMouseLeave={() => setHoveredPet(null)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium mb-1 opacity-90">Search Area</h3>
                    <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                      {searchRadius} km
                    </p>
                    <p className="text-xs opacity-75">Radius</p>
                  </div>
                  <div className={`w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center transition-transform duration-300 ${hoveredPet === 'area' ? 'scale-125 rotate-12' : ''}`}>
                    <FaMapMarkerAlt className="text-xl" />
                  </div>
                </div>
              </div>

              <div 
                className={`bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl shadow-xl p-4 text-white transform transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer ${
                  animateStats ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: '300ms' }}
                onMouseEnter={() => setHoveredPet('distance')}
                onMouseLeave={() => setHoveredPet(null)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium mb-1 opacity-90">Avg Distance</h3>
                    <p className={`text-2xl font-bold transition-all duration-1000 ${animateStats ? 'scale-100' : 'scale-0'}`}>
                      {petsWithDistance.length > 0 
                        ? (petsWithDistance.reduce((sum, pet) => sum + pet.distance, 0) / petsWithDistance.length).toFixed(1)
                        : '0'
                      } km
                    </p>
                    <p className="text-xs opacity-75">From your location</p>
                  </div>
                  <div className={`w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center transition-transform duration-300 ${hoveredPet === 'distance' ? 'scale-125 rotate-12' : ''}`}>
                    <FaRoute className="text-xl" />
                  </div>
                </div>
              </div>
            </div>

        {/* Interactive Map and Pet List */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Enhanced Map */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all duration-700 hover:shadow-2xl">
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">Interactive Map</h3>
                        <p className="text-sm text-gray-600">Click anywhere to search that area</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse"></div>
                        <span className="text-gray-600">Your Location</span>
                        <div className="w-3 h-3 bg-green-600 rounded-full animate-pulse"></div>
                        <span className="text-gray-600">Pets</span>
                      </div>
                    </div>
                  </div>
                  <MapContainer
                    center={mapCenter}
                    zoom={13}
                    style={{ height: "500px", width: "100%" }}
                  >
                    <TileLayer 
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    
                    <MapEvents 
                      onMapClick={handleMapClick}
                      onLocationFound={(latlng) => {
                        setUserLocation([latlng.lat, latlng.lng]);
                        setMapCenter([latlng.lat, latlng.lng]);
                      }}
                    />
                    
                    {/* User location marker */}
                    <Marker position={userLocation}>
                      <Popup>
                        <div className="text-center p-3">
                          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white mx-auto mb-2 animate-pulse">
                            📍
                          </div>
                          <p className="font-semibold">Your Search Location</p>
                          <p className="text-sm text-gray-600">Click anywhere to move search center</p>
                          <p className="text-xs text-gray-500 mt-1">Radius: {searchRadius}km</p>
                        </div>
                      </Popup>
                    </Marker>

                    {/* Pet markers with distance */}
                    {petsWithDistance.map((pet) => (
                      <Marker key={pet.id} position={[pet.lat, pet.lng]}>
                        <Popup>
                          <div className="w-72 p-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-2xl">{getPetIcon(pet.type)}</span>
                                <h4 className="font-bold text-lg">{pet.name}</h4>
                              </div>
                              <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                {pet.distance.toFixed(1)} km
                              </span>
                            </div>
                            <div className="bg-gray-100 rounded-lg p-2 mb-2">
                              <img 
                                src={`https://via.placeholder.com/200x150?text=${pet.name}`} 
                                alt={pet.name} 
                                className="w-full h-32 object-cover rounded" 
                              />
                            </div>
                            <div className="space-y-1 text-sm">
                              <p><span className="font-semibold">Breed:</span> {pet.breed}</p>
                              <p><span className="font-semibold">Age:</span> {pet.age} years</p>
                              <p><span className="font-semibold">Distance:</span> {pet.distance.toFixed(1)} km away</p>
                              <p><span className="font-semibold">Status:</span> 
                                <span className="ml-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                                  {pet.status}
                                </span>
                              </p>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <button className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition text-sm transform hover:scale-105">
                                View Details →
                              </button>
                              <button className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition text-sm transform hover:scale-105">
                                Get Directions
                              </button>
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              </div>

              {/* Animated Pet List Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl shadow-xl p-6 transform transition-all duration-500 hover:shadow-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Nearby Pets</h3>
                    <span className="text-sm text-gray-500 bg-blue-100 px-2 py-1 rounded-full animate-pulse">
                      {petsWithDistance.length} found
                    </span>
                  </div>
                  
                  {petsWithDistance.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                        <FaPaw className="text-2xl text-gray-400" />
                      </div>
                      <p className="text-gray-500">No pets found in this area</p>
                      <p className="text-gray-400 text-sm mt-2">Try expanding your search radius or changing filters</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {petsWithDistance
                        .sort((a, b) => a.distance - b.distance)
                        .map((pet, index) => (
                        <div 
                          key={pet.id} 
                          className={`border rounded-xl p-4 hover:bg-gray-50 cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${
                            index === 0 ? 'border-blue-200 bg-blue-50' : 'border-gray-200'
                          } ${animateStats ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'}`}
                          style={{ transitionDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`text-2xl transform transition-transform duration-300 ${animateStats ? 'scale-100 rotate-0' : 'scale-0 rotate-180'}`} style={{ transitionDelay: `${index * 100 + 200}ms` }}>
                              {getPetIcon(pet.type)}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="font-semibold text-gray-800">{pet.name}</h4>
                                {index === 0 && (
                                  <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full animate-pulse">
                                    Closest
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">{pet.breed} • {pet.age} years</p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                  {pet.status}
                                </span>
                                <span className="text-xs text-gray-500 font-medium">
                                  {pet.distance.toFixed(1)} km away
                                </span>
                              </div>
                              <div className="mt-2 flex gap-2">
                                <button className="flex-1 bg-blue-600 text-white py-1 rounded text-xs hover:bg-blue-700 transition transform hover:scale-105">
                                  View Details
                                </button>
                                <button className="flex-1 bg-green-600 text-white py-1 rounded text-xs hover:bg-green-700 transition transform hover:scale-105">
                                  Contact
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Animated Map Tips */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg transform transition-all duration-500 hover:scale-105">
                    <h4 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                      <span className="animate-pulse">💡</span> Map Tips:
                    </h4>
                    <ul className="text-xs text-blue-700 space-y-1">
                      <li className="flex items-start gap-1">
                        <span className="animate-pulse">•</span>
                        <span>Click anywhere on map to search that area</span>
                      </li>
                      <li className="flex items-start gap-1">
                        <span className="animate-pulse">•</span>
                        <span>Use 📍 button to get your current location</span>
                      </li>
                      <li className="flex items-start gap-1">
                        <span className="animate-pulse">•</span>
                        <span>Adjust radius to find more pets</span>
                      </li>
                      <li className="flex items-start gap-1">
                        <span className="animate-pulse">•</span>
                        <span>Click on markers for pet details</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default MapPage;