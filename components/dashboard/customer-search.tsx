"use client";

import { useActionState, useState } from "react";

import { createBookingAction } from "@/app/actions";
import {
  FieldError,
  FormMessage,
  initialActionState,
} from "@/components/dashboard/shared";

import { Badge } from "@/components/ui/badge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  BookingRecord,
  DashboardData,
  SearchRoomResult,
} from "@/types/hotel";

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
  const [state, action] = useActionState(
    createBookingAction,
    initialActionState,
  );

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

export function CustomerSearch({
  chains,
  areas,
  customers,
  initialRooms,
  activeBookings,
}: {
  chains: DashboardData["chains"];
  areas: string[];
  customers: DashboardData["customerOptions"];
  initialRooms: SearchRoomResult[];
  activeBookings: BookingRecord[];
}) {
  const [rooms, setRooms] = useState(initialRooms);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const myBookings = selectedCustomerId
    ? activeBookings.filter((b) => String(b.customerId) === selectedCustomerId)
    : [];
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

  async function handleSearch() {
    setLoading(true);
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== "all") {
        params.set(key, value);
      }
    });

    try {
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
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Search available rooms</CardTitle>
          <CardDescription>
            Start with dates and location, then expand advanced filters only if
            you need them.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1.2fr_auto_auto] lg:items-end">
            <div className="grid gap-2">
              <Label>From</Label>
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
              <Label>To</Label>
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
              <Label>Location</Label>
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
            <Button
              type="button"
              className="w-full lg:w-auto"
              disabled={loading}
              onClick={handleSearch}
            >
              {loading ? "Searching..." : "Search"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full lg:w-auto"
              onClick={() => setShowAdvanced((current) => !current)}
            >
              {showAdvanced ? "Hide advanced" : "Advanced search"}
            </Button>
          </div>
          {showAdvanced ? (
            <div className="grid gap-4 rounded-lg border border-border bg-muted/20 p-4 lg:grid-cols-3">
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
              <div className="grid gap-2 sm:grid-cols-2 lg:col-span-1">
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
              <div className="grid gap-2 sm:grid-cols-2 lg:col-span-2">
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
            </div>
          ) : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>My bookings</CardTitle>
          <CardDescription>
            Select your name to view your active bookings.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="max-w-sm">
            <Select
              value={selectedCustomerId}
              onValueChange={setSelectedCustomerId}
            >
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
          </div>
          {!selectedCustomerId ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
              Select a customer to see their active bookings.
            </div>
          ) : myBookings.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
              No active bookings for this customer.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hotel</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Dates</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myBookings.map((booking) => (
                  <TableRow key={booking.bookingId}>
                    <TableCell className="font-medium">
                      {booking.hotelName}
                    </TableCell>
                    <TableCell>Room {booking.roomNumber}</TableCell>
                    <TableCell>
                      {booking.startDate} to {booking.endDate}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Matching rooms</CardTitle>
          <CardDescription>
            {rooms.length} room{rooms.length === 1 ? "" : "s"} match the active
            criteria.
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
                <Card
                  key={room.roomId}
                  className="border border-border shadow-none"
                >
                  <CardContent className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_14rem]">
                    <div className="grid gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-medium">
                          {room.chainName} · {room.hotelName} · Room{" "}
                          {room.roomNumber}
                        </h3>
                        <Badge variant="secondary">{room.category} star</Badge>
                        <Badge variant="outline">{room.area}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Capacity {room.capacity} · $
                        {room.pricePerNight.toFixed(2)} per night ·{" "}
                        {room.totalRooms} rooms in hotel
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {room.amenities.map((amenity) => (
                          <Badge key={amenity} variant="outline">
                            {amenity}
                          </Badge>
                        ))}
                        {room.hasSeaView ? (
                          <Badge variant="secondary">Sea view</Badge>
                        ) : null}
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
                    <BookingDialog
                      room={room}
                      customers={customers}
                      filters={filters}
                    />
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
