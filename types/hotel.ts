export const employeeRoleNames = [
  "Manager",
  "Front Desk",
  "Housekeeping",
  "Concierge",
] as const;

export const paymentMethods = ["CARD", "CASH", "DEBIT", "ONLINE"] as const;

export type EmployeeRoleName = (typeof employeeRoleNames)[number];
export type PaymentMethod = (typeof paymentMethods)[number];

export type Option = {
  value: string;
  label: string;
};

export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string[]>;
};

export type RoomSearchFilters = {
  startDate?: string;
  endDate?: string;
  capacity?: number;
  area?: string;
  chainId?: number;
  category?: number;
  minPrice?: number;
  maxPrice?: number;
  minHotelRooms?: number;
  maxHotelRooms?: number;
};

export type SearchRoomResult = {
  roomId: number;
  roomNumber: string;
  capacity: number;
  pricePerNight: number;
  isExtendable: boolean;
  hasSeaView: boolean;
  hasMountainView: boolean;
  damageNotes: string | null;
  hotelId: number;
  hotelName: string;
  area: string;
  category: number;
  chainId: number;
  chainName: string;
  totalRooms: number;
  amenities: string[];
};

export type CustomerRecord = {
  customerId: number;
  fullName: string;
  address: string;
  idType: string;
  idNumber: string;
  registrationDate: string;
};

export type EmployeeRecord = {
  employeeId: number;
  hotelId: number;
  hotelName: string;
  fullName: string;
  address: string;
  ssnSin: string;
  roles: string[];
};

export type HotelRecord = {
  hotelId: number;
  chainId: number;
  chainName: string;
  name: string;
  category: number;
  address: string;
  area: string;
  contactEmail: string;
  contactPhone: string;
  managerId: number | null;
  managerName: string | null;
  totalRooms: number;
};

export type RoomRecord = {
  roomId: number;
  hotelId: number;
  hotelName: string;
  roomNumber: string;
  capacity: number;
  pricePerNight: number;
  hasSeaView: boolean;
  hasMountainView: boolean;
  isExtendable: boolean;
  damageNotes: string | null;
  amenities: string[];
  amenityIds: number[];
};

export type BookingRecord = {
  bookingId: number;
  customerId: number;
  customerName: string;
  roomId: number;
  roomNumber: string;
  hotelId: number;
  hotelName: string;
  startDate: string;
  endDate: string;
  status: string;
};

export type RentingRecord = {
  rentingId: number;
  bookingId: number | null;
  customerId: number;
  customerName: string;
  roomId: number;
  roomNumber: string;
  hotelId: number;
  hotelName: string;
  employeeId: number;
  employeeName: string;
  checkinDate: string;
  checkoutDate: string;
  status: string;
  totalPaid: number;
};

export type AreaAvailabilityRecord = {
  area: string;
  availableRoomCount: number;
};

export type HotelCapacityRecord = {
  hotelId: number;
  hotelName: string;
  area: string;
  totalRooms: number;
  aggregatedCapacity: number;
};

export type DashboardData = {
  chains: Option[];
  hotels: HotelRecord[];
  hotelOptions: Option[];
  customers: CustomerRecord[];
  customerOptions: Option[];
  employees: EmployeeRecord[];
  employeeOptions: Option[];
  managerOptions: Option[];
  frontDeskOptions: Option[];
  rooms: RoomRecord[];
  roomOptions: Option[];
  activeBookings: BookingRecord[];
  ongoingRentings: RentingRecord[];
  amenities: Option[];
  roles: Option[];
  areaAvailability: AreaAvailabilityRecord[];
  hotelCapacity: HotelCapacityRecord[];
};
