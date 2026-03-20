CREATE INDEX idx_hotel_search_filters
ON hotel (area, category, chain_id);

CREATE INDEX idx_room_search_filters
ON room (hotel_id, capacity, price_per_night);

CREATE INDEX idx_booking_room_dates
ON booking (room_id, status, start_date, end_date);

CREATE INDEX idx_renting_room_dates
ON renting (room_id, status, checkin_date, checkout_date);
