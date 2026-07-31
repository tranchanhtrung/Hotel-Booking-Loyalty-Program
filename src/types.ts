export type TierName = 'Standard' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';

export interface LoyaltyTier {
  name: TierName;
  minPoints: number;
  discountRate: number; // e.g. 0.05 for 5%
  exclusiveDeal: string;
  color: string;
  bgColor: string;
  borderColor: string;
  iconName: string;
}

export interface Amenity {
  id: string;
  name: string;
  icon: string;
}

export interface Room {
  id: string;
  name: string;
  type: string;
  price: number; // per night in VND
  rating: number;
  reviewsCount: number;
  image: string;
  beds: string;
  capacity: number; // guests
  size: number; // m2
  amenities: string[];
  description: string;
  quantity: number; // Total number of rooms in this category
  isOutOfOrder?: boolean;
}

export interface Member {
  isLoggedIn: boolean;
  fullName: string;
  email: string;
  phone: string;
  points: number;
  tier: TierName;
  joinedDate: string;
  isAdmin?: boolean;
}

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  roomType: string;
  roomPrice: number;
  image: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalGuests: number;
  originalAmount: number;
  discountAmount: number;
  pointsRedeemed: number;
  pointsRedeemedValue: number;
  finalAmount: number;
  earnedPoints: number;
  paymentMethod: string;
  paymentCardLast4: string;
  bookingTime: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled' | 'No show';
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  guestNotes?: string;
}

export interface FilterOptions {
  searchQuery: string;
  priceRange: [number, number];
  amenities: string[];
  minCapacity: number;
}
