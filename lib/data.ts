import type { PoolClient, QueryResultRow } from "pg";

import { pool } from "@/lib/db";
import { roomSearchSchema } from "@/lib/validation";
import type {
  AreaAvailabilityRecord,
  BookingRecord,
  CustomerRecord,
  DashboardData,
  EmployeeRecord,
  HotelCapacityRecord,
  HotelRecord,
  Option,
  RentingRecord,
  RoomRecord,
  RoomSearchFilters,
  SearchRoomResult,
} from "@/types/hotel";

function toOptions(
  rows: { value: string | number; label: string }[],
): Option[] {
  return rows.map((row) => ({
    value: String(row.value),
    label: row.label,
  }));
}

async function selectRows<T extends QueryResultRow>(
  query: string,
  values: unknown[] = [],
  client?: PoolClient,
) {
  const executor = client ?? pool;
  const result = await executor.query<T>(query, values);
  return result.rows;
}

export async function getDashboardData(): Promise<DashboardData> {
  const [
    chains,
    hotels,
    customers,
    employees,
    rooms,
    bookings,
    rentings,
    amenities,
    roles,
    areaAvailability,
    hotelCapacity,
  ] = await Promise.all([
    selectRows<{ value: number; label: string }>(
      "SELECT chain_id AS value, name AS label FROM hotel_chain ORDER BY name",
    ),
    selectRows<HotelRecord>(`
      SELECT
          h.hotel_id AS "hotelId",
          h.chain_id AS "chainId",
          hc.name AS "chainName",
          h.name,
          h.category,
          h.address,
          h.area,
          h.contact_email AS "contactEmail",
          h.contact_phone AS "contactPhone",
          h.manager_id AS "managerId",
          m.full_name AS "managerName",
          COUNT(r.room_id)::INT AS "totalRooms"
      FROM hotel AS h
      JOIN hotel_chain AS hc ON hc.chain_id = h.chain_id
      LEFT JOIN employee AS m ON m.employee_id = h.manager_id
      LEFT JOIN room AS r ON r.hotel_id = h.hotel_id
      GROUP BY h.hotel_id, hc.name, m.full_name
      ORDER BY hc.name, h.name
    `),
    selectRows<CustomerRecord>(`
      SELECT
          customer_id AS "customerId",
          full_name AS "fullName",
          address,
          id_type AS "idType",
          id_number AS "idNumber",
          registration_date::TEXT AS "registrationDate"
      FROM customer
      ORDER BY customer_id
    `),
    selectRows<EmployeeRecord>(`
      SELECT
          e.employee_id AS "employeeId",
          e.hotel_id AS "hotelId",
          h.name AS "hotelName",
          e.full_name AS "fullName",
          e.address,
          e.ssn_sin AS "ssnSin",
          ARRAY_REMOVE(ARRAY_AGG(r.role_name ORDER BY r.role_name), NULL) AS roles
      FROM employee AS e
      JOIN hotel AS h ON h.hotel_id = e.hotel_id
      LEFT JOIN employee_role AS er ON er.employee_id = e.employee_id
      LEFT JOIN role AS r ON r.role_id = er.role_id
      GROUP BY e.employee_id, h.name
      ORDER BY e.employee_id
    `),
    selectRows<RoomRecord>(`
      SELECT
          r.room_id AS "roomId",
          r.hotel_id AS "hotelId",
          h.name AS "hotelName",
          r.room_number AS "roomNumber",
          r.capacity,
          r.price_per_night::FLOAT8 AS "pricePerNight",
          r.has_sea_view AS "hasSeaView",
          r.has_mountain_view AS "hasMountainView",
          r.is_extendable AS "isExtendable",
          r.damage_notes AS "damageNotes",
          COALESCE(ARRAY_AGG(DISTINCT a.name ORDER BY a.name) FILTER (WHERE a.name IS NOT NULL), '{}') AS amenities,
          COALESCE(ARRAY_AGG(DISTINCT a.amenity_id ORDER BY a.amenity_id) FILTER (WHERE a.amenity_id IS NOT NULL), '{}') AS "amenityIds"
      FROM room AS r
      JOIN hotel AS h ON h.hotel_id = r.hotel_id
      LEFT JOIN room_amenity AS ra ON ra.room_id = r.room_id
      LEFT JOIN amenity AS a ON a.amenity_id = ra.amenity_id
      GROUP BY r.room_id, h.name
      ORDER BY r.room_id
    `),
    selectRows<BookingRecord>(`
      SELECT
          b.booking_id AS "bookingId",
          c.customer_id AS "customerId",
          c.full_name AS "customerName",
          r.room_id AS "roomId",
          r.room_number AS "roomNumber",
          h.hotel_id AS "hotelId",
          h.name AS "hotelName",
          b.start_date::TEXT AS "startDate",
          b.end_date::TEXT AS "endDate",
          b.status
      FROM booking AS b
      JOIN customer AS c ON c.customer_id = b.customer_id
      JOIN room AS r ON r.room_id = b.room_id
      JOIN hotel AS h ON h.hotel_id = b.hotel_id
      WHERE b.status = 'ACTIVE'
      ORDER BY b.start_date, b.booking_id
    `),
    selectRows<RentingRecord>(`
      SELECT
          rt.renting_id AS "rentingId",
          rt.booking_id AS "bookingId",
          c.customer_id AS "customerId",
          c.full_name AS "customerName",
          r.room_id AS "roomId",
          r.room_number AS "roomNumber",
          h.hotel_id AS "hotelId",
          h.name AS "hotelName",
          e.employee_id AS "employeeId",
          e.full_name AS "employeeName",
          rt.checkin_date::TEXT AS "checkinDate",
          rt.checkout_date::TEXT AS "checkoutDate",
          rt.status,
          COALESCE(SUM(p.amount), 0)::FLOAT8 AS "totalPaid"
      FROM renting AS rt
      JOIN customer AS c ON c.customer_id = rt.customer_id
      JOIN room AS r ON r.room_id = rt.room_id
      JOIN hotel AS h ON h.hotel_id = rt.hotel_id
      JOIN employee AS e ON e.employee_id = rt.employee_id
      LEFT JOIN payment AS p ON p.renting_id = rt.renting_id
      WHERE rt.status = 'ONGOING'
      GROUP BY rt.renting_id, c.customer_id, c.full_name, r.room_id, r.room_number, h.hotel_id, h.name, e.employee_id, e.full_name
      ORDER BY rt.checkin_date, rt.renting_id
    `),
    selectRows<{ value: number; label: string }>(
      "SELECT amenity_id AS value, name AS label FROM amenity ORDER BY name",
    ),
    selectRows<{ value: number; label: string }>(
      "SELECT role_id AS value, role_name AS label FROM role ORDER BY role_name",
    ),
    selectRows<AreaAvailabilityRecord>(`
      SELECT
          area,
          available_room_count AS "availableRoomCount"
      FROM available_rooms_per_area
      ORDER BY area
    `),
    selectRows<HotelCapacityRecord>(`
      SELECT
          hotel_id AS "hotelId",
          hotel_name AS "hotelName",
          area,
          total_rooms AS "totalRooms",
          aggregated_capacity AS "aggregatedCapacity"
      FROM hotel_capacity_summary
      ORDER BY hotel_name
    `),
  ]);

  const hotelOptions = toOptions(
    hotels.map((hotel) => ({
      value: hotel.hotelId,
      label: hotel.name,
    })),
  );

  const customerOptions = toOptions(
    customers.map((customer) => ({
      value: customer.customerId,
      label: customer.fullName,
    })),
  );

  const employeeOptions = toOptions(
    employees.map((employee) => ({
      value: employee.employeeId,
      label: `${employee.fullName} (${employee.hotelName})`,
    })),
  );

  const managerOptions = toOptions(
    employees
      .filter((employee) => employee.roles.includes("Manager"))
      .map((employee) => ({
        value: employee.employeeId,
        label: `${employee.fullName} (${employee.hotelName})`,
      })),
  );

  const frontDeskOptions = toOptions(
    employees
      .filter((employee) => employee.roles.includes("Front Desk"))
      .map((employee) => ({
        value: employee.employeeId,
        label: `${employee.fullName} (${employee.hotelName})`,
      })),
  );

  const roomOptions = toOptions(
    rooms.map((room) => ({
      value: room.roomId,
      label: `${room.hotelName} · Room ${room.roomNumber}`,
    })),
  );

  return {
    chains: toOptions(chains),
    hotels,
    hotelOptions,
    customers,
    customerOptions,
    employees,
    employeeOptions,
    managerOptions,
    frontDeskOptions,
    rooms,
    roomOptions,
    activeBookings: bookings,
    ongoingRentings: rentings,
    amenities: toOptions(amenities),
    roles: toOptions(roles),
    areaAvailability,
    hotelCapacity,
  };
}

export async function searchAvailableRooms(
  rawFilters: RoomSearchFilters,
): Promise<SearchRoomResult[]> {
  const parsed = roomSearchSchema.parse(rawFilters);
  const values: unknown[] = [];
  const conditions: string[] = [];

  const push = (value: unknown) => {
    values.push(value);
    return `$${values.length}`;
  };

  if (parsed.capacity != null) {
    conditions.push(`r.capacity >= ${push(parsed.capacity)}`);
  }

  if (parsed.area) {
    conditions.push(`h.area = ${push(parsed.area)}`);
  }

  if (parsed.chainId != null) {
    conditions.push(`h.chain_id = ${push(parsed.chainId)}`);
  }

  if (parsed.category != null) {
    conditions.push(`h.category = ${push(parsed.category)}`);
  }

  if (parsed.minPrice != null) {
    conditions.push(`r.price_per_night >= ${push(parsed.minPrice)}`);
  }

  if (parsed.maxPrice != null) {
    conditions.push(`r.price_per_night <= ${push(parsed.maxPrice)}`);
  }

  if (parsed.minHotelRooms != null) {
    conditions.push(
      `hotel_room_counts.total_rooms >= ${push(parsed.minHotelRooms)}`,
    );
  }

  if (parsed.maxHotelRooms != null) {
    conditions.push(
      `hotel_room_counts.total_rooms <= ${push(parsed.maxHotelRooms)}`,
    );
  }

  if (parsed.startDate && parsed.endDate) {
    const startRef = push(parsed.startDate);
    const endRef = push(parsed.endDate);

    conditions.push(`
      NOT EXISTS (
        SELECT 1
        FROM booking AS b
        WHERE b.room_id = r.room_id
          AND b.status = 'ACTIVE'
          AND daterange(b.start_date, b.end_date, '[)') && daterange(${startRef}::date, ${endRef}::date, '[)')
      )
    `);

    conditions.push(`
      NOT EXISTS (
        SELECT 1
        FROM renting AS rt
        WHERE rt.room_id = r.room_id
          AND rt.status = 'ONGOING'
          AND daterange(rt.checkin_date, rt.checkout_date, '[)') && daterange(${startRef}::date, ${endRef}::date, '[)')
      )
    `);
  }

  const query = `
    WITH hotel_room_counts AS (
      SELECT hotel_id, COUNT(*)::INT AS total_rooms
      FROM room
      GROUP BY hotel_id
    )
    SELECT
        r.room_id AS "roomId",
        r.room_number AS "roomNumber",
        r.capacity,
        r.price_per_night::FLOAT8 AS "pricePerNight",
        r.is_extendable AS "isExtendable",
        r.has_sea_view AS "hasSeaView",
        r.has_mountain_view AS "hasMountainView",
        r.damage_notes AS "damageNotes",
        h.hotel_id AS "hotelId",
        h.name AS "hotelName",
        h.area,
        h.category,
        hc.chain_id AS "chainId",
        hc.name AS "chainName",
        hotel_room_counts.total_rooms AS "totalRooms",
        COALESCE(ARRAY_AGG(DISTINCT a.name ORDER BY a.name) FILTER (WHERE a.name IS NOT NULL), '{}') AS amenities
    FROM room AS r
    JOIN hotel AS h ON h.hotel_id = r.hotel_id
    JOIN hotel_chain AS hc ON hc.chain_id = h.chain_id
    JOIN hotel_room_counts ON hotel_room_counts.hotel_id = h.hotel_id
    LEFT JOIN room_amenity AS ra ON ra.room_id = r.room_id
    LEFT JOIN amenity AS a ON a.amenity_id = ra.amenity_id
    ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
    GROUP BY r.room_id, h.hotel_id, hc.chain_id, hotel_room_counts.total_rooms
    ORDER BY h.area, hc.name, h.name, r.price_per_night, r.room_number
  `;

  return selectRows<SearchRoomResult>(query, values);
}
