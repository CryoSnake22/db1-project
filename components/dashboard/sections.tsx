"use client";

import { Edit3, KeyRound } from "lucide-react";
import { useActionState } from "react";

import {
  convertBookingToRentingAction,
  deleteCustomerAction,
  deleteEmployeeAction,
  deleteHotelAction,
  deleteRoomAction,
} from "@/app/actions";
import {
  CustomerForm,
  EmployeeForm,
  HotelForm,
  RoomForm,
} from "@/components/dashboard/forms";
import {
  DeleteButton,
  EntityDialog,
  FieldError,
  FormMessage,
  initialActionState,
} from "@/components/dashboard/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BookingRecord, CustomerRecord, DashboardData } from "@/types/hotel";

export function CustomersSection({ customers }: { customers: CustomerRecord[] }) {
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

export function HotelsSection({ dashboard }: { dashboard: DashboardData }) {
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

export function EmployeesSection({ dashboard }: { dashboard: DashboardData }) {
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

export function RoomsSection({ dashboard }: { dashboard: DashboardData }) {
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

export function ReportsSection({ dashboard }: { dashboard: DashboardData }) {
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

function CheckInDialog({
  booking,
  frontDeskOptions,
}: {
  booking: BookingRecord;
  frontDeskOptions: DashboardData["frontDeskOptions"];
}) {
  const today = new Date().toISOString().split("T")[0];
  const [state, action] = useActionState(
    convertBookingToRentingAction,
    initialActionState,
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <KeyRound className="size-4" />
          Check in
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Check in: {booking.customerName}</DialogTitle>
          <DialogDescription>
            Convert this booking to an active renting.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="grid gap-4">
          <input type="hidden" name="bookingId" value={booking.bookingId} />
          <input type="hidden" name="customerId" value={booking.customerId} />
          <input type="hidden" name="roomId" value={booking.roomId} />
          <input type="hidden" name="hotelId" value={booking.hotelId} />
          <div className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
            <p className="font-medium">{booking.customerName}</p>
            <p className="text-muted-foreground">
              {booking.hotelName} · Room {booking.roomNumber} · {booking.startDate} to{" "}
              {booking.endDate}
            </p>
          </div>
          <div className="grid gap-2">
            <Label>Employee</Label>
            <Select name="employeeId" defaultValue={frontDeskOptions[0]?.value}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {frontDeskOptions.map((emp) => (
                  <SelectItem key={emp.value} value={emp.value}>
                    {emp.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError state={state} field="employeeId" />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Check-in</Label>
              <Input name="checkinDate" type="date" defaultValue={today} />
              <FieldError state={state} field="checkinDate" />
            </div>
            <div className="grid gap-2">
              <Label>Checkout</Label>
              <Input
                name="checkoutDate"
                type="date"
                defaultValue={booking.endDate}
              />
              <FieldError state={state} field="checkoutDate" />
            </div>
          </div>
          <FormMessage state={state} />
          <div className="flex justify-end">
            <Button type="submit">Convert booking</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ActiveBookingsSection({ dashboard }: { dashboard: DashboardData }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Active bookings</CardTitle>
        <CardDescription>
          Manage active bookings and check in customers.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {dashboard.activeBookings.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
            No active bookings.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead className="w-[140px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dashboard.activeBookings.map((booking) => (
                <TableRow key={booking.bookingId}>
                  <TableCell>
                    <p className="font-medium">{booking.customerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {booking.hotelName} · Room {booking.roomNumber}
                    </p>
                  </TableCell>
                  <TableCell>
                    {booking.startDate} to {booking.endDate}
                  </TableCell>
                  <TableCell>
                    <CheckInDialog
                      booking={booking}
                      frontDeskOptions={dashboard.frontDeskOptions}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export function OngoingRentingsSection({ dashboard }: { dashboard: DashboardData }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ongoing rentings</CardTitle>
        <CardDescription>
          Guests currently checked in.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {dashboard.ongoingRentings.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
            No ongoing rentings.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guest</TableHead>
                <TableHead>Hotel / Room</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Checked in by</TableHead>
                <TableHead>Total paid</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dashboard.ongoingRentings.map((renting) => (
                <TableRow key={renting.rentingId}>
                  <TableCell className="font-medium">
                    {renting.customerName}
                  </TableCell>
                  <TableCell>
                    <p>{renting.hotelName}</p>
                    <p className="text-sm text-muted-foreground">
                      Room {renting.roomNumber}
                    </p>
                  </TableCell>
                  <TableCell>
                    {renting.checkinDate} to {renting.checkoutDate}
                  </TableCell>
                  <TableCell>{renting.employeeName}</TableCell>
                  <TableCell>${renting.totalPaid.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
