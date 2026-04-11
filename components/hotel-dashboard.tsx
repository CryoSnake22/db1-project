"use client";

import { ChevronDown, Search, UserRound } from "lucide-react";
import { useState } from "react";

import { CustomerSearch } from "@/components/dashboard/customer-search";
import { OperationsPanel } from "@/components/dashboard/operations-panel";
import {
  ActiveBookingsSection,
  CustomersSection,
  EmployeesSection,
  HotelsSection,
  OngoingRentingsSection,
  ReportsSection,
  RoomsSection,
} from "@/components/dashboard/sections";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { DashboardData, SearchRoomResult } from "@/types/hotel";

function ViewIntro({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card className="border-none bg-transparent shadow-none">
      <CardContent className="flex items-center gap-3 px-1 pt-0">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/20 text-primary">
          {icon}
        </div>
        <div>
          <h2 className="text-lg font-medium">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function HotelDashboard({
  dashboard,
  initialRooms,
}: {
  dashboard: DashboardData;
  initialRooms: SearchRoomResult[];
}) {
  const areas = Array.from(
    new Set(dashboard.hotels.map((hotel) => hotel.area)),
  ).sort();
  const [activeView, setActiveView] = useState<"customer" | "employee">(
    "customer",
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    dashboard.customerOptions[0]?.value ?? "",
  );
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(
    dashboard.frontDeskOptions[0]?.value ?? "",
  );
  const selectedCustomer =
    dashboard.customerOptions.find((o) => o.value === selectedCustomerId) ??
    null;
  const selectedEmployee =
    dashboard.frontDeskOptions.find((o) => o.value === selectedEmployeeId) ??
    null;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="grid gap-2">
          <p className="text-sm font-medium text-primary">e-Hotels</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Hotel booking and renting dashboard
          </h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            A cleaner working surface for room search, front desk actions, and
            hotel management.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-end">
          {activeView === "customer" ? (
            <div className="grid w-full min-w-0 gap-2 sm:w-56">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Acting as customer
              </Label>
              <Select
                value={selectedCustomerId}
                onValueChange={setSelectedCustomerId}
              >
                <SelectTrigger className="w-full min-w-0 overflow-hidden">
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
            </div>
          ) : (
            <div className="grid w-full min-w-0 gap-2 sm:w-56">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Acting as employee
              </Label>
              <Select
                value={selectedEmployeeId}
                onValueChange={setSelectedEmployeeId}
              >
                <SelectTrigger className="w-full min-w-0 overflow-hidden">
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
            </div>
          )}
          <div className="grid w-full min-w-0 gap-2 sm:w-56">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Active view
            </Label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between bg-background text-left font-normal"
                >
                  <span>
                    {activeView === "customer"
                      ? "Customer view"
                      : "Employee view"}
                  </span>
                  <ChevronDown className="size-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="bottom" sideOffset={6}>
                <DropdownMenuItem onSelect={() => setActiveView("customer")}>
                  Customer view
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setActiveView("employee")}>
                  Employee view
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      {activeView === "customer" ? (
        <div className="grid gap-6">
          <ViewIntro
            icon={<Search className="size-4" />}
            title="Customer room search"
            description="Search availability, compare room details, and create bookings."
          />
          <CustomerSearch
            chains={dashboard.chains}
            areas={areas}
            selectedCustomer={selectedCustomer}
            initialRooms={initialRooms}
            activeBookings={dashboard.activeBookings}
          />
        </div>
      ) : (
        <div className="grid gap-6">
          <ViewIntro
            icon={<UserRound className="size-4" />}
            title="Employee operations"
            description="Access front desk actions, manage records, and review reporting views."
          />
          <OperationsPanel
            dashboard={dashboard}
            selectedEmployee={selectedEmployee}
          />
          <Tabs defaultValue="customers" className="grid gap-4">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="customers">Customers</TabsTrigger>
              <TabsTrigger value="employees">Employees</TabsTrigger>
              <TabsTrigger value="hotels">Hotels</TabsTrigger>
              <TabsTrigger value="rooms">Rooms</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="bookings">Bookings</TabsTrigger>
              <TabsTrigger value="rentings">Rentings</TabsTrigger>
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
            <TabsContent value="reports">
              <ReportsSection dashboard={dashboard} />
            </TabsContent>
            <TabsContent value="bookings">
              <ActiveBookingsSection
                dashboard={dashboard}
                selectedEmployee={selectedEmployee}
              />
            </TabsContent>
            <TabsContent value="rentings">
              <OngoingRentingsSection dashboard={dashboard} />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
