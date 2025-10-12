import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const username = searchParams.get("username");

  if (!username) {
    return NextResponse.json(
      { error: "Username is required" },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        rank: true,
        percentile: true,
        totalPoints: true,
        username: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found in leaderboard" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        username: user.username,
        rank: user.rank,
        percentile: user.percentile,
        totalPoints: user.totalPoints,
      },
    });
  } catch (error) {
    console.error("Failed to fetch user rank:", error);
    return NextResponse.json(
      { error: "Failed to fetch user rank" },
      { status: 500 }
    );
  }
}
