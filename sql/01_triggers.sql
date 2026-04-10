CREATE OR REPLACE FUNCTION archive_booking_snapshot(p_booking booking)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO booking_archive (
        original_booking_id,
        customer_name,
        customer_id_type,
        customer_id_number,
        room_identifier,
        hotel_name,
        hotel_address,
        start_date,
        end_date
    )
    SELECT
        p_booking.booking_id,
        COALESCE(c.full_name, 'Deleted customer'),
        c.id_type,
        c.id_number,
        COALESCE(h.name || ' Room ' || r.room_number, 'Deleted room'),
        COALESCE(h.name, 'Deleted hotel'),
        COALESCE(h.address, 'Deleted hotel address'),
        p_booking.start_date,
        p_booking.end_date
    FROM (SELECT 1) AS base
    LEFT JOIN customer AS c ON c.customer_id = p_booking.customer_id
    LEFT JOIN room AS r ON r.room_id = p_booking.room_id
    LEFT JOIN hotel AS h ON h.hotel_id = p_booking.hotel_id
    ON CONFLICT (original_booking_id) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION archive_renting_snapshot(p_renting renting)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO renting_archive (
        original_renting_id,
        customer_name,
        room_identifier,
        hotel_name,
        hotel_address,
        employee_name,
        checkin_date,
        checkout_date
    )
    SELECT
        p_renting.renting_id,
        COALESCE(c.full_name, 'Deleted customer'),
        COALESCE(h.name || ' Room ' || r.room_number, 'Deleted room'),
        COALESCE(h.name, 'Deleted hotel'),
        COALESCE(h.address, 'Deleted hotel address'),
        COALESCE(e.full_name, 'Deleted employee'),
        p_renting.checkin_date,
        p_renting.checkout_date
    FROM (SELECT 1) AS base
    LEFT JOIN customer AS c ON c.customer_id = p_renting.customer_id
    LEFT JOIN room AS r ON r.room_id = p_renting.room_id
    LEFT JOIN hotel AS h ON h.hotel_id = p_renting.hotel_id
    LEFT JOIN employee AS e ON e.employee_id = p_renting.employee_id
    ON CONFLICT (original_renting_id) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION validate_hotel_manager()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.manager_id IS NULL THEN
        RETURN NEW;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM employee AS e
        JOIN employee_role AS er ON er.employee_id = e.employee_id
        JOIN role AS r ON r.role_id = er.role_id
        WHERE e.employee_id = NEW.manager_id
          AND e.hotel_id = NEW.hotel_id
          AND r.role_name = 'Manager'
    ) THEN
        RAISE EXCEPTION 'manager must be an employee of the same hotel with the Manager role';
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION ensure_hotel_has_manager()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM hotel
        WHERE hotel_id = NEW.hotel_id
          AND manager_id IS NULL
    ) THEN
        RAISE EXCEPTION 'every hotel must have a manager';
    END IF;

    RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION prevent_manager_role_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    manager_role_id INT;
BEGIN
    SELECT role_id
    INTO manager_role_id
    FROM role
    WHERE role_name = 'Manager';

    IF manager_role_id IS NULL THEN
        RETURN OLD;
    END IF;

    IF OLD.role_id = manager_role_id
       AND EXISTS (
           SELECT 1
           FROM hotel
           WHERE manager_id = OLD.employee_id
       ) THEN
        RAISE EXCEPTION 'cannot remove the Manager role from the assigned hotel manager';
    END IF;

    RETURN OLD;
END;
$$;

CREATE OR REPLACE FUNCTION validate_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    expected_hotel_id INT;
BEGIN
    SELECT hotel_id
    INTO expected_hotel_id
    FROM room
    WHERE room_id = NEW.room_id;

    IF expected_hotel_id IS NULL THEN
        RAISE EXCEPTION 'room does not exist';
    END IF;

    IF NEW.hotel_id <> expected_hotel_id THEN
        RAISE EXCEPTION 'booking hotel_id must match the room hotel_id';
    END IF;

    IF NEW.status = 'ACTIVE' AND EXISTS (
        SELECT 1
        FROM booking AS b
        WHERE b.room_id = NEW.room_id
          AND b.status = 'ACTIVE'
          AND b.booking_id <> COALESCE(NEW.booking_id, -1)
          AND daterange(b.start_date, b.end_date, '[)') && daterange(NEW.start_date, NEW.end_date, '[)')
    ) THEN
        RAISE EXCEPTION 'room already has an overlapping active booking';
    END IF;

    IF NEW.status = 'ACTIVE' AND EXISTS (
        SELECT 1
        FROM renting AS r
        WHERE r.room_id = NEW.room_id
          AND r.status = 'ONGOING'
          AND daterange(r.checkin_date, r.checkout_date, '[)') && daterange(NEW.start_date, NEW.end_date, '[)')
    ) THEN
        RAISE EXCEPTION 'room is already rented for the requested dates';
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION validate_renting()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    expected_hotel_id INT;
    employee_hotel_id INT;
BEGIN
    SELECT hotel_id
    INTO expected_hotel_id
    FROM room
    WHERE room_id = NEW.room_id;

    IF expected_hotel_id IS NULL THEN
        RAISE EXCEPTION 'room does not exist';
    END IF;

    IF NEW.hotel_id <> expected_hotel_id THEN
        RAISE EXCEPTION 'renting hotel_id must match the room hotel_id';
    END IF;

    SELECT hotel_id
    INTO employee_hotel_id
    FROM employee
    WHERE employee_id = NEW.employee_id;

    IF employee_hotel_id IS NULL OR employee_hotel_id <> NEW.hotel_id THEN
        RAISE EXCEPTION 'employee must belong to the same hotel as the renting';
    END IF;

    IF NEW.booking_id IS NOT NULL AND NOT EXISTS (
        SELECT 1
        FROM booking AS b
        WHERE b.booking_id = NEW.booking_id
          AND b.customer_id = NEW.customer_id
          AND b.room_id = NEW.room_id
          AND b.hotel_id = NEW.hotel_id
    ) THEN
        RAISE EXCEPTION 'renting booking_id must reference the same customer, room, and hotel';
    END IF;

    IF NEW.status = 'ONGOING' AND EXISTS (
        SELECT 1
        FROM renting AS r
        WHERE r.room_id = NEW.room_id
          AND r.status = 'ONGOING'
          AND r.renting_id <> COALESCE(NEW.renting_id, -1)
          AND daterange(r.checkin_date, r.checkout_date, '[)') && daterange(NEW.checkin_date, NEW.checkout_date, '[)')
    ) THEN
        RAISE EXCEPTION 'room already has an overlapping ongoing renting';
    END IF;

    IF NEW.status = 'ONGOING' AND EXISTS (
        SELECT 1
        FROM booking AS b
        WHERE b.room_id = NEW.room_id
          AND b.status = 'ACTIVE'
          AND b.booking_id <> COALESCE(NEW.booking_id, -1)
          AND daterange(b.start_date, b.end_date, '[)') && daterange(NEW.checkin_date, NEW.checkout_date, '[)')
    ) THEN
        RAISE EXCEPTION 'room already has an overlapping active booking';
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION archive_booking_on_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.status IN ('CANCELLED', 'CONVERTED', 'COMPLETED')
       AND OLD.status IS DISTINCT FROM NEW.status THEN
        PERFORM archive_booking_snapshot(NEW);
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION archive_booking_on_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    PERFORM archive_booking_snapshot(OLD);
    RETURN OLD;
END;
$$;

CREATE OR REPLACE FUNCTION archive_renting_on_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.status = 'COMPLETED'
       AND OLD.status IS DISTINCT FROM NEW.status THEN
        PERFORM archive_renting_snapshot(NEW);
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION archive_renting_on_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    PERFORM archive_renting_snapshot(OLD);
    RETURN OLD;
END;
$$;

CREATE TRIGGER hotel_validate_manager
BEFORE INSERT OR UPDATE OF manager_id ON hotel
FOR EACH ROW
EXECUTE FUNCTION validate_hotel_manager();

CREATE CONSTRAINT TRIGGER hotel_require_manager
AFTER INSERT OR UPDATE ON hotel
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION ensure_hotel_has_manager();

CREATE TRIGGER employee_role_prevent_manager_removal
BEFORE DELETE ON employee_role
FOR EACH ROW
EXECUTE FUNCTION prevent_manager_role_removal();

CREATE TRIGGER booking_validate_dates
BEFORE INSERT OR UPDATE ON booking
FOR EACH ROW
EXECUTE FUNCTION validate_booking();

CREATE TRIGGER renting_validate_dates
BEFORE INSERT OR UPDATE ON renting
FOR EACH ROW
EXECUTE FUNCTION validate_renting();

CREATE TRIGGER booking_archive_on_status_change
BEFORE UPDATE OF status ON booking
FOR EACH ROW
EXECUTE FUNCTION archive_booking_on_change();

CREATE TRIGGER booking_archive_on_delete
BEFORE DELETE ON booking
FOR EACH ROW
EXECUTE FUNCTION archive_booking_on_delete();

CREATE TRIGGER renting_archive_on_status_change
BEFORE UPDATE OF status ON renting
FOR EACH ROW
EXECUTE FUNCTION archive_renting_on_change();

CREATE TRIGGER renting_archive_on_delete
BEFORE DELETE ON renting
FOR EACH ROW
EXECUTE FUNCTION archive_renting_on_delete();
