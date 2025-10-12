import { Github, Instagram, Linkedin, Send } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Left - Branding */}
          <div className="text-center md:text-left">
            <p className="text-sm font-medium">
              Offline Leaderboard Explorer
            </p>
          </div>

          {/* Center - Powered by */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Powered by{" "}
              <Link
                href="https://offlineprotocol.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:text-primary hover:cursor-pointer transition-colors"
              >
                Offline Protocol
              </Link>
            </p>
          </div>

          {/* Right - Social Links */}
          <div className="flex items-center justify-center md:justify-end gap-4">
            <Link
              href="https://x.com/OfflineProtocol"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md hover:bg-accent hover:cursor-pointer transition-colors"
              aria-label="Twitter"
            >
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </Link>

            <Link
              href="https://github.com/Offline-Protocol"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md hover:bg-accent hover:cursor-pointer transition-colors"
              aria-label="GitHub"
            >
              <Github className="h-5 w-5" />
            </Link>

            <Link
              href="https://www.linkedin.com/company/offlineprotocol"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md hover:bg-accent hover:cursor-pointer transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-5 w-5" />
            </Link>

            <Link
              href="https://www.instagram.com/offlineprotocol"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md hover:bg-accent hover:cursor-pointer transition-colors"
              aria-label="Instagram"
            >
              <Instagram className="h-5 w-5" />
            </Link>

            <Link
              href="https://t.me/offlineprotocol"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md hover:bg-accent hover:cursor-pointer transition-colors"
              aria-label="Telegram"
            >
              <Send className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
