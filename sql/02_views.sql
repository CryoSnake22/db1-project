CREATE OR REPLACE VIEW available_rooms_per_area AS
SELECT
    h.area,
    COUNT(*)::INT AS available_room_count
FROM room AS r
JOIN hotel AS h ON h.hotel_id = r.hotel_id
WHERE NOT EXISTS (
    SELECT 1
    FROM booking AS b
    WHERE b.room_id = r.room_id
      AND b.status = 'ACTIVE'
      AND daterange(b.start_date, b.end_date, '[)') && daterange(CURRENT_DATE, CURRENT_DATE + 1, '[)')
)
AND NOT EXISTS (
    SELECT 1
    FROM renting AS rt
    WHERE rt.room_id = r.room_id
      AND rt.status = 'ONGOING'
      AND daterange(rt.checkin_date, rt.checkout_date, '[)') && daterange(CURRENT_DATE, CURRENT_DATE + 1, '[)')
)
GROUP BY h.area;

CREATE OR REPLACE VIEW hotel_capacity_summary AS
SELECT
    h.hotel_id,
    h.name AS hotel_name,
    h.area,
    COUNT(r.room_id)::INT AS total_rooms,
    COALESCE(SUM(r.capacity), 0)::INT AS aggregated_capacity
FROM hotel AS h
LEFT JOIN room AS r ON r.hotel_id = h.hotel_id
GROUP BY h.hotel_id, h.name, h.area;
