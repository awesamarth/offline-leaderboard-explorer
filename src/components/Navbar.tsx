"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useAuth } from "@offline-protocol/id-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const { user, verifyCode, logout, sendCode } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleSendCode = async () => {
    if (!email) return;
    setLoading(true);
    try {
      await sendCode(email);
      setCodeSent(true);
    } catch (error) {
      console.error("Failed to send code:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !code) return;
    setLoading(true);
    try {
      await verifyCode(email, code);
      setShowLoginDialog(false);
      setEmail("");
      setCode("");
      setCodeSent(false);
    } catch (error) {
      console.error("Failed to login:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <nav className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold tracking-tight">
              Offline Leaderboard Explorer
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    {user.username || user.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 text-sm rounded-md hover:cursor-pointer hover:bg-accent transition-colors border border-border"
                  aria-label="Logout"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowLoginDialog(true)}
                className="px-4 py-1.5 text-sm font-medium rounded-md hover:cursor-pointer bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                aria-label="Login"
              >
                Login
              </button>
            )}

            <button
              onClick={toggleTheme}
              className="p-2 rounded-md hover:cursor-pointer hover:bg-accent transition-colors"
              aria-label="Toggle theme"
            >
              {mounted && (
                <>
                  {theme === "dark" ? (
                    <Sun className="h-5 w-5" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                </>
              )}
            </button>
          </div>
        </div>
      </nav>

      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Login to Offline Protocol</DialogTitle>
            <DialogDescription>
              {codeSent
                ? "Enter the code sent to your email"
                : "Enter your email to receive a login code"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {!codeSent ? (
              <>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendCode()}
                />
                <Button
                  onClick={handleSendCode}
                  disabled={!email || loading}
                  className="w-full hover:cursor-pointer"
                >
                  {loading ? "Sending..." : "Send Code"}
                </Button>
              </>
            ) : (
              <>
                <Input
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
                <Button
                  onClick={handleLogin}
                  disabled={!code || loading}
                  className="w-full hover:cursor-pointer"
                >
                  {loading ? "Verifying..." : "Verify Code"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCodeSent(false)}
                  className="w-full hover:cursor-pointer"
                >
                  Change Email
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
