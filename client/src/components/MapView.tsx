'use client';

import React, { useEffect, useState } from 'react';
import { X, MapPin, DollarSign, Bed, Bath, Loader2 } from 'lucide-react';
import { useProperties } from '@/context/PropertyContext';
import Link from 'next/link';
import { GeocodingService } from '@/services/geocoding';

// Dynamically import Leaflet components to avoid SSR issues
let MapContainer: any, TileLayer: any, Marker: any, Popup: any, L: any;

// Initialize Leaflet only on client side
const initializeLeaflet = async () => {
  if (typeof window !== 'undefined') {
    const leaflet = await import('leaflet');
    const reactLeaflet = await import('react-leaflet');
    
    L = leaflet.default;
    MapContainer = reactLeaflet.MapContainer;
    TileLayer = reactLeaflet.TileLayer;
    Marker = reactLeaflet.Marker;
    Popup = reactLeaflet.Popup;
    
    // Import CSS
    await import('leaflet/dist/leaflet.css');
    await import('../styles/map.css');
    
    // Fix for default markers in React Leaflet
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }
};

// Custom property marker icon
const createPropertyIcon = (price: number) => {
  if (!L) return null;
  return L.divIcon({
    className: 'custom-property-marker',
    html: `
      <div class="bg-blue-600 text-white px-2 py-1 rounded-lg shadow-lg font-semibold text-xs whitespace-nowrap">
        $${price.toLocaleString()}
      </div>
    `,
    iconSize: [60, 30],
    iconAnchor: [30, 30],
  });
};

interface MapViewProps {
  isOpen: boolean;
  onClose: () => void;
}

const MapView: React.FC<MapViewProps> = ({ isOpen, onClose }) => {
  const { filteredProperties } = useProperties();
  const [isMounted, setIsMounted] = useState(false);
  const [isLeafletLoaded, setIsLeafletLoaded] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodedProperties, setGeocodedProperties] = useState<Array<{
    id: string;
    lat: number;
    lng: number;
  }>>([]);

  useEffect(() => {
    const loadLeaflet = async () => {
      await initializeLeaflet();
      setIsLeafletLoaded(true);
      setIsMounted(true);
    };
    
    if (isOpen) {
      loadLeaflet();
    }
  }, [isOpen]);

  // Geocode properties when component opens
  useEffect(() => {
    if (isOpen && filteredProperties.length > 0 && isLeafletLoaded) {
      geocodeProperties();
    }
  }, [isOpen, filteredProperties, isLeafletLoaded]);

  const geocodeProperties = async () => {
    setIsGeocoding(true);
    try {
      const results = await GeocodingService.geocodeMultipleAddresses(filteredProperties);
      const validResults = results.filter(result => result !== null) as Array<{
        id: string;
        lat: number;
        lng: number;
      }>;
      setGeocodedProperties(validResults);
    } catch (error) {
      console.error('Error geocoding properties:', error);
    } finally {
      setIsGeocoding(false);
    }
  };

  // Get properties with coordinates (either from database or geocoded)
  const getPropertiesWithCoords = () => {
    return filteredProperties.map(property => {
      // Check if property already has coordinates
      if (property.lat && property.lng) {
        return { ...property, lat: property.lat, lng: property.lng };
      }
      
      // Check if we have geocoded coordinates for this property
      const geocoded = geocodedProperties.find(g => g.id === property.id);
      if (geocoded) {
        return { ...property, lat: geocoded.lat, lng: geocoded.lng };
      }
      
      return null;
    }).filter(property => property !== null && property.lat && property.lng);
  };

  const propertiesWithCoords = getPropertiesWithCoords();

  // Calculate map center based on properties
  const getMapCenter = (): [number, number] => {
    if (propertiesWithCoords.length === 0) {
      return [43.6532, -79.3832]; // Default to Toronto
    }
    
    const avgLat = propertiesWithCoords.reduce((sum, prop) => sum + (prop.lat || 0), 0) / propertiesWithCoords.length;
    const avgLng = propertiesWithCoords.reduce((sum, prop) => sum + (prop.lng || 0), 0) / propertiesWithCoords.length;
    
    return [avgLat, avgLng];
  };

  // Geocoding function for properties without coordinates
  const geocodeAddress = async (address: string, city: string, state: string, country: string) => {
    try {
      const fullAddress = `${address}, ${city}, ${state}, ${country}`;
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&limit=1`);
      const data = await response.json();
      
      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
      }
    } catch (error) {
      console.error('Geocoding error:', error);
    }
    return null;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold">Properties Map</h2>
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
              {propertiesWithCoords.length} properties
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
          {!isLeafletLoaded ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Loader2 className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Loading Map</h3>
                <p className="text-gray-500">Initializing map components...</p>
              </div>
            </div>
          ) : isGeocoding ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Loader2 className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Loading Map</h3>
                <p className="text-gray-500">Finding property locations...</p>
              </div>
            </div>
          ) : propertiesWithCoords.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">No Properties Found</h3>
                <p className="text-gray-500">No properties could be located on the map.</p>
              </div>
            </div>
          ) : (
            <MapContainer
              center={getMapCenter()}
              zoom={12}
              style={{ height: '100%', width: '100%' }}
              className="rounded-b-xl"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {propertiesWithCoords.map((property) => {
                const icon = createPropertyIcon(property.price);
                return (
                <Marker
                  key={property.id}
                  position={[property.lat!, property.lng!]}
                  icon={icon || undefined}
                >
                  <Popup className="custom-popup">
                    <div className="p-2 min-w-[250px]">
                      {/* Property Image */}
                      {property.photos && property.photos.length > 0 && (
                        <div className="mb-3">
                          <img
                            src={property.photos[0]}
                            alt={property.address}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                        </div>
                      )}
                      
                      {/* Property Details */}
                      <h3 className="font-semibold text-lg mb-2 text-gray-800">
                        {property.address}
                      </h3>
                      
                      <div className="space-y-1 mb-3">
                        <div className="flex items-center gap-2 text-gray-600">
                          <DollarSign className="w-4 h-4" />
                          <span className="font-semibold text-green-600">
                            ${property.price.toLocaleString()}/month
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Bed className="w-4 h-4" />
                            <span>{property.bedrooms} bed</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Bath className="w-4 h-4" />
                            <span>{property.bathrooms} bath</span>
                          </div>
                        </div>
                        
                        <div className="text-sm text-gray-500">
                          {property.city}, {property.state}
                        </div>
                      </div>
                      
                      {/* View Details Button */}
                      <Link
                        href={`/properties/${property.id}`}
                        className="block w-full bg-blue-600 text-white text-center py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        View Details
                      </Link>
                    </div>
                  </Popup>
                </Marker>
                );
              })}
            </MapContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapView; 