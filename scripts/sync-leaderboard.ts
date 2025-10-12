import { PrismaClient } from "@/generated/prisma";

const prisma = new PrismaClient();
const BEARER_TOKEN = process.env.BEARER_TOKEN!;
const API_URL = "https://api.offlineprotocol.com/api/v1/users/leaderboard";
const LIMIT = 50000;

async function fetchLeaderboardPage(page: number) {
  console.log(`Fetching page ${page} with limit ${LIMIT}...`);

  const response = await fetch(`${API_URL}?page=${page}&limit=${LIMIT}`, {
    headers: {
      Authorization: `Bearer ${BEARER_TOKEN}`,
      "Content-Type": "application/json",
    },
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

  let allUsers = [];

  // Fetch all pages
  for (let page = 1; page <= totalPages; page++) {
    const data = page === 1 ? firstPage : await fetchLeaderboardPage(page);
    allUsers.push(...data.data.users);

    console.log(`✓ Fetched page ${page}/${totalPages} - ${allUsers.length.toLocaleString()} users collected`);

    // Small delay to be nice to their API
    if (page < totalPages) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  console.log(`\n✓ All data fetched! Total users: ${allUsers.length.toLocaleString()}`);
  console.log("\nInserting into database...");

  // Clear existing data
  await prisma.user.deleteMany();
  console.log("✓ Cleared existing data");

  // Insert in batches to avoid memory issues
  const batchSize = 1000;
  for (let i = 0; i < allUsers.length; i += batchSize) {
    const batch = allUsers.slice(i, i + batchSize);

    await prisma.user.createMany({
      data: batch.map((user) => ({
        id: user.id,
        email: user.email,
        username: user.username,
        walletAddress: user.walletAddress,
        verified: user.verified,
        referralCode: user.referralCode,
        totalPoints: user.totalPoints,
        deactivated: user.deactivated,
        farcasterId: user.farcasterId,
        coinbaseWallet: user.coinbaseWallet,
        worldId: user.worldId,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt),
      })),
      skipDuplicates: true,
    });

    console.log(`✓ Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(allUsers.length / batchSize)} (${i + batch.length}/${allUsers.length})`);
  }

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
