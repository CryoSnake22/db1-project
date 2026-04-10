"use server";

import { revalidatePath } from "next/cache";

import { pool, withTransaction } from "@/lib/db";
import {
  bookingSchema,
  customerSchema,
  employeeSchema,
  hotelSchema,
  paymentSchema,
  rentingSchema,
  roomSchema,
} from "@/lib/validation";
import type { ActionState } from "@/types/hotel";

const initialActionState: ActionState = { status: "idle" };

function success(message: string): ActionState {
  return { status: "success", message };
}

function failure(
  message: string,
  errors?: Record<string, string[]>,
): ActionState {
  return { status: "error", message, errors };
}

function normalizeFieldErrors(error: {
  flatten: () => { fieldErrors: Record<string, string[] | undefined> };
}) {
  const fieldErrors = error.flatten().fieldErrors;
  const normalized = Object.fromEntries(
    Object.entries(fieldErrors).map(([key, value]) => [key, value ?? []]),
  );
  return normalized;
}

function checked(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function optionalNumber(formData: FormData, key: string) {
  const value = formData.get(key);
  if (value == null || value === "") {
    return undefined;
  }

  return Number(value);
}

export async function upsertCustomerAction(
  previousState: ActionState = initialActionState,
  formData: FormData,
): Promise<ActionState> {
  void previousState;
  const parsed = customerSchema.safeParse({
    customerId: optionalNumber(formData, "customerId"),
    fullName: text(formData, "fullName"),
    address: text(formData, "address"),
    idType: text(formData, "idType"),
    idNumber: text(formData, "idNumber"),
    registrationDate: text(formData, "registrationDate"),
  });

  if (!parsed.success) {
    return failure(
      "Customer form has validation errors.",
      normalizeFieldErrors(parsed.error),
    );
  }

  try {
    if (parsed.data.customerId) {
      await pool.query(
        `
          UPDATE customer
          SET
              full_name = $2,
              address = $3,
              id_type = $4,
              id_number = $5,
              registration_date = $6
          WHERE customer_id = $1
        `,
        [
          parsed.data.customerId,
          parsed.data.fullName,
          parsed.data.address,
          parsed.data.idType,
          parsed.data.idNumber,
          parsed.data.registrationDate,
        ],
      );
    } else {
      await pool.query(
        `
          INSERT INTO customer (full_name, address, id_type, id_number, registration_date)
          VALUES ($1, $2, $3, $4, $5)
        `,
        [
          parsed.data.fullName,
          parsed.data.address,
          parsed.data.idType,
          parsed.data.idNumber,
          parsed.data.registrationDate,
        ],
      );
    }
  } catch (error) {
    return failure(
      error instanceof Error ? error.message : "Unable to save customer.",
    );
  }

  revalidatePath("/");
  return success(
    parsed.data.customerId ? "Customer updated." : "Customer created.",
  );
}

export async function deleteCustomerAction(formData: FormData) {
  await pool.query("DELETE FROM customer WHERE customer_id = $1", [
    Number(formData.get("customerId")),
  ]);
  revalidatePath("/");
}

export async function upsertHotelAction(
  previousState: ActionState = initialActionState,
  formData: FormData,
): Promise<ActionState> {
  void previousState;
  const parsed = hotelSchema.safeParse({
    hotelId: optionalNumber(formData, "hotelId"),
    chainId: text(formData, "chainId"),
    name: text(formData, "name"),
    category: text(formData, "category"),
    address: text(formData, "address"),
    area: text(formData, "area"),
    contactEmail: text(formData, "contactEmail"),
    contactPhone: text(formData, "contactPhone"),
    managerId: optionalNumber(formData, "managerId") ?? null,
    managerFullName: text(formData, "managerFullName"),
    managerAddress: text(formData, "managerAddress"),
    managerSsnSin: text(formData, "managerSsnSin"),
  });

  if (!parsed.success) {
    return failure(
      "Hotel form has validation errors.",
      normalizeFieldErrors(parsed.error),
    );
  }

  try {
    if (parsed.data.hotelId) {
      await pool.query(
        `
          UPDATE hotel
          SET
              chain_id = $2,
              name = $3,
              category = $4,
              address = $5,
              area = $6,
              contact_email = $7,
              contact_phone = $8,
              manager_id = $9
          WHERE hotel_id = $1
        `,
        [
          parsed.data.hotelId,
          parsed.data.chainId,
          parsed.data.name,
          parsed.data.category,
          parsed.data.address,
          parsed.data.area,
          parsed.data.contactEmail,
          parsed.data.contactPhone,
          parsed.data.managerId ?? null,
        ],
      );
    } else {
      await withTransaction(async (client) => {
        const hotelInsert = await client.query<{ hotel_id: number }>(
          `
            INSERT INTO hotel (
                chain_id,
                name,
                category,
                address,
                area,
                contact_email,
                contact_phone,
                manager_id
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, NULL)
            RETURNING hotel_id
          `,
          [
            parsed.data.chainId,
            parsed.data.name,
            parsed.data.category,
            parsed.data.address,
            parsed.data.area,
            parsed.data.contactEmail,
            parsed.data.contactPhone,
          ],
        );

        const hotelId = hotelInsert.rows[0].hotel_id;

        const managerInsert = await client.query<{ employee_id: number }>(
          `
            INSERT INTO employee (hotel_id, full_name, address, ssn_sin)
            VALUES ($1, $2, $3, $4)
            RETURNING employee_id
          `,
          [
            hotelId,
            parsed.data.managerFullName,
            parsed.data.managerAddress,
            parsed.data.managerSsnSin,
          ],
        );

        const managerId = managerInsert.rows[0].employee_id;

        await client.query(
          `
            INSERT INTO employee_role (employee_id, role_id)
            SELECT $1, role_id
            FROM role
            WHERE role_name = 'Manager'
          `,
          [managerId],
        );

        await client.query(
          "UPDATE hotel SET manager_id = $2 WHERE hotel_id = $1",
          [hotelId, managerId],
        );
      });
    }
  } catch (error) {
    return failure(
      error instanceof Error ? error.message : "Unable to save hotel.",
    );
  }

  revalidatePath("/");
  return success(parsed.data.hotelId ? "Hotel updated." : "Hotel created.");
}

export async function deleteHotelAction(formData: FormData) {
  await pool.query("DELETE FROM hotel WHERE hotel_id = $1", [
    Number(formData.get("hotelId")),
  ]);
  revalidatePath("/");
}

export async function upsertRoomAction(
  previousState: ActionState = initialActionState,
  formData: FormData,
): Promise<ActionState> {
  void previousState;
  const parsed = roomSchema.safeParse({
    roomId: optionalNumber(formData, "roomId"),
    hotelId: text(formData, "hotelId"),
    roomNumber: text(formData, "roomNumber"),
    capacity: text(formData, "capacity"),
    pricePerNight: text(formData, "pricePerNight"),
    hasSeaView: checked(formData, "hasSeaView"),
    hasMountainView: checked(formData, "hasMountainView"),
    isExtendable: checked(formData, "isExtendable"),
    damageNotes: text(formData, "damageNotes"),
    amenityIds: formData.getAll("amenityIds").map((value) => String(value)),
  });

  if (!parsed.success) {
    return failure(
      "Room form has validation errors.",
      normalizeFieldErrors(parsed.error),
    );
  }

  try {
    await withTransaction(async (client) => {
      let roomId = parsed.data.roomId;

      if (roomId) {
        await client.query(
          `
            UPDATE room
            SET
                hotel_id = $2,
                room_number = $3,
                capacity = $4,
                price_per_night = $5,
                has_sea_view = $6,
                has_mountain_view = $7,
                is_extendable = $8,
                damage_notes = NULLIF($9, '')
            WHERE room_id = $1
          `,
          [
            roomId,
            parsed.data.hotelId,
            parsed.data.roomNumber,
            parsed.data.capacity,
            parsed.data.pricePerNight,
            parsed.data.hasSeaView,
            parsed.data.hasMountainView,
            parsed.data.isExtendable,
            parsed.data.damageNotes ?? "",
          ],
        );

        await client.query("DELETE FROM room_amenity WHERE room_id = $1", [
          roomId,
        ]);
      } else {
        const insert = await client.query<{ room_id: number }>(
          `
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
            VALUES ($1, $2, $3, $4, $5, $6, $7, NULLIF($8, ''))
            RETURNING room_id
          `,
          [
            parsed.data.hotelId,
            parsed.data.roomNumber,
            parsed.data.capacity,
            parsed.data.pricePerNight,
            parsed.data.hasSeaView,
            parsed.data.hasMountainView,
            parsed.data.isExtendable,
            parsed.data.damageNotes ?? "",
          ],
        );
        roomId = insert.rows[0].room_id;
      }

      for (const amenityId of parsed.data.amenityIds) {
        await client.query(
          "INSERT INTO room_amenity (room_id, amenity_id) VALUES ($1, $2)",
          [roomId, amenityId],
        );
      }
    });
  } catch (error) {
    return failure(
      error instanceof Error ? error.message : "Unable to save room.",
    );
  }

  revalidatePath("/");
  return success(parsed.data.roomId ? "Room updated." : "Room created.");
}

export async function deleteRoomAction(formData: FormData) {
  await pool.query("DELETE FROM room WHERE room_id = $1", [
    Number(formData.get("roomId")),
  ]);
  revalidatePath("/");
}

export async function upsertEmployeeAction(
  previousState: ActionState = initialActionState,
  formData: FormData,
): Promise<ActionState> {
  void previousState;
  const parsed = employeeSchema.safeParse({
    employeeId: optionalNumber(formData, "employeeId"),
    hotelId: text(formData, "hotelId"),
    fullName: text(formData, "fullName"),
    address: text(formData, "address"),
    ssnSin: text(formData, "ssnSin"),
    roleNames: formData.getAll("roleNames").map((value) => String(value)),
  });

  if (!parsed.success) {
    return failure(
      "Employee form has validation errors.",
      normalizeFieldErrors(parsed.error),
    );
  }

  try {
    await withTransaction(async (client) => {
      let employeeId = parsed.data.employeeId;

      if (employeeId) {
        await client.query(
          `
            UPDATE employee
            SET
                hotel_id = $2,
                full_name = $3,
                address = $4,
                ssn_sin = $5
            WHERE employee_id = $1
          `,
          [
            employeeId,
            parsed.data.hotelId,
            parsed.data.fullName,
            parsed.data.address,
            parsed.data.ssnSin,
          ],
        );

        await client.query("DELETE FROM employee_role WHERE employee_id = $1", [
          employeeId,
        ]);
      } else {
        const insert = await client.query<{ employee_id: number }>(
          `
            INSERT INTO employee (hotel_id, full_name, address, ssn_sin)
            VALUES ($1, $2, $3, $4)
            RETURNING employee_id
          `,
          [
            parsed.data.hotelId,
            parsed.data.fullName,
            parsed.data.address,
            parsed.data.ssnSin,
          ],
        );
        employeeId = insert.rows[0].employee_id;
      }

      const roleRows = await client.query<{ role_id: number }>(
        "SELECT role_id FROM role WHERE role_name = ANY($1::text[])",
        [parsed.data.roleNames],
      );

      for (const role of roleRows.rows) {
        await client.query(
          "INSERT INTO employee_role (employee_id, role_id) VALUES ($1, $2)",
          [employeeId, role.role_id],
        );
      }
    });
  } catch (error) {
    return failure(
      error instanceof Error ? error.message : "Unable to save employee.",
    );
  }

  revalidatePath("/");
  return success(
    parsed.data.employeeId ? "Employee updated." : "Employee created.",
  );
}

export async function deleteEmployeeAction(formData: FormData) {
  await pool.query("DELETE FROM employee WHERE employee_id = $1", [
    Number(formData.get("employeeId")),
  ]);
  revalidatePath("/");
}

export async function createBookingAction(
  previousState: ActionState = initialActionState,
  formData: FormData,
): Promise<ActionState> {
  void previousState;
  const parsed = bookingSchema.safeParse({
    customerId: text(formData, "customerId"),
    roomId: text(formData, "roomId"),
    hotelId: text(formData, "hotelId"),
    startDate: text(formData, "startDate"),
    endDate: text(formData, "endDate"),
  });

  if (!parsed.success) {
    return failure(
      "Booking form has validation errors.",
      normalizeFieldErrors(parsed.error),
    );
  }

  try {
    await pool.query(
      `
        INSERT INTO booking (booking_date, start_date, end_date, status, customer_id, room_id, hotel_id)
        VALUES (CURRENT_DATE, $1, $2, 'ACTIVE', $3, $4, $5)
      `,
      [
        parsed.data.startDate,
        parsed.data.endDate,
        parsed.data.customerId,
        parsed.data.roomId,
        parsed.data.hotelId,
      ],
    );
  } catch (error) {
    return failure(
      error instanceof Error ? error.message : "Unable to create booking.",
    );
  }

  revalidatePath("/");
  return success("Booking created.");
}

export async function createRentingAction(
  previousState: ActionState = initialActionState,
  formData: FormData,
): Promise<ActionState> {
  void previousState;
  const parsed = rentingSchema.safeParse({
    bookingId: optionalNumber(formData, "bookingId"),
    customerId: text(formData, "customerId"),
    roomId: text(formData, "roomId"),
    hotelId: text(formData, "hotelId"),
    employeeId: text(formData, "employeeId"),
    checkinDate: text(formData, "checkinDate"),
    checkoutDate: text(formData, "checkoutDate"),
  });

  if (!parsed.success) {
    return failure(
      "Renting form has validation errors.",
      normalizeFieldErrors(parsed.error),
    );
  }

  try {
    await pool.query(
      `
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
        VALUES ($1, $2, 'ONGOING', $3, $4, $5, $6, $7)
      `,
      [
        parsed.data.checkinDate,
        parsed.data.checkoutDate,
        parsed.data.bookingId ?? null,
        parsed.data.customerId,
        parsed.data.roomId,
        parsed.data.hotelId,
        parsed.data.employeeId,
      ],
    );
  } catch (error) {
    return failure(
      error instanceof Error ? error.message : "Unable to create renting.",
    );
  }

  revalidatePath("/");
  return success(
    parsed.data.bookingId
      ? "Booking converted to renting."
      : "Renting created.",
  );
}

export async function convertBookingToRentingAction(
  previousState: ActionState = initialActionState,
  formData: FormData,
): Promise<ActionState> {
  void previousState;
  const parsed = rentingSchema.safeParse({
    bookingId: text(formData, "bookingId"),
    customerId: text(formData, "customerId"),
    roomId: text(formData, "roomId"),
    hotelId: text(formData, "hotelId"),
    employeeId: text(formData, "employeeId"),
    checkinDate: text(formData, "checkinDate"),
    checkoutDate: text(formData, "checkoutDate"),
  });

  if (!parsed.success || !parsed.data.bookingId) {
    return failure(
      "Booking conversion form has validation errors.",
      parsed.success ? undefined : normalizeFieldErrors(parsed.error),
    );
  }

  try {
    await withTransaction(async (client) => {
      await client.query(
        `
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
          VALUES ($1, $2, 'ONGOING', $3, $4, $5, $6, $7)
        `,
        [
          parsed.data.checkinDate,
          parsed.data.checkoutDate,
          parsed.data.bookingId,
          parsed.data.customerId,
          parsed.data.roomId,
          parsed.data.hotelId,
          parsed.data.employeeId,
        ],
      );

      await client.query(
        "UPDATE booking SET status = 'CONVERTED' WHERE booking_id = $1",
        [parsed.data.bookingId],
      );
    });
  } catch (error) {
    return failure(
      error instanceof Error
        ? error.message
        : "Unable to convert booking to renting.",
    );
  }

  revalidatePath("/");
  return success("Booking converted to renting.");
}

export async function createPaymentAction(
  previousState: ActionState = initialActionState,
  formData: FormData,
): Promise<ActionState> {
  void previousState;
  const parsed = paymentSchema.safeParse({
    rentingId: text(formData, "rentingId"),
    amount: text(formData, "amount"),
    method: text(formData, "method"),
    paymentDate: text(formData, "paymentDate"),
  });

  if (!parsed.success) {
    return failure(
      "Payment form has validation errors.",
      normalizeFieldErrors(parsed.error),
    );
  }

  try {
    await pool.query(
      `
        INSERT INTO payment (payment_date, amount, method, renting_id)
        VALUES ($1, $2, $3, $4)
      `,
      [
        parsed.data.paymentDate,
        parsed.data.amount,
        parsed.data.method,
        parsed.data.rentingId,
      ],
    );
  } catch (error) {
    return failure(
      error instanceof Error ? error.message : "Unable to record payment.",
    );
  }

  revalidatePath("/");
  return success("Payment recorded.");
}
