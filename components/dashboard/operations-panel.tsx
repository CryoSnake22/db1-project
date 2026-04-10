"use client";

import { useActionState, useState } from "react";
import { Briefcase, CreditCard, KeyRound } from "lucide-react";

import {
  convertBookingToRentingAction,
  createPaymentAction,
  createRentingAction,
} from "@/app/actions";
import {
  FieldError,
  FormMessage,
  initialActionState,
} from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import type { DashboardData, PaymentMethod } from "@/types/hotel";

export function OperationsPanel({ dashboard }: { dashboard: DashboardData }) {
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
    <Card>
      <CardHeader>
        <CardTitle>Front desk actions</CardTitle>
        <CardDescription>
          Open the workflow you need only when you need it.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-3">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="justify-start">
              <Briefcase className="size-4" />
              Walk-in renting
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create walk-in renting</DialogTitle>
              <DialogDescription>
                Rent a room immediately for a customer without an existing booking.
              </DialogDescription>
            </DialogHeader>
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
                  <Input
                    name="checkinDate"
                    type="date"
                    defaultValue={new Date().toISOString().slice(0, 10)}
                  />
                  <FieldError state={rentingState} field="checkinDate" />
                </div>
                <div className="grid gap-2">
                  <Label>Checkout</Label>
                  <Input name="checkoutDate" type="date" />
                  <FieldError state={rentingState} field="checkoutDate" />
                </div>
              </div>
              <FormMessage state={rentingState} />
              <div className="flex justify-end">
                <Button type="submit">Create renting</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="justify-start">
              <KeyRound className="size-4" />
              Booking check-in
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Convert booking to renting</DialogTitle>
              <DialogDescription>
                Check in a customer with an active booking.
              </DialogDescription>
            </DialogHeader>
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
              <div className="flex justify-end">
                <Button type="submit">Convert booking</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="justify-start">
              <CreditCard className="size-4" />
              Create payment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record payment</DialogTitle>
              <DialogDescription>
                Add a payment for an ongoing renting.
              </DialogDescription>
            </DialogHeader>
            <form action={paymentAction} className="grid gap-3">
              <div className="grid gap-2">
                <Label>Renting</Label>
                <Select
                  name="rentingId"
                  defaultValue={String(dashboard.ongoingRentings[0]?.rentingId ?? "")}
                >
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
              <div className="flex justify-end">
                <Button type="submit">Record payment</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
