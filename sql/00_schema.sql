DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

CREATE TABLE hotel_chain (
    chain_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    hq_address TEXT NOT NULL,
    contact_email VARCHAR(255) NOT NULL UNIQUE,
    contact_phone VARCHAR(30) NOT NULL,
    CHECK (position('@' IN contact_email) > 1)
); 
-- Identical

CREATE TABLE hotel (
    hotel_id SERIAL PRIMARY KEY,
    chain_id INT NOT NULL REFERENCES hotel_chain(chain_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    category INT NOT NULL CHECK (category BETWEEN 1 AND 5),
    address TEXT NOT NULL,
    area VARCHAR(100) NOT NULL,
    contact_email VARCHAR(255) NOT NULL UNIQUE,
    contact_phone VARCHAR(30) NOT NULL,
    manager_id INT UNIQUE,
    UNIQUE (chain_id, name),
    CHECK (position('@' IN contact_email) > 1)
);

CREATE TABLE room (
    room_id SERIAL PRIMARY KEY,
    hotel_id INT NOT NULL REFERENCES hotel(hotel_id) ON DELETE CASCADE,
    room_number VARCHAR(20) NOT NULL,
    capacity INT NOT NULL CHECK (capacity >= 1),
    price_per_night NUMERIC(10, 2) NOT NULL CHECK (price_per_night > 0),
    has_sea_view BOOLEAN NOT NULL DEFAULT FALSE,
    has_mountain_view BOOLEAN NOT NULL DEFAULT FALSE,
    is_extendable BOOLEAN NOT NULL DEFAULT FALSE,
    damage_notes TEXT,
    UNIQUE (hotel_id, room_number)
);


-- Not a part of the original schema
CREATE TABLE amenity (
    amenity_id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE room_amenity (
    room_id INT NOT NULL REFERENCES room(room_id) ON DELETE CASCADE,
    amenity_id INT NOT NULL REFERENCES amenity(amenity_id) ON DELETE CASCADE,
    PRIMARY KEY (room_id, amenity_id)
);

CREATE TABLE customer (
    customer_id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    address TEXT NOT NULL,
    id_type VARCHAR(20) NOT NULL,
    id_number VARCHAR(50) NOT NULL,
    registration_date DATE NOT NULL DEFAULT CURRENT_DATE,
    UNIQUE (id_type, id_number)
);

CREATE TABLE employee (
    employee_id SERIAL PRIMARY KEY,
    hotel_id INT NOT NULL REFERENCES hotel(hotel_id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    address TEXT NOT NULL,
    ssn_sin VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE role (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE employee_role (
    employee_id INT NOT NULL REFERENCES employee(employee_id) ON DELETE CASCADE,
    role_id INT NOT NULL REFERENCES role(role_id) ON DELETE CASCADE,
    PRIMARY KEY (employee_id, role_id)
);

CREATE TABLE booking (
    booking_id SERIAL PRIMARY KEY,
    booking_date DATE NOT NULL DEFAULT CURRENT_DATE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    customer_id INT NOT NULL REFERENCES customer(customer_id) ON DELETE CASCADE,
    room_id INT NOT NULL REFERENCES room(room_id) ON DELETE CASCADE,
    hotel_id INT NOT NULL REFERENCES hotel(hotel_id) ON DELETE CASCADE,

    -- Integrity Constaints
    CHECK (end_date > start_date),
    CHECK (status IN ('ACTIVE', 'CANCELLED', 'CONVERTED', 'COMPLETED'))
);

CREATE TABLE renting (
    renting_id SERIAL PRIMARY KEY,
    checkin_date DATE NOT NULL,
    checkout_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ONGOING',
    booking_id INT UNIQUE REFERENCES booking(booking_id) ON DELETE SET NULL,
    customer_id INT NOT NULL REFERENCES customer(customer_id) ON DELETE CASCADE,
    room_id INT NOT NULL REFERENCES room(room_id) ON DELETE CASCADE,
    hotel_id INT NOT NULL REFERENCES hotel(hotel_id) ON DELETE CASCADE,
    employee_id INT NOT NULL REFERENCES employee(employee_id) ON DELETE CASCADE,

    -- Integrity Constraints
    CHECK (checkout_date > checkin_date),
    CHECK (status IN ('ONGOING', 'COMPLETED'))
);

CREATE TABLE payment (
    payment_id SERIAL PRIMARY KEY,
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    method VARCHAR(30) NOT NULL,
    renting_id INT NOT NULL REFERENCES renting(renting_id) ON DELETE CASCADE,
    CHECK (method IN ('CARD', 'CASH', 'DEBIT', 'ONLINE'))
);

CREATE TABLE booking_archive (
    archive_id SERIAL PRIMARY KEY,
    original_booking_id INT UNIQUE,
    customer_name VARCHAR(150) NOT NULL,
    customer_id_type VARCHAR(20),
    customer_id_number VARCHAR(50),
    room_identifier VARCHAR(100) NOT NULL,
    hotel_name VARCHAR(100) NOT NULL,
    hotel_address TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    -- No references for archives
);

CREATE TABLE renting_archive (
    archive_id SERIAL PRIMARY KEY,
    original_renting_id INT UNIQUE,
    customer_name VARCHAR(150) NOT NULL,
    room_identifier VARCHAR(100) NOT NULL,
    hotel_name VARCHAR(100) NOT NULL,
    hotel_address TEXT NOT NULL,
    employee_name VARCHAR(150) NOT NULL,
    checkin_date DATE NOT NULL,
    checkout_date DATE NOT NULL,
    archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE hotel
ADD CONSTRAINT hotel_manager_fk
FOREIGN KEY (manager_id) REFERENCES employee(employee_id) ON DELETE SET NULL;
