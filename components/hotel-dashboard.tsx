"use client";

import {
  startTransition,
  useActionState,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useState,
} from "react";
import type { ReactNode } from "react";
import { Edit3, Trash2 } from "lucide-react";

import {
  convertBookingToRentingAction,
  createBookingAction,
  createPaymentAction,
  createRentingAction,
  deleteCustomerAction,
  deleteEmployeeAction,
  deleteHotelAction,
  deleteRoomAction,
  upsertCustomerAction,
  upsertEmployeeAction,
  upsertHotelAction,
  upsertRoomAction,
} from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type {
  ActionState,
  BookingRecord,
  CustomerRecord,
  DashboardData,
  EmployeeRecord,
  EmployeeRoleName,
  HotelRecord,
  PaymentMethod,
  RoomRecord,
  SearchRoomResult,
} from "@/types/hotel";

const initialActionState: ActionState = {
  status: "idle",
};

function FormMessage({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) {
    return null;
  }

  return (
    <p
      className={
        state.status === "success"
          ? "text-sm text-emerald-700"
          : "text-sm text-destructive"
      }
    >
      {state.message}
    </p>
  );
}

function FieldError({
  state,
  field,
}: {
  state: ActionState;
  field: string;
}) {
  const messages = state.errors?.[field];

  if (!messages?.length) {
    return null;
  }

  return <p className="text-xs text-destructive">{messages[0]}</p>;
}

function EntityDialog({
  title,
  description,
  triggerLabel,
  triggerIcon,
  children,
}: {
  title: string;
  description: string;
  triggerLabel: string;
  triggerIcon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {triggerIcon}
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

function DeleteButton({
  action,
  name,
  value,
}: {
  action: (formData: FormData) => Promise<void>;
  name: string;
  value: number;
}) {
  return (
    <form action={action}>
      <input type="hidden" name={name} value={value} />
      <Button type="submit" variant="ghost" size="sm">
        <Trash2 className="size-4" />
        Delete
      </Button>
    </form>
  );
}

function CustomerForm({
  record,
}: {
  record?: CustomerRecord;
}) {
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
            defaultValue={record?.registrationDate ?? new Date().toISOString().slice(0, 10)}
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

function HotelForm({
  record,
  dashboard,
}: {
  record?: HotelRecord;
  dashboard: DashboardData;
}) {
  const [state, action] = useActionState(upsertHotelAction, initialActionState);

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="hotelId" value={record?.hotelId ?? ""} />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Chain</Label>
          <Select name="chainId" defaultValue={String(record?.chainId ?? dashboard.chains[0]?.value ?? "")}>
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
          <Input name="contactEmail" type="email" defaultValue={record?.contactEmail ?? ""} />
          <FieldError state={state} field="contactEmail" />
        </div>
        <div className="grid gap-2">
          <Label>Contact phone</Label>
          <Input name="contactPhone" defaultValue={record?.contactPhone ?? ""} />
          <FieldError state={state} field="contactPhone" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label>Manager</Label>
        <Select
          name="managerId"
          defaultValue={record?.managerId ? String(record.managerId) : "none"}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select manager" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Unassigned</SelectItem>
            {dashboard.managerOptions.map((employee) => (
              <SelectItem key={employee.value} value={employee.value}>
                {employee.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError state={state} field="managerId" />
      </div>
      <FormMessage state={state} />
      <div className="flex justify-end">
        <Button type="submit">{record ? "Save hotel" : "Create hotel"}</Button>
      </div>
    </form>
  );
}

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

function EmployeeForm({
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
            defaultValue={String(record?.hotelId ?? dashboard.hotelOptions[0]?.value ?? "")}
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

function RoomForm({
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
            defaultValue={String(record?.hotelId ?? dashboard.hotelOptions[0]?.value ?? "")}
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
          <Input name="capacity" type="number" min="1" defaultValue={record?.capacity ?? 1} />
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

function CustomerSearch({
  chains,
  areas,
  customers,
  initialRooms,
}: {
  chains: DashboardData["chains"];
  areas: string[];
  customers: DashboardData["customerOptions"];
  initialRooms: SearchRoomResult[];
}) {
  const [rooms, setRooms] = useState(initialRooms);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    capacity: "",
    area: "all",
    chainId: "all",
    category: "all",
    minPrice: "",
    maxPrice: "",
    minHotelRooms: "",
    maxHotelRooms: "",
  });
  const deferredFilters = useDeferredValue(filters);
  const fetchRooms = useEffectEvent(async () => {
    const params = new URLSearchParams();

    Object.entries(deferredFilters).forEach(([key, value]) => {
      if (value && value !== "all") {
        params.set(key, value);
      }
    });

    const response = await fetch(`/api/rooms/search?${params.toString()}`, {
      cache: "no-store",
    });
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.message ?? "Unable to search rooms.");
      return;
    }

    setError("");
    setRooms(payload.rooms);
  });

  useEffect(() => {
    startTransition(() => {
      void fetchRooms();
    });
  }, [deferredFilters]);

  return (
    <div className="grid gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Search available rooms</CardTitle>
          <CardDescription>
            Adjust any criteria and the available options refresh immediately.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label>Start date</Label>
            <Input
              type="date"
              value={filters.startDate}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  startDate: event.target.value,
                }))
              }
            />
          </div>
          <div className="grid gap-2">
            <Label>End date</Label>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  endDate: event.target.value,
                }))
              }
            />
          </div>
          <div className="grid gap-2">
            <Label>Capacity</Label>
            <Input
              type="number"
              min="1"
              value={filters.capacity}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  capacity: event.target.value,
                }))
              }
            />
          </div>
          <div className="grid gap-2">
            <Label>Area</Label>
            <Select
              value={filters.area}
              onValueChange={(value) =>
                setFilters((current) => ({ ...current, area: value }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Any area" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any area</SelectItem>
                {areas.map((area) => (
                  <SelectItem key={area} value={area}>
                    {area}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Hotel chain</Label>
            <Select
              value={filters.chainId}
              onValueChange={(value) =>
                setFilters((current) => ({ ...current, chainId: value }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Any chain" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any chain</SelectItem>
                {chains.map((chain) => (
                  <SelectItem key={chain.value} value={chain.value}>
                    {chain.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Hotel category</Label>
            <Select
              value={filters.category}
              onValueChange={(value) =>
                setFilters((current) => ({ ...current, category: value }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Any category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any category</SelectItem>
                {[1, 2, 3, 4, 5].map((category) => (
                  <SelectItem key={category} value={String(category)}>
                    {category} star
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Min price</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={filters.minPrice}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    minPrice: event.target.value,
                  }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Max price</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={filters.maxPrice}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    maxPrice: event.target.value,
                  }))
                }
              />
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Min hotel rooms</Label>
              <Input
                type="number"
                min="1"
                value={filters.minHotelRooms}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    minHotelRooms: event.target.value,
                  }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Max hotel rooms</Label>
              <Input
                type="number"
                min="1"
                value={filters.maxHotelRooms}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    maxHotelRooms: event.target.value,
                  }))
                }
              />
            </div>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Matching rooms</CardTitle>
          <CardDescription>
            {rooms.length} room{rooms.length === 1 ? "" : "s"} currently match the
            active criteria.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {rooms.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
              No rooms match the current filters.
            </div>
          ) : (
            <div className="grid gap-4">
              {rooms.map((room) => (
                <Card key={room.roomId} className="border border-border shadow-none">
                  <CardContent className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_14rem]">
                    <div className="grid gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-medium">
                          {room.chainName} · {room.hotelName} · Room {room.roomNumber}
                        </h3>
                        <Badge variant="secondary">{room.category} star</Badge>
                        <Badge variant="outline">{room.area}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Capacity {room.capacity} · ${room.pricePerNight.toFixed(2)} per
                        night · {room.totalRooms} rooms in hotel
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {room.amenities.map((amenity) => (
                          <Badge key={amenity} variant="outline">
                            {amenity}
                          </Badge>
                        ))}
                        {room.hasSeaView ? <Badge variant="secondary">Sea view</Badge> : null}
                        {room.hasMountainView ? (
                          <Badge variant="secondary">Mountain view</Badge>
                        ) : null}
                        {room.isExtendable ? (
                          <Badge variant="secondary">Extendable</Badge>
                        ) : null}
                      </div>
                      {room.damageNotes ? (
                        <p className="text-sm text-muted-foreground">
                          Damage notes: {room.damageNotes}
                        </p>
                      ) : null}
                    </div>
                    <BookingDialog room={room} customers={customers} filters={filters} />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function BookingDialog({
  room,
  customers,
  filters,
}: {
  room: SearchRoomResult;
  customers: DashboardData["customerOptions"];
  filters: {
    startDate: string;
    endDate: string;
  };
}) {
  const [state, action] = useActionState(createBookingAction, initialActionState);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full lg:w-auto">Book room</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Book room {room.roomNumber}</DialogTitle>
          <DialogDescription>
            Create a booking for {room.hotelName} in {room.area}.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="grid gap-4">
          <input type="hidden" name="roomId" value={room.roomId} />
          <input type="hidden" name="hotelId" value={room.hotelId} />
          <div className="grid gap-2">
            <Label>Customer</Label>
            <Select name="customerId" defaultValue={customers[0]?.value}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem key={customer.value} value={customer.value}>
                    {customer.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError state={state} field="customerId" />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Start date</Label>
              <Input
                name="startDate"
                type="date"
                defaultValue={filters.startDate}
              />
              <FieldError state={state} field="startDate" />
            </div>
            <div className="grid gap-2">
              <Label>End date</Label>
              <Input
                name="endDate"
                type="date"
                defaultValue={filters.endDate}
              />
              <FieldError state={state} field="endDate" />
            </div>
          </div>
          <FormMessage state={state} />
          <div className="flex justify-end">
            <Button type="submit">Confirm booking</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function OperationsForms({
  dashboard,
}: {
  dashboard: DashboardData;
}) {
  const defaultBooking = dashboard.activeBookings[0];
  const defaultRoom = dashboard.rooms[0];
  const [selectedBookingId, setSelectedBookingId] = useState(
    String(defaultBooking?.bookingId ?? ""),
  );
  const [selectedRoomId, setSelectedRoomId] = useState(String(defaultRoom?.roomId ?? ""));
  const selectedBooking = dashboard.activeBookings.find(
    (booking) => String(booking.bookingId) === selectedBookingId,
  );
  const selectedRoom = dashboard.rooms.find(
    (room) => String(room.roomId) === selectedRoomId,
  );
  const [rentingState, rentingAction] = useActionState(
    createRentingAction,
    initialActionState,
  );
  const [conversionState, conversionAction] = useActionState(
    convertBookingToRentingAction,
    initialActionState,
  );
  const [paymentState, paymentAction] = useActionState(
    createPaymentAction,
    initialActionState,
  );

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Walk-in renting</CardTitle>
          <CardDescription>Create a renting without a prior booking.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={rentingAction} className="grid gap-3">
            <div className="grid gap-2">
              <Label>Customer</Label>
              <Select name="customerId" defaultValue={dashboard.customerOptions[0]?.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {dashboard.customerOptions.map((customer) => (
                    <SelectItem key={customer.value} value={customer.value}>
                      {customer.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError state={rentingState} field="customerId" />
            </div>
            <div className="grid gap-2">
              <Label>Room</Label>
              <Select value={selectedRoomId} onValueChange={setSelectedRoomId} name="roomId">
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {dashboard.roomOptions.map((room) => (
                    <SelectItem key={room.value} value={room.value}>
                      {room.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError state={rentingState} field="roomId" />
            </div>
            <input type="hidden" name="hotelId" value={selectedRoom?.hotelId ?? ""} />
            <div className="rounded-lg border border-border p-3 text-sm text-muted-foreground">
              Hotel: {selectedRoom?.hotelName ?? "Select a room"}
            </div>
            <div className="grid gap-2">
              <Label>Employee</Label>
              <Select name="employeeId" defaultValue={dashboard.frontDeskOptions[0]?.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {dashboard.frontDeskOptions.map((employee) => (
                    <SelectItem key={employee.value} value={employee.value}>
                      {employee.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError state={rentingState} field="employeeId" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Check-in</Label>
                <Input name="checkinDate" type="date" />
                <FieldError state={rentingState} field="checkinDate" />
              </div>
              <div className="grid gap-2">
                <Label>Checkout</Label>
                <Input name="checkoutDate" type="date" />
                <FieldError state={rentingState} field="checkoutDate" />
              </div>
            </div>
            <FormMessage state={rentingState} />
            <Button type="submit">Create renting</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Booking check-in</CardTitle>
          <CardDescription>Transform an active booking into a renting.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={conversionAction} className="grid gap-3">
            <div className="grid gap-2">
              <Label>Booking</Label>
              <Select
                value={selectedBookingId}
                onValueChange={setSelectedBookingId}
                name="bookingId"
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select booking" />
                </SelectTrigger>
                <SelectContent>
                  {dashboard.activeBookings.map((booking) => (
                    <SelectItem key={booking.bookingId} value={String(booking.bookingId)}>
                      {booking.customerName} · {booking.hotelName} · Room {booking.roomNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError state={conversionState} field="bookingId" />
            </div>
            <input type="hidden" name="customerId" value={selectedBooking?.customerId ?? ""} />
            <input type="hidden" name="roomId" value={selectedBooking?.roomId ?? ""} />
            <input type="hidden" name="hotelId" value={selectedBooking?.hotelId ?? ""} />
            <div className="rounded-lg border border-border p-3 text-sm text-muted-foreground">
              {selectedBooking
                ? `${selectedBooking.customerName} · ${selectedBooking.hotelName} · Room ${selectedBooking.roomNumber}`
                : "Select a booking"}
            </div>
            <div className="grid gap-2">
              <Label>Employee</Label>
              <Select name="employeeId" defaultValue={dashboard.frontDeskOptions[0]?.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {dashboard.frontDeskOptions.map((employee) => (
                    <SelectItem key={employee.value} value={employee.value}>
                      {employee.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError state={conversionState} field="employeeId" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Check-in</Label>
                <Input
                  name="checkinDate"
                  type="date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                />
                <FieldError state={conversionState} field="checkinDate" />
              </div>
              <div className="grid gap-2">
                <Label>Checkout</Label>
                <Input
                  name="checkoutDate"
                  type="date"
                  defaultValue={selectedBooking?.endDate}
                />
                <FieldError state={conversionState} field="checkoutDate" />
              </div>
            </div>
            <FormMessage state={conversionState} />
            <Button type="submit">Convert booking</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Payment entry</CardTitle>
          <CardDescription>Record a payment for an active renting.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={paymentAction} className="grid gap-3">
            <div className="grid gap-2">
              <Label>Renting</Label>
              <Select name="rentingId" defaultValue={String(dashboard.ongoingRentings[0]?.rentingId ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select renting" />
                </SelectTrigger>
                <SelectContent>
                  {dashboard.ongoingRentings.map((renting) => (
                    <SelectItem key={renting.rentingId} value={String(renting.rentingId)}>
                      {renting.customerName} · {renting.hotelName} · Room {renting.roomNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError state={paymentState} field="rentingId" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Amount</Label>
                <Input name="amount" type="number" min="1" step="0.01" />
                <FieldError state={paymentState} field="amount" />
              </div>
              <div className="grid gap-2">
                <Label>Payment date</Label>
                <Input
                  name="paymentDate"
                  type="date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                />
                <FieldError state={paymentState} field="paymentDate" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Method</Label>
              <Select name="method" defaultValue={"CARD" satisfies PaymentMethod}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  {(["CARD", "CASH", "DEBIT", "ONLINE"] as PaymentMethod[]).map((method) => (
                    <SelectItem key={method} value={method}>
                      {method}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError state={paymentState} field="method" />
            </div>
            <FormMessage state={paymentState} />
            <Button type="submit">Record payment</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function CustomersSection({ customers }: { customers: CustomerRecord[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Customers</CardTitle>
          <CardDescription>Insert, update, and delete customer records.</CardDescription>
        </div>
        <EntityDialog
          title="Create customer"
          description="Add a new customer to the system."
          triggerLabel="New customer"
        >
          <CustomerForm />
        </EntityDialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Registered</TableHead>
              <TableHead className="w-[180px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.customerId}>
                <TableCell>
                  <div className="font-medium">{customer.fullName}</div>
                  <div className="text-xs text-muted-foreground">{customer.address}</div>
                </TableCell>
                <TableCell>
                  {customer.idType}: {customer.idNumber}
                </TableCell>
                <TableCell>{customer.registrationDate}</TableCell>
                <TableCell className="flex gap-2">
                  <EntityDialog
                    title="Edit customer"
                    description="Update customer details."
                    triggerLabel="Edit"
                    triggerIcon={<Edit3 className="size-4" />}
                  >
                    <CustomerForm record={customer} />
                  </EntityDialog>
                  <DeleteButton
                    action={deleteCustomerAction}
                    name="customerId"
                    value={customer.customerId}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function HotelsSection({ dashboard }: { dashboard: DashboardData }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Hotels</CardTitle>
          <CardDescription>Maintain hotel locations and contact information.</CardDescription>
        </div>
        <EntityDialog
          title="Create hotel"
          description="Add a hotel to one of the hotel chains."
          triggerLabel="New hotel"
        >
          <HotelForm dashboard={dashboard} />
        </EntityDialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hotel</TableHead>
              <TableHead>Chain</TableHead>
              <TableHead>Manager</TableHead>
              <TableHead>Rooms</TableHead>
              <TableHead className="w-[180px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dashboard.hotels.map((hotel) => (
              <TableRow key={hotel.hotelId}>
                <TableCell>
                  <div className="font-medium">{hotel.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {hotel.area} · {hotel.contactEmail}
                  </div>
                </TableCell>
                <TableCell>{hotel.chainName}</TableCell>
                <TableCell>{hotel.managerName ?? "Unassigned"}</TableCell>
                <TableCell>{hotel.totalRooms}</TableCell>
                <TableCell className="flex gap-2">
                  <EntityDialog
                    title="Edit hotel"
                    description="Update hotel details."
                    triggerLabel="Edit"
                    triggerIcon={<Edit3 className="size-4" />}
                  >
                    <HotelForm record={hotel} dashboard={dashboard} />
                  </EntityDialog>
                  <DeleteButton action={deleteHotelAction} name="hotelId" value={hotel.hotelId} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function EmployeesSection({ dashboard }: { dashboard: DashboardData }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Employees</CardTitle>
          <CardDescription>Manage hotel staff and role assignments.</CardDescription>
        </div>
        <EntityDialog
          title="Create employee"
          description="Add an employee and assign at least one role."
          triggerLabel="New employee"
        >
          <EmployeeForm dashboard={dashboard} />
        </EntityDialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Hotel</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead className="w-[180px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dashboard.employees.map((employee) => (
              <TableRow key={employee.employeeId}>
                <TableCell>
                  <div className="font-medium">{employee.fullName}</div>
                  <div className="text-xs text-muted-foreground">{employee.ssnSin}</div>
                </TableCell>
                <TableCell>{employee.hotelName}</TableCell>
                <TableCell className="flex flex-wrap gap-2">
                  {employee.roles.map((role) => (
                    <Badge key={role} variant="outline">
                      {role}
                    </Badge>
                  ))}
                </TableCell>
                <TableCell className="flex gap-2">
                  <EntityDialog
                    title="Edit employee"
                    description="Update employee information and roles."
                    triggerLabel="Edit"
                    triggerIcon={<Edit3 className="size-4" />}
                  >
                    <EmployeeForm record={employee} dashboard={dashboard} />
                  </EntityDialog>
                  <DeleteButton
                    action={deleteEmployeeAction}
                    name="employeeId"
                    value={employee.employeeId}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function RoomsSection({ dashboard }: { dashboard: DashboardData }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Rooms</CardTitle>
          <CardDescription>Manage room pricing, amenities, and attributes.</CardDescription>
        </div>
        <EntityDialog
          title="Create room"
          description="Add a room and assign its amenities."
          triggerLabel="New room"
        >
          <RoomForm dashboard={dashboard} />
        </EntityDialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Room</TableHead>
              <TableHead>Hotel</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Amenities</TableHead>
              <TableHead className="w-[180px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dashboard.rooms.map((room) => (
              <TableRow key={room.roomId}>
                <TableCell>
                  <div className="font-medium">Room {room.roomNumber}</div>
                  <div className="text-xs text-muted-foreground">
                    Capacity {room.capacity}
                  </div>
                </TableCell>
                <TableCell>{room.hotelName}</TableCell>
                <TableCell>${room.pricePerNight.toFixed(2)}</TableCell>
                <TableCell className="flex flex-wrap gap-2">
                  {room.amenities.map((amenity) => (
                    <Badge key={amenity} variant="outline">
                      {amenity}
                    </Badge>
                  ))}
                </TableCell>
                <TableCell className="flex gap-2">
                  <EntityDialog
                    title="Edit room"
                    description="Update room details and amenities."
                    triggerLabel="Edit"
                    triggerIcon={<Edit3 className="size-4" />}
                  >
                    <RoomForm record={room} dashboard={dashboard} />
                  </EntityDialog>
                  <DeleteButton action={deleteRoomAction} name="roomId" value={room.roomId} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function ReportsSection({ dashboard }: { dashboard: DashboardData }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Available rooms per area</CardTitle>
          <CardDescription>SQL view: `available_rooms_per_area`.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Area</TableHead>
                <TableHead>Available rooms</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dashboard.areaAvailability.map((row) => (
                <TableRow key={row.area}>
                  <TableCell>{row.area}</TableCell>
                  <TableCell>{row.availableRoomCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Aggregated room capacity by hotel</CardTitle>
          <CardDescription>SQL view: `hotel_capacity_summary`.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hotel</TableHead>
                <TableHead>Total rooms</TableHead>
                <TableHead>Capacity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dashboard.hotelCapacity.map((row) => (
                <TableRow key={row.hotelId}>
                  <TableCell>
                    <div className="font-medium">{row.hotelName}</div>
                    <div className="text-xs text-muted-foreground">{row.area}</div>
                  </TableCell>
                  <TableCell>{row.totalRooms}</TableCell>
                  <TableCell>{row.aggregatedCapacity}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function SnapshotFields({ booking }: { booking: BookingRecord }) {
  return (
    <>
      <input type="hidden" name="customerId" value={booking.customerId} />
      <input type="hidden" name="roomId" value={booking.roomId} />
      <input type="hidden" name="hotelId" value={booking.hotelId} />
      <div className="rounded-lg border border-border p-3 text-sm text-muted-foreground">
        {booking.customerName} · {booking.hotelName} · Room {booking.roomNumber}
      </div>
    </>
  );
}

export function HotelDashboard({
  dashboard,
  initialRooms,
}: {
  dashboard: DashboardData;
  initialRooms: SearchRoomResult[];
}) {
  const areas = Array.from(new Set(dashboard.hotels.map((hotel) => hotel.area))).sort();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-8">
      <div className="grid gap-2">
        <p className="text-sm font-medium text-muted-foreground">e-Hotels</p>
        <h1 className="text-3xl font-semibold tracking-tight">Hotel booking and renting dashboard</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Minimal, validated management for customers, employees, hotels, rooms,
          bookings, rentings, payments, and reporting views.
        </p>
      </div>
      <Tabs defaultValue="customer" className="grid gap-6">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="customer">Customer</TabsTrigger>
          <TabsTrigger value="employee">Employee</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>
        <TabsContent value="customer" className="grid gap-6">
          <CustomerSearch
            chains={dashboard.chains}
            areas={areas}
            customers={dashboard.customerOptions}
            initialRooms={initialRooms}
          />
        </TabsContent>
        <TabsContent value="employee" className="grid gap-6">
          <OperationsForms dashboard={dashboard} />
          <Separator />
          <Tabs defaultValue="customers" className="grid gap-4">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="customers">Customers</TabsTrigger>
              <TabsTrigger value="employees">Employees</TabsTrigger>
              <TabsTrigger value="hotels">Hotels</TabsTrigger>
              <TabsTrigger value="rooms">Rooms</TabsTrigger>
            </TabsList>
            <TabsContent value="customers">
              <CustomersSection customers={dashboard.customers} />
            </TabsContent>
            <TabsContent value="employees">
              <EmployeesSection dashboard={dashboard} />
            </TabsContent>
            <TabsContent value="hotels">
              <HotelsSection dashboard={dashboard} />
            </TabsContent>
            <TabsContent value="rooms">
              <RoomsSection dashboard={dashboard} />
            </TabsContent>
          </Tabs>
          <Card>
            <CardHeader>
              <CardTitle>Active bookings</CardTitle>
              <CardDescription>
                Reference list for check-in conversion workflows.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking</TableHead>
                    <TableHead>Dates</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboard.activeBookings.map((booking) => (
                    <TableRow key={booking.bookingId}>
                      <TableCell>
                        <SnapshotFields booking={booking} />
                      </TableCell>
                      <TableCell>
                        {booking.startDate} to {booking.endDate}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="reports">
          <ReportsSection dashboard={dashboard} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
