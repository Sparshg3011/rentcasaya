export interface AddPropertyPayload {
  address: string;
  price: number;
  description?: string;
  photos?: any;
  bedrooms: number;
  bathrooms?: number;
  lat?: number;
  lng?: number;
}

export interface UpdatePropertyPayload {
  address?: string;
  price?: number;
  bedrooms?: number;
  bathrooms?: number;
  description?: string;
  photos?: any;
  lat?: number;
  lng?: number;
} 