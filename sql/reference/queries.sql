SELECT
    hc.name AS chain_name,
    h.area,
    COUNT(*) AS available_room_count
FROM room AS r
JOIN hotel AS h ON h.hotel_id = r.hotel_id
JOIN hotel_chain AS hc ON hc.chain_id = h.chain_id
WHERE h.category >= 4
  AND NOT EXISTS (
      SELECT 1
      FROM booking AS b
      WHERE b.room_id = r.room_id
        AND b.status = 'ACTIVE'
        AND daterange(b.start_date, b.end_date, '[)') && daterange(CURRENT_DATE + 7, CURRENT_DATE + 10, '[)')
  )
  AND NOT EXISTS (
      SELECT 1
      FROM renting AS rt
      WHERE rt.room_id = r.room_id
        AND rt.status = 'ONGOING'
        AND daterange(rt.checkin_date, rt.checkout_date, '[)') && daterange(CURRENT_DATE + 7, CURRENT_DATE + 10, '[)')
  )
GROUP BY hc.name, h.area
ORDER BY available_room_count DESC, hc.name, h.area;

SELECT
    h.name AS hotel_name,
    h.area,
    AVG(r.price_per_night) AS average_room_price,
    SUM(r.capacity) AS aggregated_capacity
FROM hotel AS h
JOIN room AS r ON r.hotel_id = h.hotel_id
GROUP BY h.hotel_id, h.name, h.area
HAVING AVG(r.price_per_night) > (
    SELECT AVG(price_per_night)
    FROM room
);

SELECT
    c.full_name,
    COUNT(b.booking_id) AS active_booking_count
FROM customer AS c
LEFT JOIN booking AS b
    ON b.customer_id = c.customer_id
   AND b.status = 'ACTIVE'
GROUP BY c.customer_id, c.full_name
ORDER BY active_booking_count DESC, c.full_name
LIMIT 10;

SELECT
    rt.renting_id,
    c.full_name AS customer_name,
    h.name AS hotel_name,
    e.full_name AS employee_name,
    COALESCE(SUM(p.amount), 0) AS total_paid
FROM renting AS rt
JOIN customer AS c ON c.customer_id = rt.customer_id
JOIN hotel AS h ON h.hotel_id = rt.hotel_id
JOIN employee AS e ON e.employee_id = rt.employee_id
LEFT JOIN payment AS p ON p.renting_id = rt.renting_id
GROUP BY rt.renting_id, c.full_name, h.name, e.full_name
ORDER BY rt.renting_id;
