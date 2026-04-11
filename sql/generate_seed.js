import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const customerNames = fs
  .readFileSync(path.join(__dirname, "names.txt"), "utf-8")
  .split("\n")
  .map((n) => n.trim())
  .filter(Boolean)
  .map((n) => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase());

const employeeNames = fs
  .readFileSync(path.join(__dirname, "employee_names.txt"), "utf-8")
  .split("\n")
  .map((n) => n.trim())
  .filter(Boolean)
  .map((n) => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase());

const chains = [
  {
    name: "Northern Stay",
    hq: "100 Wellington St, Ottawa, ON",
    email: "contact@northernstay.com",
    phone: "+1-613-555-0100",
  },
  {
    name: "Maple Crown",
    hq: "250 Bay St, Toronto, ON",
    email: "contact@maplecrown.com",
    phone: "+1-416-555-0100",
  },
  {
    name: "Blue Harbor Hotels",
    hq: "890 Water St, Vancouver, BC",
    email: "contact@blueharbor.com",
    phone: "+1-604-555-0100",
  },
  {
    name: "Summit Suites",
    hq: "12 Mountain Rd, Denver, CO",
    email: "contact@summitsuites.com",
    phone: "+1-303-555-0100",
  },
  {
    name: "Urban Haven",
    hq: "77 Park Ave, New York, NY",
    email: "contact@urbanhaven.com",
    phone: "+1-212-555-0100",
  },
];

const areas = [
  "Ottawa, ON",
  "Toronto, ON",
  "Montreal, QC",
  "Vancouver, BC",
  "Calgary, AB",
  "Halifax, NS",
  "New York, NY",
  "Boston, MA",
  "Chicago, IL",
  "Seattle, WA",
  "Miami, FL",
  "Denver, CO",
  "San Francisco, CA",
  "Los Angeles, CA",
  "Quebec City, QC",
  "Washington, DC",
];

const categories = [3, 4, 5, 2, 4, 1, 5, 3];

const seaViewAreas = new Set([
  "Vancouver, BC",
  "Miami, FL",
  "Halifax, NS",
  "Los Angeles, CA",
]);
const mountainViewAreas = new Set(["Denver, CO", "Calgary, AB", "Seattle, WA"]);

const amenityMap = {
  1: [1, 2], // Wi-Fi, TV
  2: [1, 2, 4], // Wi-Fi, TV, Mini Fridge
  3: [1, 2, 3], // Wi-Fi, TV, Air Conditioning
  4: [1, 2, 3, 5], // Wi-Fi, TV, Air Conditioning, Balcony
  5: [1, 2, 3, 4, 6], // Wi-Fi, TV, Air Conditioning, Mini Fridge, Kitchenette
};

const lines = [];
const p = (s) => lines.push(s);

p("-- Seed data for e-Hotels database");
p("-- Generated from generate_seed.js");
p("");
p("BEGIN;");
p("");

// --- Roles ---
p("-- Roles");
p("INSERT INTO role (role_name) VALUES ('Manager');");
p("INSERT INTO role (role_name) VALUES ('Front Desk');");
p("INSERT INTO role (role_name) VALUES ('Housekeeping');");
p("INSERT INTO role (role_name) VALUES ('Concierge');");
p("");

// --- Amenities ---
p("-- Amenities");
p("INSERT INTO amenity (name) VALUES ('Wi-Fi');");
p("INSERT INTO amenity (name) VALUES ('TV');");
p("INSERT INTO amenity (name) VALUES ('Air Conditioning');");
p("INSERT INTO amenity (name) VALUES ('Mini Fridge');");
p("INSERT INTO amenity (name) VALUES ('Balcony');");
p("INSERT INTO amenity (name) VALUES ('Kitchenette');");
p("");

// --- Hotel Chains ---
p("-- Hotel Chains");
for (const c of chains) {
  p(
    `INSERT INTO hotel_chain (name, hq_address, contact_email, contact_phone) VALUES ('${c.name}', '${c.hq}', '${c.email}', '${c.phone}');`,
  );
}
p("");

// --- Hotels ---
p("-- Hotels (40 total: 8 per chain)");
const hotels = [];
for (let ci = 0; ci < 5; ci++) {
  for (let hi = 0; hi < 8; hi++) {
    const areaIdx = (ci * 2 + hi) % 16;
    const area = areas[areaIdx];
    const city = area.split(",")[0];
    const chain = chains[ci];
    const chainId = ci + 1;
    const hotelIdx = hi + 1;
    const cat = categories[hi];
    const addr = `${1000 + chainId * 100 + hotelIdx} Main St, ${area}`;
    const email = `${chain.name.replace(/ /g, "").toLowerCase()}${hotelIdx}@hotels.example`;
    const phone = `+1-555-${String(chainId * 100 + hotelIdx).padStart(4, "0")}`;
    const name = `${chain.name} ${city}`;
    hotels.push({
      chainId,
      hotelIdx,
      name,
      cat,
      addr,
      area,
      email,
      phone,
    });
    p(
      `INSERT INTO hotel (chain_id, name, category, address, area, contact_email, contact_phone) VALUES (${chainId}, '${name}', ${cat}, '${addr}', '${area}', '${email}', '${phone}');`,
    );
  }
}
p("");

// --- Employees ---
p("-- Employees (3 per hotel: manager, front desk, concierge)");
for (let h = 0; h < 40; h++) {
  const hotelId = h + 1;
  const hotel = hotels[h];
  const area = hotel.area;
  const hi = hotel.hotelIdx;
  const ci = hotel.chainId;

  const mgrName = employeeNames[(h * 3) % employeeNames.length];
  const fdName = employeeNames[(h * 3 + 1) % employeeNames.length];
  const cgName = employeeNames[(h * 3 + 2) % employeeNames.length];

  p(
    `INSERT INTO employee (hotel_id, full_name, address, ssn_sin) VALUES (${hotelId}, '${mgrName}', 'Residence ${hi}, ${area}', 'MAN-${ci}-${hi}');`,
  );
  p(
    `INSERT INTO employee (hotel_id, full_name, address, ssn_sin) VALUES (${hotelId}, '${fdName}', 'Residence FD ${hi}, ${area}', 'FD-${ci}-${hi}');`,
  );
  p(
    `INSERT INTO employee (hotel_id, full_name, address, ssn_sin) VALUES (${hotelId}, '${cgName}', 'Residence CG ${hi}, ${area}', 'CG-${ci}-${hi}');`,
  );
}
p("");

// --- Employee Roles ---
p("-- Employee Roles");
for (let h = 0; h < 40; h++) {
  const mgrId = h * 3 + 1;
  const fdId = h * 3 + 2;
  const cgId = h * 3 + 3;

  p(`INSERT INTO employee_role (employee_id, role_id) VALUES (${mgrId}, 1);`);
  p(`INSERT INTO employee_role (employee_id, role_id) VALUES (${fdId}, 2);`);
  p(`INSERT INTO employee_role (employee_id, role_id) VALUES (${cgId}, 3);`);
  p(`INSERT INTO employee_role (employee_id, role_id) VALUES (${cgId}, 4);`);
}
p("");

// --- Assign Managers ---
p("-- Assign managers to hotels");
for (let h = 0; h < 40; h++) {
  const hotelId = h + 1;
  const mgrId = h * 3 + 1;
  p(`UPDATE hotel SET manager_id = ${mgrId} WHERE hotel_id = ${hotelId};`);
}
p("");

// --- Rooms ---
p("-- Rooms (5 per hotel, 200 total)");
for (let h = 0; h < 40; h++) {
  const hotelId = h + 1;
  const hotel = hotels[h];
  const area = hotel.area;
  const ci = hotel.chainId;
  const hi = hotel.hotelIdx;

  for (let ri = 1; ri <= 5; ri++) {
    const roomNum = `10${ri}`;
    const capacity = ri;
    const price = (95 + ci * 20 + hi * 8 + ri * 18).toFixed(2);
    const seaView = ri >= 4 && seaViewAreas.has(area) ? "TRUE" : "FALSE";
    const mtnView = ri >= 4 && mountainViewAreas.has(area) ? "TRUE" : "FALSE";
    const extendable = ri >= 3 ? "TRUE" : "FALSE";
    const damage = ri === 5 && hi % 3 === 0 ? "'Minor lamp damage'" : "NULL";

    p(
      `INSERT INTO room (hotel_id, room_number, capacity, price_per_night, has_sea_view, has_mountain_view, is_extendable, damage_notes) VALUES (${hotelId}, '${roomNum}', ${capacity}, ${price}, ${seaView}, ${mtnView}, ${extendable}, ${damage});`,
    );
  }
}
p("");

// --- Room Amenities ---
p("-- Room Amenities");
for (let h = 0; h < 40; h++) {
  for (let ri = 1; ri <= 5; ri++) {
    const roomId = h * 5 + ri;
    for (const amenityId of amenityMap[ri]) {
      p(
        `INSERT INTO room_amenity (room_id, amenity_id) VALUES (${roomId}, ${amenityId});`,
      );
    }
  }
}
p("");

// --- Customers ---
p("-- Customers (24)");
const idTypes = ["DRIVERS_LICENSE", "SSN", "PASSPORT"];
for (let i = 1; i <= 24; i++) {
  const name = customerNames[i - 1] || `Customer ${i}`;
  const idType = idTypes[i % 3];
  const idNum = `ID-${String(i).padStart(4, "0")}`;
  p(
    `INSERT INTO customer (full_name, address, id_type, id_number, registration_date) VALUES ('${name}', '${500 + i} Customer Ave', '${idType}', '${idNum}', CURRENT_DATE - ${i * 3});`,
  );
}
p("");

// --- Bookings (10 active) ---
p("-- Active Bookings (10)");
for (let i = 1; i <= 10; i++) {
  const roomId = i;
  const hotelId = Math.ceil(i / 5);
  const customerId = i;
  p(
    `INSERT INTO booking (booking_date, start_date, end_date, status, customer_id, room_id, hotel_id) VALUES (CURRENT_DATE - 5, CURRENT_DATE + ${i}, CURRENT_DATE + ${i + 2}, 'ACTIVE', ${customerId}, ${roomId}, ${hotelId});`,
  );
}
p("");

// --- Ongoing Rentings (6) ---
p("-- Ongoing Rentings (6)");
for (let i = 0; i < 6; i++) {
  const roomId = 21 + i;
  const hotelId = Math.ceil(roomId / 5);
  const customerId = 11 + i;
  const fdEmployeeId = (hotelId - 1) * 3 + 2;
  p(
    `INSERT INTO renting (checkin_date, checkout_date, status, customer_id, room_id, hotel_id, employee_id) VALUES (CURRENT_DATE - 1, CURRENT_DATE + 2, 'ONGOING', ${customerId}, ${roomId}, ${hotelId}, ${fdEmployeeId});`,
  );
}
p("");

// --- Payments for ongoing rentings ---
p("-- Payments for ongoing rentings");
for (let i = 1; i <= 6; i++) {
  const amount = (250 + i * 25).toFixed(2);
  const methodIdx = i % 4;
  const method =
    methodIdx === 0
      ? "CARD"
      : methodIdx === 1
        ? "CASH"
        : methodIdx === 2
          ? "DEBIT"
          : "ONLINE";
  p(
    `INSERT INTO payment (payment_date, amount, method, renting_id) VALUES (CURRENT_DATE, ${amount}, '${method}', ${i});`,
  );
}
p("");

// --- Converted booking (booking 11 -> renting 7) ---
p("-- Converted booking: booking 11, room 31 (hotel 7), customer 11");
p(
  `INSERT INTO booking (booking_date, start_date, end_date, status, customer_id, room_id, hotel_id) VALUES (CURRENT_DATE - 2, CURRENT_DATE, CURRENT_DATE + 3, 'ACTIVE', 11, 31, 7);`,
);
p(
  `INSERT INTO renting (checkin_date, checkout_date, status, booking_id, customer_id, room_id, hotel_id, employee_id) VALUES (CURRENT_DATE, CURRENT_DATE + 3, 'ONGOING', 11, 11, 31, 7, 20);`,
);
p(`UPDATE booking SET status = 'CONVERTED' WHERE booking_id = 11;`);
p("");

// --- Cancelled booking (booking 12) ---
p("-- Cancelled booking: booking 12, room 36 (hotel 8), customer 13");
p(
  `INSERT INTO booking (booking_date, start_date, end_date, status, customer_id, room_id, hotel_id) VALUES (CURRENT_DATE - 4, CURRENT_DATE + 7, CURRENT_DATE + 10, 'ACTIVE', 13, 36, 8);`,
);
p(`UPDATE booking SET status = 'CANCELLED' WHERE booking_id = 12;`);
p("");

// --- Completed renting (renting 8) ---
p("-- Completed renting: renting 8, room 41 (hotel 9), customer 15");
p(
  `INSERT INTO renting (checkin_date, checkout_date, status, customer_id, room_id, hotel_id, employee_id) VALUES (CURRENT_DATE - 5, CURRENT_DATE - 1, 'ONGOING', 15, 41, 9, 26);`,
);
p(
  `INSERT INTO payment (payment_date, amount, method, renting_id) VALUES (CURRENT_DATE - 1, 430.00, 'CARD', 8);`,
);
p(`UPDATE renting SET status = 'COMPLETED' WHERE renting_id = 8;`);
p("");

p("COMMIT;");

console.log(lines.join("\n"));
