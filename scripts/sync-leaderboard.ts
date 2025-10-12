import { PrismaClient } from "@/generated/prisma";

const prisma = new PrismaClient();
const API_URL = "https://api.offlineprotocol.com/api/v1/users/leaderboard";
const LIMIT = 100000; // Fetch in chunks of 100k

async function fetchLeaderboardPage(page: number) {
  console.log(`Fetching page ${page} with limit ${LIMIT}...`);

  const response = await fetch(`${API_URL}?page=${page}&limit=${LIMIT}`, {
    headers: {
      "Content-Type": "application/json",
    },
    // @ts-ignore - Add DNS resolution hint
    family: 4, // Force IPv4
  });

  if (!response.ok) {
    throw new Error(`API returned ${response.status}: ${response.statusText}`);
  }

  return await response.json();
}

async function syncAllUsers() {
  console.log("Starting leaderboard sync...\n");

  // Fetch first page to get total count
  const firstPage = await fetchLeaderboardPage(1);
  const totalUsers = firstPage.data.totalUsers;
  const totalPages = Math.ceil(totalUsers / LIMIT);

  console.log(`Total users: ${totalUsers.toLocaleString()}`);
  console.log(`Total pages to fetch: ${totalPages}\n`);

  // Clear existing data
  await prisma.user.deleteMany();
  console.log("✓ Cleared existing data\n");

  let totalInserted = 0;
  const seenIds = new Set<number>();

  // Fetch and insert each page
  for (let page = 1; page <= totalPages; page++) {
    const data = page === 1 ? firstPage : await fetchLeaderboardPage(page);
    const users = data.data.users;

    console.log(`✓ Fetched page ${page}/${totalPages} - ${users.length.toLocaleString()} users`);

    // Filter out duplicates
    const uniqueUsers = users.filter((user: any) => {
      if (seenIds.has(user.id)) {
        return false;
      }
      seenIds.add(user.id);
      return true;
    });

    console.log(`  → After deduplication: ${uniqueUsers.length.toLocaleString()} unique users`);

    // Insert in batches to avoid memory issues
    const batchSize = 10000;
    for (let i = 0; i < uniqueUsers.length; i += batchSize) {
      const batch = uniqueUsers.slice(i, i + batchSize);

      await prisma.user.createMany({
        data: batch.map((user:any) => ({
          id: user.id,
          username: user.username || null,
          walletAddress: user.walletAddress || null,
          verified: user.verified,
          referralCode: user.referralCode || null,
          totalPoints: user.totalPoints || 0,
          deactivated: user.deactivated,
          farcasterId: user.farcasterId,
          coinbaseWallet: user.coinbaseWallet || null,
          worldId: user.worldId || null,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        })),
        skipDuplicates: false,
      });

      totalInserted += batch.length;
      console.log(`  → Inserted: ${totalInserted.toLocaleString()} total`);
    }

    // Small delay to be nice to their API
    if (page < totalPages) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  console.log(`\n✓ All users inserted! Total: ${totalInserted.toLocaleString()}`);
  console.log("\nCalculating ranks and percentiles...");

  // Calculate ranks and percentiles using raw SQL (fastest way)
  await prisma.$executeRaw`
    UPDATE "User" u
    SET
      rank = subquery.row_num,
      percentile = (1 - CAST(subquery.row_num AS FLOAT) / ${totalUsers}) * 100
    FROM (
      SELECT id, ROW_NUMBER() OVER (ORDER BY "totalPoints" DESC) as row_num
      FROM "User"
    ) subquery
    WHERE u.id = subquery.id
  `;

  console.log("\n✓ All users inserted!");
  console.log("\nCalculating ranks and percentiles...");

  // Calculate ranks and percentiles using raw SQL (fastest way)
  await prisma.$executeRaw`
    UPDATE "User" u
    SET
      rank = subquery.row_num,
      percentile = (1 - CAST(subquery.row_num AS FLOAT) / ${totalUsers}) * 100
    FROM (
      SELECT id, ROW_NUMBER() OVER (ORDER BY "totalPoints" DESC) as row_num
      FROM "User"
    ) subquery
    WHERE u.id = subquery.id
  `;

  console.log("✓ Ranks and percentiles calculated!");

  // Verify
  const count = await prisma.user.count();
  const topUser = await prisma.user.findFirst({
    where: { rank: 1 },
    select: { username: true, totalPoints: true, rank: true, percentile: true }
  });

  console.log(`\n✅ Sync complete!`);
  console.log(`   Total users in DB: ${count.toLocaleString()}`);
  console.log(`   Top user: ${topUser?.username} with ${topUser?.totalPoints.toLocaleString()} points`);
  console.log(`   Rank: ${topUser?.rank}, Percentile: ${topUser?.percentile?.toFixed(2)}%`);
  console.log(`\n   Snapshot taken: ${new Date().toISOString()}`);
}

syncAllUsers()
  .catch((error) => {
    console.error("Error syncing leaderboard:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
