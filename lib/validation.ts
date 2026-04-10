import { z } from "zod";

import { employeeRoleNames, paymentMethods } from "@/types/hotel";

const optionalInt = z.preprocess(
  (value) => (value === "" || value == null ? undefined : Number(value)),
  z.number().int().positive().optional(),
);

const optionalNumber = z.preprocess(
  (value) => (value === "" || value == null ? undefined : Number(value)),
  z.number().positive().optional(),
);

export const roomSearchSchema = z
  .object({
    startDate: z.string().optional().default(""),
    endDate: z.string().optional().default(""),
    capacity: optionalInt,
    area: z.string().trim().optional(),
    chainId: optionalInt,
    category: optionalInt,
    minPrice: optionalNumber,
    maxPrice: optionalNumber,
    minHotelRooms: optionalInt,
    maxHotelRooms: optionalInt,
  })
  .superRefine((value, ctx) => {
    if (value.startDate && value.endDate && value.endDate <= value.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be after start date.",
      });
    }

    if (
      value.minPrice != null &&
      value.maxPrice != null &&
      value.maxPrice < value.minPrice
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["maxPrice"],
        message: "Max price must be greater than or equal to min price.",
      });
    }

    if (
      value.minHotelRooms != null &&
      value.maxHotelRooms != null &&
      value.maxHotelRooms < value.minHotelRooms
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["maxHotelRooms"],
        message:
          "Maximum hotel room count must be greater than or equal to minimum.",
      });
    }
  });

export const customerSchema = z.object({
  customerId: optionalInt,
  fullName: z.string().trim().min(2, "Full name is required."),
  address: z.string().trim().min(5, "Address is required."),
  idType: z.string().trim().min(2, "ID type is required."),
  idNumber: z.string().trim().min(2, "ID number is required."),
  registrationDate: z.string().min(1, "Registration date is required."),
});

export const hotelSchema = z
  .object({
    hotelId: optionalInt,
    chainId: z.coerce.number().int().positive(),
    name: z.string().trim().min(2, "Hotel name is required."),
    category: z.coerce.number().int().min(1).max(5),
    address: z.string().trim().min(5, "Address is required."),
    area: z.string().trim().min(2, "Area is required."),
    contactEmail: z.email("A valid email is required."),
    contactPhone: z.string().trim().min(7, "Phone number is required."),
    managerId: z.preprocess(
      (value) =>
        value === "" || value == null || value === "none"
          ? undefined
          : Number(value),
      z.number().int().positive().optional(),
    ),
    managerFullName: z.string().trim().optional().default(""),
    managerAddress: z.string().trim().optional().default(""),
    managerSsnSin: z.string().trim().optional().default(""),
  })
  .superRefine((value, ctx) => {
    if (value.hotelId) {
      if (!value.managerId) {
        ctx.addIssue({
          code: "custom",
          path: ["managerId"],
          message: "A manager must be assigned to every hotel.",
        });
      }

      return;
    }

    if (value.managerFullName.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["managerFullName"],
        message: "Manager name is required when creating a hotel.",
      });
    }

    if (value.managerAddress.length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["managerAddress"],
        message: "Manager address is required when creating a hotel.",
      });
    }

    if (value.managerSsnSin.length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["managerSsnSin"],
        message: "Manager SSN or SIN is required when creating a hotel.",
      });
    }
  });

export const roomSchema = z.object({
  roomId: optionalInt,
  hotelId: z.coerce.number().int().positive(),
  roomNumber: z.string().trim().min(1, "Room number is required."),
  capacity: z.coerce.number().int().min(1),
  pricePerNight: z.coerce.number().positive(),
  hasSeaView: z.boolean(),
  hasMountainView: z.boolean(),
  isExtendable: z.boolean(),
  damageNotes: z.string().trim().optional(),
  amenityIds: z
    .array(z.coerce.number().int().positive())
    .min(1, "Select at least one amenity."),
});

export const employeeSchema = z.object({
  employeeId: optionalInt,
  hotelId: z.coerce.number().int().positive(),
  fullName: z.string().trim().min(2, "Employee name is required."),
  address: z.string().trim().min(5, "Address is required."),
  ssnSin: z.string().trim().min(3, "SSN or SIN is required."),
  roleNames: z
    .array(z.enum(employeeRoleNames))
    .min(1, "Select at least one role."),
});

export const bookingSchema = z
  .object({
    customerId: z.coerce.number().int().positive(),
    roomId: z.coerce.number().int().positive(),
    hotelId: z.coerce.number().int().positive(),
    startDate: z.string().min(1, "Start date is required."),
    endDate: z.string().min(1, "End date is required."),
  })
  .superRefine((value, ctx) => {
    if (value.endDate <= value.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be after start date.",
      });
    }
  });

export const rentingSchema = z
  .object({
    bookingId: optionalInt,
    customerId: z.coerce.number().int().positive(),
    roomId: z.coerce.number().int().positive(),
    hotelId: z.coerce.number().int().positive(),
    employeeId: z.coerce.number().int().positive(),
    checkinDate: z.string().min(1, "Check-in date is required."),
    checkoutDate: z.string().min(1, "Checkout date is required."),
  })
  .superRefine((value, ctx) => {
    if (value.checkoutDate <= value.checkinDate) {
      ctx.addIssue({
        code: "custom",
        path: ["checkoutDate"],
        message: "Checkout date must be after check-in date.",
      });
    }
  });

export const paymentSchema = z.object({
  rentingId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  method: z.enum(paymentMethods),
  paymentDate: z.string().min(1, "Payment date is required."),
});
