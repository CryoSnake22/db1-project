"use client";

import { useActionState } from "react";

import {
  upsertCustomerAction,
  upsertEmployeeAction,
  upsertHotelAction,
  upsertRoomAction,
} from "@/app/actions";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  FieldError,
  FormMessage,
  initialActionState,
} from "@/components/dashboard/shared";
import type {
  CustomerRecord,
  DashboardData,
  EmployeeRecord,
  EmployeeRoleName,
  HotelRecord,
  RoomRecord,
} from "@/types/hotel";

function RoleCheckboxes({
  selectedRoles,
}: {
  selectedRoles: EmployeeRoleName[];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(["Manager", "Front Desk", "Housekeeping", "Concierge"] as EmployeeRoleName[]).map(
        (role) => (
          <label
            key={role}
            className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm"
          >
            <Checkbox
              name="roleNames"
              value={role}
              defaultChecked={selectedRoles.includes(role)}
            />
            <span>{role}</span>
          </label>
        ),
      )}
    </div>
  );
}

function AmenityCheckboxes({
  amenities,
  selectedAmenityIds,
}: {
  amenities: DashboardData["amenities"];
  selectedAmenityIds: number[];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {amenities.map((amenity) => (
        <label
          key={amenity.value}
          className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm"
        >
          <Checkbox
            name="amenityIds"
            value={amenity.value}
            defaultChecked={selectedAmenityIds.includes(Number(amenity.value))}
          />
          <span>{amenity.label}</span>
        </label>
      ))}
    </div>
  );
}

export function CustomerForm({ record }: { record?: CustomerRecord }) {
  const [state, action] = useActionState(upsertCustomerAction, initialActionState);

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="customerId" value={record?.customerId ?? ""} />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`customer-name-${record?.customerId ?? "new"}`}>
            Full name
          </Label>
          <Input
            id={`customer-name-${record?.customerId ?? "new"}`}
            name="fullName"
            defaultValue={record?.fullName ?? ""}
          />
          <FieldError state={state} field="fullName" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`customer-registration-${record?.customerId ?? "new"}`}>
            Registration date
          </Label>
          <Input
            id={`customer-registration-${record?.customerId ?? "new"}`}
            name="registrationDate"
            type="date"
            defaultValue={
              record?.registrationDate ?? new Date().toISOString().slice(0, 10)
            }
          />
          <FieldError state={state} field="registrationDate" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`customer-address-${record?.customerId ?? "new"}`}>
          Address
        </Label>
        <Textarea
          id={`customer-address-${record?.customerId ?? "new"}`}
          name="address"
          defaultValue={record?.address ?? ""}
        />
        <FieldError state={state} field="address" />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`customer-id-type-${record?.customerId ?? "new"}`}>
            ID type
          </Label>
          <Input
            id={`customer-id-type-${record?.customerId ?? "new"}`}
            name="idType"
            defaultValue={record?.idType ?? ""}
          />
          <FieldError state={state} field="idType" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`customer-id-number-${record?.customerId ?? "new"}`}>
            ID number
          </Label>
          <Input
            id={`customer-id-number-${record?.customerId ?? "new"}`}
            name="idNumber"
            defaultValue={record?.idNumber ?? ""}
          />
          <FieldError state={state} field="idNumber" />
        </div>
      </div>
      <FormMessage state={state} />
      <div className="flex justify-end">
        <Button type="submit">{record ? "Save customer" : "Create customer"}</Button>
      </div>
    </form>
  );
}

export function HotelForm({
  record,
  dashboard,
}: {
  record?: HotelRecord;
  dashboard: DashboardData;
}) {
  const [state, action] = useActionState(upsertHotelAction, initialActionState);
  const eligibleManagers = record
    ? dashboard.employees.filter(
        (employee) =>
          employee.hotelId === record.hotelId && employee.roles.includes("Manager"),
      )
    : [];

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="hotelId" value={record?.hotelId ?? ""} />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Chain</Label>
          <Select
            name="chainId"
            defaultValue={String(record?.chainId ?? dashboard.chains[0]?.value ?? "")}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select chain" />
            </SelectTrigger>
            <SelectContent>
              {dashboard.chains.map((chain) => (
                <SelectItem key={chain.value} value={chain.value}>
                  {chain.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError state={state} field="chainId" />
        </div>
        <div className="grid gap-2">
          <Label>Category</Label>
          <Select name="category" defaultValue={String(record?.category ?? 3)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((category) => (
                <SelectItem key={category} value={String(category)}>
                  {category} star
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError state={state} field="category" />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Hotel name</Label>
          <Input name="name" defaultValue={record?.name ?? ""} />
          <FieldError state={state} field="name" />
        </div>
        <div className="grid gap-2">
          <Label>Area</Label>
          <Input name="area" defaultValue={record?.area ?? ""} />
          <FieldError state={state} field="area" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label>Address</Label>
        <Textarea name="address" defaultValue={record?.address ?? ""} />
        <FieldError state={state} field="address" />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Contact email</Label>
          <Input
            name="contactEmail"
            type="email"
            defaultValue={record?.contactEmail ?? ""}
          />
          <FieldError state={state} field="contactEmail" />
        </div>
        <div className="grid gap-2">
          <Label>Contact phone</Label>
          <Input name="contactPhone" defaultValue={record?.contactPhone ?? ""} />
          <FieldError state={state} field="contactPhone" />
        </div>
      </div>
      <div className="grid gap-2">
        {record ? (
          <>
            <Label>Manager</Label>
            <Select
              name="managerId"
              defaultValue={record.managerId ? String(record.managerId) : ""}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select manager" />
              </SelectTrigger>
              <SelectContent>
                {eligibleManagers.map((employee) => (
                  <SelectItem key={employee.employeeId} value={String(employee.employeeId)}>
                    {employee.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError state={state} field="managerId" />
          </>
        ) : (
          <div className="grid gap-4 rounded-lg border border-border bg-muted/20 p-4">
            <div className="grid gap-1">
              <Label>Initial manager</Label>
              <p className="text-sm text-muted-foreground">
                Every hotel must have a manager, so creating a hotel also creates its
                first manager.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Manager name</Label>
                <Input name="managerFullName" />
                <FieldError state={state} field="managerFullName" />
              </div>
              <div className="grid gap-2">
                <Label>Manager SSN / SIN</Label>
                <Input name="managerSsnSin" />
                <FieldError state={state} field="managerSsnSin" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Manager address</Label>
              <Textarea name="managerAddress" />
              <FieldError state={state} field="managerAddress" />
            </div>
          </div>
        )}
      </div>
      <FormMessage state={state} />
      <div className="flex justify-end">
        <Button type="submit">{record ? "Save hotel" : "Create hotel"}</Button>
      </div>
    </form>
  );
}

export function EmployeeForm({
  record,
  dashboard,
}: {
  record?: EmployeeRecord;
  dashboard: DashboardData;
}) {
  const [state, action] = useActionState(upsertEmployeeAction, initialActionState);

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="employeeId" value={record?.employeeId ?? ""} />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Hotel</Label>
          <Select
            name="hotelId"
            defaultValue={String(
              record?.hotelId ?? dashboard.hotelOptions[0]?.value ?? "",
            )}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select hotel" />
            </SelectTrigger>
            <SelectContent>
              {dashboard.hotelOptions.map((hotel) => (
                <SelectItem key={hotel.value} value={hotel.value}>
                  {hotel.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError state={state} field="hotelId" />
        </div>
        <div className="grid gap-2">
          <Label>SSN / SIN</Label>
          <Input name="ssnSin" defaultValue={record?.ssnSin ?? ""} />
          <FieldError state={state} field="ssnSin" />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Employee name</Label>
          <Input name="fullName" defaultValue={record?.fullName ?? ""} />
          <FieldError state={state} field="fullName" />
        </div>
        <div className="grid gap-2">
          <Label>Address</Label>
          <Textarea name="address" defaultValue={record?.address ?? ""} />
          <FieldError state={state} field="address" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label>Roles</Label>
        <RoleCheckboxes selectedRoles={(record?.roles ?? []) as EmployeeRoleName[]} />
        <FieldError state={state} field="roleNames" />
      </div>
      <FormMessage state={state} />
      <div className="flex justify-end">
        <Button type="submit">{record ? "Save employee" : "Create employee"}</Button>
      </div>
    </form>
  );
}

export function RoomForm({
  record,
  dashboard,
}: {
  record?: RoomRecord;
  dashboard: DashboardData;
}) {
  const [state, action] = useActionState(upsertRoomAction, initialActionState);

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="roomId" value={record?.roomId ?? ""} />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Hotel</Label>
          <Select
            name="hotelId"
            defaultValue={String(
              record?.hotelId ?? dashboard.hotelOptions[0]?.value ?? "",
            )}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select hotel" />
            </SelectTrigger>
            <SelectContent>
              {dashboard.hotelOptions.map((hotel) => (
                <SelectItem key={hotel.value} value={hotel.value}>
                  {hotel.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError state={state} field="hotelId" />
        </div>
        <div className="grid gap-2">
          <Label>Room number</Label>
          <Input name="roomNumber" defaultValue={record?.roomNumber ?? ""} />
          <FieldError state={state} field="roomNumber" />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Capacity</Label>
          <Input
            name="capacity"
            type="number"
            min="1"
            defaultValue={record?.capacity ?? 1}
          />
          <FieldError state={state} field="capacity" />
        </div>
        <div className="grid gap-2">
          <Label>Price per night</Label>
          <Input
            name="pricePerNight"
            type="number"
            min="1"
            step="0.01"
            defaultValue={record?.pricePerNight ?? 100}
          />
          <FieldError state={state} field="pricePerNight" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm">
          <Checkbox name="hasSeaView" defaultChecked={record?.hasSeaView ?? false} />
          <span>Sea view</span>
        </label>
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm">
          <Checkbox
            name="hasMountainView"
            defaultChecked={record?.hasMountainView ?? false}
          />
          <span>Mountain view</span>
        </label>
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm">
          <Checkbox name="isExtendable" defaultChecked={record?.isExtendable ?? false} />
          <span>Extendable</span>
        </label>
      </div>
      <div className="grid gap-2">
        <Label>Damage notes</Label>
        <Textarea name="damageNotes" defaultValue={record?.damageNotes ?? ""} />
      </div>
      <div className="grid gap-2">
        <Label>Amenities</Label>
        <AmenityCheckboxes
          amenities={dashboard.amenities}
          selectedAmenityIds={record?.amenityIds ?? []}
        />
        <FieldError state={state} field="amenityIds" />
      </div>
      <FormMessage state={state} />
      <div className="flex justify-end">
        <Button type="submit">{record ? "Save room" : "Create room"}</Button>
      </div>
    </form>
  );
}
