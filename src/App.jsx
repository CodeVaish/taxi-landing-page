import React, { useState, useEffect, useRef } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Polyline } from '@react-google-maps/api';
import { MapPin, Clock, User, Car, CreditCard, Phone, Mail, AlertCircle, CheckCircle, Navigation } from 'lucide-react';

const GOOGLE_MAPS_API_KEY = "AIzaSyB4rilTPZoZBVoOgZHcOzwmbUp8PfwpgAE";
const POLLING_INTERVAL = 30000; // 30 seconds

const mapContainerStyle = {
  height: '100%',
  width: '100%',
};

const mapOptions = {
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
  disableDefaultUI: false,
};

function App() {
  const mapRef = useRef(null);
  const [tripData, setTripData] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);
  const [isExpired, setIsExpired] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');

  // Load Google Maps
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });

  // Mock trip data - Replace with actual API call
  useEffect(() => {
    // TODO: Replace with actual API call
    // const tripId = new URLSearchParams(window.location.search).get('tripId');
    // fetch(`/api/trip/${tripId}`).then(res => res.json()).then(setTripData);

    const mockTripData = {
      tripId: 'TRIP123456',
      status: 'ongoing', // 'ongoing', 'completed', 'expired'
      pickup: {
        location: 'Railway Station, Sitabuldi, Nagpur',
        coordinates: { lat: 21.1458, lng: 79.0882 },
        time: '10:30 AM',
      },
      stops: [
        {
          location: 'Variety Square, Nagpur',
          coordinates: { lat: 21.1389, lng: 79.0950 },
          time: '10:45 AM',
        },
      ],
      drop: {
        location: 'Airport, Nagpur',
        coordinates: { lat: 21.0922, lng: 79.0471 },
        time: 'Expected: 11:30 AM',
      },
      tripStartTime: '2026-02-04T10:30:00',
      tripEndTime: null, // null if ongoing
      driver: {
        name: 'Rajesh Kumar',
        photo: 'https://ui-avatars.com/api/?name=Rajesh+Kumar&background=FF8C12&color=fff&size=200',
      },
      cab: {
        type: 'Sedan',
        model: 'Honda City',
        number: 'MH-31-AB-1234',
        color: 'White',
      },
      payment: {
        advanceAmount: 500,
        totalAmount: 1200,
        mode: 'UPI',
      },
      currentLocation: { lat: 21.1420, lng: 79.0900 },
    };

    setTripData(mockTripData);
    setLiveLocation(mockTripData.currentLocation);
  }, []);

  // Poll for live location every 30 seconds
  useEffect(() => {
    if (!tripData || tripData.status !== 'ongoing') return;

    const interval = setInterval(() => {
      // TODO: Replace with actual socket/API call
      // fetch(`/api/trip/${tripData.tripId}/location`).then(res => res.json()).then(setLiveLocation);
      
      // Simulate movement
      setLiveLocation((prev) => ({
        lat: prev.lat + (Math.random() - 0.5) * 0.002,
        lng: prev.lng + (Math.random() - 0.5) * 0.002,
      }));
    }, POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, [tripData]);

  // Check for expiry (3 hours after trip end)
  useEffect(() => {
    if (!tripData || !tripData.tripEndTime) return;

    const checkExpiry = () => {
      const endTime = new Date(tripData.tripEndTime);
      const expiryTime = new Date(endTime.getTime() + 3 * 60 * 60 * 1000);
      const now = new Date();

      if (now >= expiryTime) {
        setIsExpired(true);
        setTimeRemaining('');
      } else {
        const diff = expiryTime - now;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeRemaining(`${hours}h ${minutes}m`);
      }
    };

    checkExpiry();
    const interval = setInterval(checkExpiry, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [tripData]);

  // Update map center when location changes
  useEffect(() => {
    if (liveLocation && mapRef.current) {
      mapRef.current.panTo(liveLocation);
    }
  }, [liveLocation]);

  const onLoad = (map) => {
    mapRef.current = map;
  };

  // Loading state
  if (!isLoaded || !tripData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg font-medium">Loading trip details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (loadError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Map</h2>
          <p className="text-gray-600">Please check your internet connection and try again.</p>
        </div>
      </div>
    );
  }

  // Expired state
  if (isExpired) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
          <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Trip Link Expired</h2>
          <p className="text-gray-600 mb-6">
            This trip sharing link has expired. Trip links are valid for 3 hours after trip completion.
          </p>
          <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
            <p className="text-sm text-gray-700">
              <strong>Trip ID:</strong> {tripData.tripId}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const routeCoordinates = [
    tripData.pickup.coordinates,
    ...(tripData.stops?.map((stop) => stop.coordinates) || []),
    tripData.drop.coordinates,
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-2 rounded-xl">
                <Navigation className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Live Trip Tracking</h1>
                <p className="text-sm text-gray-500">Trip ID: {tripData.tripId}</p>
              </div>
            </div>
            {tripData.status === 'ongoing' && (
              <div className="flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-700 font-semibold text-sm">Live</span>
              </div>
            )}
            {tripData.status === 'completed' && timeRemaining && (
              <div className="bg-orange-100 px-4 py-2 rounded-full">
                <span className="text-orange-700 font-semibold text-sm">
                  Expires in {timeRemaining}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Map Section */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="h-[400px] sm:h-[500px] lg:h-[600px] relative">
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={liveLocation || tripData.pickup.coordinates}
              zoom={13}
              onLoad={onLoad}
              options={mapOptions}
            >
              {/* Pickup Marker */}
              <Marker
                position={tripData.pickup.coordinates}
                icon={{
                  path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
                  fillColor: '#10B981',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 2,
                  anchor: new window.google.maps.Point(12, 22),
                }}
              />

              {/* Stop Markers */}
              {tripData.stops?.map((stop, index) => (
                <Marker
                  key={index}
                  position={stop.coordinates}
                  icon={{
                    path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
                    fillColor: '#F59E0B',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                    scale: 1.5,
                    anchor: new window.google.maps.Point(12, 22),
                  }}
                  label={{
                    text: `${index + 1}`,
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                />
              ))}

              {/* Drop Marker */}
              <Marker
                position={tripData.drop.coordinates}
                icon={{
                  path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
                  fillColor: '#EF4444',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 2,
                  anchor: new window.google.maps.Point(12, 22),
                }}
              />

              {/* Live Cab Location */}
              {tripData.status === 'ongoing' && liveLocation && (
                <Marker
                  position={liveLocation}
                  icon={{
                    url: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyNCIgcj0iMjAiIGZpbGw9IiNGRjhDMTIiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iNCIvPgo8cGF0aCBkPSJNMjQgMTJMMjggMjBIMzJMMjQgMzJMMjAgMjRIMTZMMjQgMTJaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4=',
                    scaledSize: new window.google.maps.Size(48, 48),
                    anchor: new window.google.maps.Point(24, 24),
                  }}
                  animation={window.google.maps.Animation.DROP}
                />
              )}

              {/* Route Polyline */}
              <Polyline
                path={routeCoordinates}
                options={{
                  strokeColor: '#FF8C12',
                  strokeOpacity: 0.8,
                  strokeWeight: 4,
                }}
              />
            </GoogleMap>

            {/* Status Badge Overlay */}
            {tripData.status === 'completed' && (
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white shadow-lg rounded-full px-6 py-3 flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="font-semibold text-gray-800">Trip Completed</span>
              </div>
            )}
          </div>
        </div>

        {/* Trip Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Route Details */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <MapPin className="w-6 h-6 text-orange-500 mr-2" />
              Trip Route
            </h2>

            <div className="space-y-6">
              {/* Pickup */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 font-medium">Pickup Location</p>
                  <p className="text-gray-800 font-semibold">{tripData.pickup.location}</p>
                  <p className="text-sm text-gray-600 mt-1 flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {tripData.pickup.time}
                  </p>
                </div>
              </div>

              {/* Stops */}
              {tripData.stops?.map((stop, index) => (
                <div key={index} className="flex items-start space-x-4 pl-6 border-l-2 border-dashed border-gray-300 ml-6">
                  <div className="flex-shrink-0 w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center -ml-[33px]">
                    <span className="text-orange-600 font-bold text-sm">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500 font-medium">Stop {index + 1}</p>
                    <p className="text-gray-800 font-semibold">{stop.location}</p>
                    {stop.time && (
                      <p className="text-sm text-gray-600 mt-1 flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {stop.time}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {/* Drop */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 font-medium">Drop Location</p>
                  <p className="text-gray-800 font-semibold">{tripData.drop.location}</p>
                  <p className="text-sm text-gray-600 mt-1 flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {tripData.drop.time}
                  </p>
                </div>
              </div>
            </div>

            {/* Trip Timeline */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 mb-1">Trip Started</p>
                  <p className="text-lg font-bold text-green-700">
                    {new Date(tripData.tripStartTime).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(tripData.tripStartTime).toLocaleDateString('en-US', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div
                  className={`${
                    tripData.status === 'completed' ? 'bg-blue-50' : 'bg-gray-50'
                  } rounded-xl p-4`}
                >
                  <p className="text-sm text-gray-600 mb-1">
                    {tripData.status === 'completed' ? 'Trip Ended' : 'Expected End'}
                  </p>
                  <p
                    className={`text-lg font-bold ${
                      tripData.status === 'completed' ? 'text-blue-700' : 'text-gray-700'
                    }`}
                  >
                    {tripData.tripEndTime
                      ? new Date(tripData.tripEndTime).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : tripData.drop.time}
                  </p>
                  {tripData.tripEndTime && (
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(tripData.tripEndTime).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Driver & Cab Details + Payment */}
          <div className="space-y-6">
            {/* Driver & Cab Card */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <User className="w-6 h-6 text-orange-500 mr-2" />
                Driver & Cab Details
              </h2>

              {/* Driver Info */}
              <div className="flex items-center space-x-4 mb-6">
                <img
                  src={tripData.driver.photo}
                  alt={tripData.driver.name}
                  className="w-16 h-16 rounded-full border-4 border-orange-100"
                />
                <div>
                  <p className="text-sm text-gray-500">Driver</p>
                  <p className="text-lg font-bold text-gray-800">{tripData.driver.name}</p>
                </div>
              </div>

              {/* Cab Details */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 space-y-3">
                <div className="flex items-center text-gray-700">
                  <Car className="w-5 h-5 text-orange-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Vehicle</p>
                    <p className="font-semibold">
                      {tripData.cab.model} ({tripData.cab.type})
                    </p>
                  </div>
                </div>
                <div className="flex items-center text-gray-700">
                  <div className="w-5 h-5 mr-3 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Color</p>
                    <p className="font-semibold">{tripData.cab.color}</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-3 text-center mt-3">
                  <p className="text-sm text-gray-600 mb-1">Vehicle Number</p>
                  <p className="text-2xl font-bold text-gray-800 tracking-wider">
                    {tripData.cab.number}
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Card */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <CreditCard className="w-6 h-6 text-orange-500 mr-2" />
                Payment Details
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-gray-600">Payment Mode</span>
                  <span className="font-semibold text-gray-800">{tripData.payment.mode}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="font-semibold text-gray-800">₹{tripData.payment.totalAmount}</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-gray-600">Advance Paid</span>
                  <span className="font-bold text-green-600 text-lg">
                    ₹{tripData.payment.advanceAmount}
                  </span>
                </div>
                <div className="bg-orange-50 rounded-xl p-4 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">Remaining</span>
                    <span className="font-bold text-orange-600 text-xl">
                      ₹{tripData.payment.totalAmount - tripData.payment.advanceAmount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-xl p-8 text-white">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-center">Need Help?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all">
                <div className="flex items-center space-x-4">
                  <div className="bg-white/20 rounded-full p-3">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm opacity-90">24/7 Support</p>
                    <a
                      href="tel:+911234567890"
                      className="text-xl font-bold hover:underline"
                    >
                      +91 12345 67890
                    </a>
                  </div>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all">
                <div className="flex items-center space-x-4">
                  <div className="bg-white/20 rounded-full p-3">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm opacity-90">Email Support</p>
                    <a
                      href="mailto:support@taxibooking.com"
                      className="text-xl font-bold hover:underline break-all"
                    >
                      support@taxibooking.com
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-center mt-6 text-sm opacity-90">
              Our support team is available 24/7 to assist you with any queries or concerns.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm opacity-75">
            © 2026 Taxi Booking App. All rights reserved.
          </p>
          <p className="text-xs opacity-50 mt-2">
            Trip sharing links expire 3 hours after trip completion for security purposes.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;