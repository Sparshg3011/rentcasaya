// Geocoding service using OpenStreetMap Nominatim API
interface GeocodeResult {
  lat: number;
  lng: number;
}

interface NominatimResponse {
  lat: string;
  lon: string;
  display_name: string;
}

export class GeocodingService {
  private static readonly BASE_URL = 'https://nominatim.openstreetmap.org/search';
  private static readonly RATE_LIMIT_DELAY = 1000; // 1 second between requests
  private static lastRequestTime = 0;

  private static async rateLimitedFetch(url: string): Promise<Response> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.RATE_LIMIT_DELAY) {
      await new Promise(resolve => setTimeout(resolve, this.RATE_LIMIT_DELAY - timeSinceLastRequest));
    }
    
    this.lastRequestTime = Date.now();
    return fetch(url);
  }

  static async geocodeAddress(
    address: string,
    city: string,
    state: string,
    country: string
  ): Promise<GeocodeResult | null> {
    try {
      const fullAddress = `${address}, ${city}, ${state}, ${country}`;
      const encodedAddress = encodeURIComponent(fullAddress);
      const url = `${this.BASE_URL}?format=json&q=${encodedAddress}&limit=1&addressdetails=1`;
      
      const response = await this.rateLimitedFetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: NominatimResponse[] = await response.json();
      
      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
      }
      
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  }

  static async geocodeMultipleAddresses(
    properties: Array<{
      id: string;
      address: string;
      city: string;
      state: string;
      country: string;
      lat?: number | null;
      lng?: number | null;
    }>
  ): Promise<Array<{ id: string; lat: number; lng: number } | null>> {
    const results: Array<{ id: string; lat: number; lng: number } | null> = [];
    
    for (const property of properties) {
      // Skip if property already has coordinates
      if (property.lat && property.lng) {
        results.push({
          id: property.id,
          lat: property.lat,
          lng: property.lng
        });
        continue;
      }
      
      const coords = await this.geocodeAddress(
        property.address,
        property.city,
        property.state,
        property.country
      );
      
      if (coords) {
        results.push({
          id: property.id,
          lat: coords.lat,
          lng: coords.lng
        });
      } else {
        results.push(null);
      }
    }
    
    return results;
  }
} 