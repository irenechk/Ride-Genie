export enum RideStatus {
  IDLE = 'IDLE',
  SELECTING_DESTINATION = 'SELECTING_DESTINATION',
  SELECTING_VEHICLE = 'SELECTING_VEHICLE',
  FINDING_DRIVER = 'FINDING_DRIVER',
  ON_TRIP = 'ON_TRIP',
  PAYMENT = 'PAYMENT',
  RATING = 'RATING',
  COMPLETED = 'COMPLETED',
}

export interface Driver {
  id: string;
  name: string;
  rating: number;
  carModel: string;
  carColor: string;
  plateNumber: string;
  photoUrl: string;
}

export interface VehicleOption {
  id: string;
  name: string;
  price: number; // Base price or Price per day
  eta: number; // minutes
  capacity: number;
  image: string;
  description: string;
  type?: string;
}

export interface TripDetails {
  pickup: string;
  dropoff: string;
  vehicle?: VehicleOption;
  driver?: Driver;
  fare?: number;
  progress: number; // 0 to 100
  destinationInfo?: string; // Content from Gemini
  bookingType: 'ride' | 'rental';
  rentalDays?: number;
  otp?: string;
  rideStarted?: boolean;
}

export interface User {
  email: string;
  name: string;
  phone: string;
}