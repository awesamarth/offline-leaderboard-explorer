"use client";

import { useState, useEffect } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "@offline-protocol/id-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

interface User {
  id: number;
  username: string;
  walletAddress: string | null;
  verified: boolean;
  referralCode: string;
  totalPoints: number;
  deactivated: boolean;
  farcasterId: string | null;
  coinbaseWallet: string | null;
  worldId: string | null;
  createdAt: string;
  updatedAt: string;
  rank: number | null;
  percentile: number | null;
}

interface LeaderboardData {
  data: {
    selfRank: number;
    totalUsers: number;
    users: User[];
  };
}

export default function Home() {
  const { user } = useAuth();
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterWorldId, setFilterWorldId] = useState(false);
  const [filterWallet, setFilterWallet] = useState(false);
  const [filterCornball, setFilterCornball] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [myRank, setMyRank] = useState<{
    rank: number | null;
    percentile: number | null;
    totalPoints: number | null;
  } | null>(null);

  const limit = 100;

  useEffect(() => {
    fetchLeaderboard();
  }, [page, searchQuery, filterWorldId, filterWallet, filterCornball]);

  useEffect(() => {
    if (user?.username) {
      fetchMyRank();
    }
  }, [user]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (searchQuery) params.append("search", searchQuery);
      if (filterWorldId) params.append("worldId", "true");
      if (filterWallet) params.append("wallet", "true");
      if (filterCornball) params.append("cornball", "true");

      const response = await fetch(`/api/leaderboard?${params.toString()}`);
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRank = async () => {
    if (!user?.username) return;

    try {
      const response = await fetch(`/api/user/rank?username=${user.username}`);
      const result = await response.json();
      if (result.data) {
        setMyRank({
          rank: result.data.rank,
          percentile: result.data.percentile,
          totalPoints: result.data.totalPoints,
        });
      }
    } catch (error) {
      console.error("Failed to fetch user rank:", error);
    }
  };

  // No need for client-side filtering anymore - API handles it
  const filteredUsers = data?.data?.users || [];

  const totalPages = data?.data?.totalUsers
    ? Math.ceil(data.data.totalUsers / limit)
    : 1;

  const truncateAddress = (address: string | null) => {
    if (!address) return "N/A";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading && !data) {
    return (
      <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading leaderboard...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Stats Card - Only show if user is logged in and rank is available */}
      {user && myRank && (
        <div className="rounded-lg border border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent p-6 space-y-2">
          <h2 className="text-lg font-semibold text-blue-600 dark:text-blue-400">Your Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Your Rank</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                #{myRank.rank?.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Your Points</p>
              <p className="text-2xl font-bold">
                {myRank.totalPoints?.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Percentile</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                Top {myRank.percentile?.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={filterWorldId}
              onCheckedChange={(checked) =>
                setFilterWorldId(checked as boolean)
              }
            />
            <span className="text-sm">WorldID Verified</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={filterWallet}
              onCheckedChange={(checked) => setFilterWallet(checked as boolean)}
            />
            <span className="text-sm">Wallet Connected</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={filterCornball}
              onCheckedChange={(checked) =>
                setFilterCornball(checked as boolean)
              }
            />
            <span className="text-sm">🚫 Anti-Cornball Filter</span>
          </label>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium">
                  Rank
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium">
                  Username
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium">
                  Points
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium">
                  Wallet
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers?.map((user) => {
                const rank = user.rank || (page - 1) * limit + 1;
                return (
                  <tr
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className="border-b hover:bg-muted/30 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 text-sm">#{rank}</td>
                    <td className="px-4 py-3 text-sm font-medium">
                      {user.username}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {user.totalPoints.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm font-mono">
                      {truncateAddress(user.walletAddress)}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredUsers?.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">
            No users found matching your filters.
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * limit + 1}-
            {Math.min(page * limit, data?.data?.totalUsers || 0)} of{" "}
            {data?.data?.totalUsers?.toLocaleString() || 0} users
          </p>
          <p className="text-xs text-muted-foreground">
            Snapshot taken: {new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1 || loading}
            className="hover:cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <span className="text-sm px-2">
            Page {page} of {totalPages.toLocaleString()}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages || loading}
            className="hover:cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* User Detail Modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedUser?.username}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Points</p>
              <p className="text-lg font-semibold">
                {selectedUser?.totalPoints.toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Wallet Address</p>
              <p className="text-sm font-mono break-all">
                {selectedUser?.walletAddress || "Not connected"}
              </p>
              {selectedUser?.walletAddress && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 hover:cursor-pointer"
                  onClick={() =>
                    navigator.clipboard.writeText(
                      selectedUser.walletAddress || ""
                    )
                  }
                >
                  Copy Address
                </Button>
              )}
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Joined</p>
              <p className="text-sm">
                {selectedUser && formatDate(selectedUser.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Verification</p>
              <div className="space-y-1 mt-1">
                <p className="text-sm">
                  WorldID: {selectedUser?.worldId ? "Verified" : "Not verified"}
                </p>
                <p className="text-sm">
                  Farcaster:{" "}
                  {selectedUser?.farcasterId ? "Connected" : "Not connected"}
                </p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
