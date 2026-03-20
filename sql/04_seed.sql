INSERT INTO role (role_name)
VALUES
    ('Manager'),
    ('Front Desk'),
    ('Housekeeping'),
    ('Concierge')
ON CONFLICT (role_name) DO NOTHING;

INSERT INTO amenity (name)
VALUES
    ('Wi-Fi'),
    ('TV'),
    ('Air Conditioning'),
    ('Mini Fridge'),
    ('Balcony'),
    ('Kitchenette')
ON CONFLICT (name) DO NOTHING;

DO $$
DECLARE
    chain_names TEXT[] := ARRAY[
        'Northern Stay',
        'Maple Crown',
        'Blue Harbor Hotels',
        'Summit Suites',
        'Urban Haven'
    ];
    chain_hq TEXT[] := ARRAY[
        '100 Wellington St, Ottawa, ON',
        '250 Bay St, Toronto, ON',
        '890 Water St, Vancouver, BC',
        '12 Mountain Rd, Denver, CO',
        '77 Park Ave, New York, NY'
    ];
    chain_emails TEXT[] := ARRAY[
        'contact@northernstay.com',
        'contact@maplecrown.com',
        'contact@blueharbor.com',
        'contact@summitsuites.com',
        'contact@urbanhaven.com'
    ];
    chain_phones TEXT[] := ARRAY[
        '+1-613-555-0100',
        '+1-416-555-0100',
        '+1-604-555-0100',
        '+1-303-555-0100',
        '+1-212-555-0100'
    ];
    areas TEXT[] := ARRAY[
        'Ottawa, ON',
        'Toronto, ON',
        'Montreal, QC',
        'Vancouver, BC',
        'Calgary, AB',
        'Halifax, NS',
        'New York, NY',
        'Boston, MA',
        'Chicago, IL',
        'Seattle, WA',
        'Miami, FL',
        'Denver, CO',
        'San Francisco, CA',
        'Los Angeles, CA',
        'Quebec City, QC',
        'Washington, DC'
    ];
    categories INT[] := ARRAY[3, 4, 5, 2, 4, 1, 5, 3];
    chain_idx INT;
    hotel_idx INT;
    room_idx INT;
    chain_id_value INT;
    hotel_id_value INT;
    manager_employee_id INT;
    employee_id_value INT;
    amenity_name TEXT;
    current_area TEXT;
BEGIN
    FOR chain_idx IN 1..array_length(chain_names, 1) LOOP
        INSERT INTO hotel_chain (name, hq_address, contact_email, contact_phone)
        VALUES (
            chain_names[chain_idx],
            chain_hq[chain_idx],
            chain_emails[chain_idx],
            chain_phones[chain_idx]
        )
        RETURNING chain_id INTO chain_id_value;

        FOR hotel_idx IN 1..8 LOOP
            current_area := areas[((chain_idx - 1) * 2 + hotel_idx - 1) % array_length(areas, 1) + 1];

            INSERT INTO hotel (
                chain_id,
                name,
                category,
                address,
                area,
                contact_email,
                contact_phone
            )
            VALUES (
                chain_id_value,
                chain_names[chain_idx] || ' ' || split_part(current_area, ',', 1),
                categories[hotel_idx],
                (1000 + chain_idx * 100 + hotel_idx) || ' Main St, ' || current_area,
                current_area,
                lower(replace(chain_names[chain_idx], ' ', '')) || hotel_idx || '@hotels.example',
                '+1-555-' || lpad((chain_idx * 100 + hotel_idx)::TEXT, 4, '0')
            )
            RETURNING hotel_id INTO hotel_id_value;

            INSERT INTO employee (hotel_id, full_name, address, ssn_sin)
            VALUES (
                hotel_id_value,
                split_part(chain_names[chain_idx], ' ', 1) || ' Manager ' || hotel_idx,
                'Residence ' || hotel_idx || ', ' || current_area,
                'MAN-' || chain_idx || '-' || hotel_idx
            )
            RETURNING employee_id INTO manager_employee_id;

            INSERT INTO employee_role (employee_id, role_id)
            SELECT manager_employee_id, role_id
            FROM role
            WHERE role_name = 'Manager';

            INSERT INTO employee (hotel_id, full_name, address, ssn_sin)
            VALUES (
                hotel_id_value,
                split_part(chain_names[chain_idx], ' ', 1) || ' Front Desk ' || hotel_idx,
                'Residence FD ' || hotel_idx || ', ' || current_area,
                'FD-' || chain_idx || '-' || hotel_idx
            )
            RETURNING employee_id INTO employee_id_value;

            INSERT INTO employee_role (employee_id, role_id)
            SELECT employee_id_value, role_id
            FROM role
            WHERE role_name = 'Front Desk';

            INSERT INTO employee (hotel_id, full_name, address, ssn_sin)
            VALUES (
                hotel_id_value,
                split_part(chain_names[chain_idx], ' ', 1) || ' Concierge ' || hotel_idx,
                'Residence CG ' || hotel_idx || ', ' || current_area,
                'CG-' || chain_idx || '-' || hotel_idx
            )
            RETURNING employee_id INTO employee_id_value;

            INSERT INTO employee_role (employee_id, role_id)
            SELECT employee_id_value, role_id
            FROM role
            WHERE role_name IN ('Concierge', 'Housekeeping')
            ORDER BY role_id;

            UPDATE hotel
            SET manager_id = manager_employee_id
            WHERE hotel_id = hotel_id_value;

            FOR room_idx IN 1..5 LOOP
                INSERT INTO room (
                    hotel_id,
                    room_number,
                    capacity,
                    price_per_night,
                    has_sea_view,
                    has_mountain_view,
                    is_extendable,
                    damage_notes
                )
                VALUES (
                    hotel_id_value,
                    '10' || room_idx,
                    room_idx,
                    95 + chain_idx * 20 + hotel_idx * 8 + room_idx * 18,
                    room_idx IN (4, 5) AND current_area IN ('Vancouver, BC', 'Miami, FL', 'Halifax, NS', 'Los Angeles, CA'),
                    room_idx IN (4, 5) AND current_area IN ('Denver, CO', 'Calgary, AB', 'Seattle, WA'),
                    room_idx >= 3,
                    CASE WHEN room_idx = 5 AND hotel_idx % 3 = 0 THEN 'Minor lamp damage' END
                )
                RETURNING room_id INTO employee_id_value;

                FOR amenity_name IN
                    SELECT unnest(
                        CASE
                            WHEN room_idx = 1 THEN ARRAY['Wi-Fi', 'TV']
                            WHEN room_idx = 2 THEN ARRAY['Wi-Fi', 'TV', 'Mini Fridge']
                            WHEN room_idx = 3 THEN ARRAY['Wi-Fi', 'TV', 'Air Conditioning']
                            WHEN room_idx = 4 THEN ARRAY['Wi-Fi', 'TV', 'Air Conditioning', 'Balcony']
                            ELSE ARRAY['Wi-Fi', 'TV', 'Air Conditioning', 'Mini Fridge', 'Kitchenette']
                        END
                    )
                LOOP
                    INSERT INTO room_amenity (room_id, amenity_id)
                    SELECT employee_id_value, amenity_id
                    FROM amenity
                    WHERE name = amenity_name
                    ON CONFLICT DO NOTHING;
                END LOOP;
            END LOOP;
        END LOOP;
    END LOOP;
END;
$$;

INSERT INTO customer (full_name, address, id_type, id_number, registration_date)
SELECT
    'Customer ' || gs,
    (500 + gs) || ' Customer Ave',
    CASE gs % 3
        WHEN 0 THEN 'PASSPORT'
        WHEN 1 THEN 'DRIVERS_LICENSE'
        ELSE 'SSN'
    END,
    'ID-' || lpad(gs::TEXT, 4, '0'),
    CURRENT_DATE - (gs * 3)
FROM generate_series(1, 24) AS gs;

WITH room_targets AS (
    SELECT room_id, hotel_id, row_number() OVER (ORDER BY room_id) AS rn
    FROM room
),
customer_targets AS (
    SELECT customer_id, row_number() OVER (ORDER BY customer_id) AS rn
    FROM customer
)
INSERT INTO booking (booking_date, start_date, end_date, status, customer_id, room_id, hotel_id)
SELECT
    CURRENT_DATE - 5,
    CURRENT_DATE + rt.rn::INT,
    CURRENT_DATE + rt.rn::INT + 2,
    'ACTIVE',
    ct.customer_id,
    rt.room_id,
    rt.hotel_id
FROM room_targets AS rt
JOIN customer_targets AS ct ON ct.rn = rt.rn
WHERE rt.rn BETWEEN 1 AND 10;

WITH room_targets AS (
    SELECT room_id, hotel_id, row_number() OVER (ORDER BY room_id) AS rn
    FROM room
),
customer_targets AS (
    SELECT customer_id, row_number() OVER (ORDER BY customer_id) AS rn
    FROM customer
),
employee_targets AS (
    SELECT e.employee_id, e.hotel_id, row_number() OVER (ORDER BY e.employee_id) AS rn
    FROM employee AS e
    JOIN employee_role AS er ON er.employee_id = e.employee_id
    JOIN role AS r ON r.role_id = er.role_id
    WHERE r.role_name = 'Front Desk'
)
INSERT INTO renting (
    checkin_date,
    checkout_date,
    status,
    customer_id,
    room_id,
    hotel_id,
    employee_id
)
SELECT
    CURRENT_DATE - 1,
    CURRENT_DATE + 2,
    'ONGOING',
    ct.customer_id,
    rt.room_id,
    rt.hotel_id,
    et.employee_id
FROM room_targets AS rt
JOIN customer_targets AS ct ON ct.rn = rt.rn - 10
JOIN employee_targets AS et ON et.hotel_id = rt.hotel_id
WHERE rt.rn BETWEEN 21 AND 26;

INSERT INTO payment (payment_date, amount, method, renting_id)
SELECT
    CURRENT_DATE,
    250 + row_number() OVER (ORDER BY renting_id) * 25,
    CASE row_number() OVER (ORDER BY renting_id) % 4
        WHEN 0 THEN 'CARD'
        WHEN 1 THEN 'CASH'
        WHEN 2 THEN 'DEBIT'
        ELSE 'ONLINE'
    END,
    renting_id
FROM renting
WHERE status = 'ONGOING';

DO $$
DECLARE
    converted_booking_id INT;
    cancelled_booking_id INT;
    completed_renting_id INT;
    selected_room_id INT;
    selected_hotel_id INT;
    selected_customer_id INT;
    selected_employee_id INT;
BEGIN
    SELECT room_id, hotel_id
    INTO selected_room_id, selected_hotel_id
    FROM room
    ORDER BY room_id
    OFFSET 30
    LIMIT 1;

    SELECT customer_id
    INTO selected_customer_id
    FROM customer
    ORDER BY customer_id
    OFFSET 10
    LIMIT 1;

    SELECT e.employee_id
    INTO selected_employee_id
    FROM employee AS e
    JOIN employee_role AS er ON er.employee_id = e.employee_id
    JOIN role AS r ON r.role_id = er.role_id
    WHERE e.hotel_id = selected_hotel_id
      AND r.role_name = 'Front Desk'
    ORDER BY e.employee_id
    LIMIT 1;

    INSERT INTO booking (
        booking_date,
        start_date,
        end_date,
        status,
        customer_id,
        room_id,
        hotel_id
    )
    VALUES (
        CURRENT_DATE - 2,
        CURRENT_DATE,
        CURRENT_DATE + 3,
        'ACTIVE',
        selected_customer_id,
        selected_room_id,
        selected_hotel_id
    )
    RETURNING booking_id INTO converted_booking_id;

    INSERT INTO renting (
        checkin_date,
        checkout_date,
        status,
        booking_id,
        customer_id,
        room_id,
        hotel_id,
        employee_id
    )
    VALUES (
        CURRENT_DATE,
        CURRENT_DATE + 3,
        'ONGOING',
        converted_booking_id,
        selected_customer_id,
        selected_room_id,
        selected_hotel_id,
        selected_employee_id
    );

    UPDATE booking
    SET status = 'CONVERTED'
    WHERE booking_id = converted_booking_id;

    SELECT room_id, hotel_id
    INTO selected_room_id, selected_hotel_id
    FROM room
    ORDER BY room_id
    OFFSET 35
    LIMIT 1;

    SELECT customer_id
    INTO selected_customer_id
    FROM customer
    ORDER BY customer_id
    OFFSET 12
    LIMIT 1;

    INSERT INTO booking (
        booking_date,
        start_date,
        end_date,
        status,
        customer_id,
        room_id,
        hotel_id
    )
    VALUES (
        CURRENT_DATE - 4,
        CURRENT_DATE + 7,
        CURRENT_DATE + 10,
        'ACTIVE',
        selected_customer_id,
        selected_room_id,
        selected_hotel_id
    )
    RETURNING booking_id INTO cancelled_booking_id;

    UPDATE booking
    SET status = 'CANCELLED'
    WHERE booking_id = cancelled_booking_id;

    SELECT room_id, hotel_id
    INTO selected_room_id, selected_hotel_id
    FROM room
    ORDER BY room_id
    OFFSET 40
    LIMIT 1;

    SELECT customer_id
    INTO selected_customer_id
    FROM customer
    ORDER BY customer_id
    OFFSET 14
    LIMIT 1;

    SELECT e.employee_id
    INTO selected_employee_id
    FROM employee AS e
    JOIN employee_role AS er ON er.employee_id = e.employee_id
    JOIN role AS r ON r.role_id = er.role_id
    WHERE e.hotel_id = selected_hotel_id
      AND r.role_name = 'Front Desk'
    ORDER BY e.employee_id
    LIMIT 1;

    INSERT INTO renting (
        checkin_date,
        checkout_date,
        status,
        customer_id,
        room_id,
        hotel_id,
        employee_id
    )
    VALUES (
        CURRENT_DATE - 5,
        CURRENT_DATE - 1,
        'ONGOING',
        selected_customer_id,
        selected_room_id,
        selected_hotel_id,
        selected_employee_id
    )
    RETURNING renting_id INTO completed_renting_id;

    INSERT INTO payment (payment_date, amount, method, renting_id)
    VALUES (CURRENT_DATE - 1, 430, 'CARD', completed_renting_id);

    UPDATE renting
    SET status = 'COMPLETED'
    WHERE renting_id = completed_renting_id;
END;
$$;
