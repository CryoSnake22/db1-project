import { NextResponse } from "next/server";

import { searchAvailableRooms } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const rooms = await searchAvailableRooms({
      startDate: searchParams.get("startDate") ?? undefined,
      endDate: searchParams.get("endDate") ?? undefined,
      capacity: searchParams.get("capacity")
        ? Number(searchParams.get("capacity"))
        : undefined,
      area: searchParams.get("area") ?? undefined,
      chainId: searchParams.get("chainId")
        ? Number(searchParams.get("chainId"))
        : undefined,
      category: searchParams.get("category")
        ? Number(searchParams.get("category"))
        : undefined,
      minPrice: searchParams.get("minPrice")
        ? Number(searchParams.get("minPrice"))
        : undefined,
      maxPrice: searchParams.get("maxPrice")
        ? Number(searchParams.get("maxPrice"))
        : undefined,
      minHotelRooms: searchParams.get("minHotelRooms")
        ? Number(searchParams.get("minHotelRooms"))
        : undefined,
      maxHotelRooms: searchParams.get("maxHotelRooms")
        ? Number(searchParams.get("maxHotelRooms"))
        : undefined,
    });

    return NextResponse.json({ rooms });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to search rooms.",
      },
      { status: 400 },
    );
  }
}
