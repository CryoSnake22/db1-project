SELECT * FROM available_rooms_per_area ORDER BY area;

SELECT * FROM hotel_capacity_summary ORDER BY hotel_name;

UPDATE booking
SET status = 'CANCELLED'
WHERE booking_id = (
    SELECT booking_id
    FROM booking
    WHERE status = 'ACTIVE'
    ORDER BY booking_id DESC
    LIMIT 1
);

SELECT *
FROM booking_archive
ORDER BY archived_at DESC
LIMIT 5;
