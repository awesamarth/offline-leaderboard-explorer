import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "100");
  const search = searchParams.get("search") || "";
  const worldIdFilter = searchParams.get("worldId") === "true";
  const walletFilter = searchParams.get("wallet") === "true";
  const cornballFilter = searchParams.get("cornball") === "true";

  try {
    // Build where clause based on filters
    const where: any = {};

    if (search) {
      where.username = {
        startsWith: search,
        mode: "insensitive",
      };
    }

    if (worldIdFilter) {
      where.worldId = { not: null };
    }

    if (walletFilter) {
      where.walletAddress = { not: null };
    }

    if (cornballFilter) {
      where.farcasterId = { equals: null };
    }

    // Get total count for pagination
    const totalUsers = await prisma.user.count({ where });

    // Fetch users with pagination (or all results if searching)
    const users = await prisma.user.findMany({
      where,
      orderBy: { rank: "asc" },
      skip: search ? 0 : (page - 1) * limit,
      take: search ? 1000 : limit, // Show up to 1000 results when searching
      select: {
        id: true,
        username: true,
        walletAddress: true,
        verified: true,
        referralCode: true,
        totalPoints: true,
        deactivated: true,
        farcasterId: true,
        coinbaseWallet: true,
        worldId: true,
        createdAt: true,
        updatedAt: true,
        rank: true,
        percentile: true,
      },
    });

    // Return in same format as original API
    return NextResponse.json({
      data: {
        selfRank: null, // Will be calculated on frontend for logged-in users
        totalUsers,
        users,
      },
    });
  } catch (error) {
    console.error("Leaderboard DB error:", error);
    return NextResponse.json(
      { error: "Failed to fetch leaderboard data" },
      { status: 500 }
    );
  }
}
