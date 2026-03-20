import { connection } from "next/server";

import { HotelDashboard } from "@/components/hotel-dashboard";
import { getDashboardData, searchAvailableRooms } from "@/lib/data";

export default async function Home() {
  await connection();

  const [dashboard, initialRooms] = await Promise.all([
    getDashboardData(),
    searchAvailableRooms({}),
  ]);

  return <HotelDashboard dashboard={dashboard} initialRooms={initialRooms} />;
}
