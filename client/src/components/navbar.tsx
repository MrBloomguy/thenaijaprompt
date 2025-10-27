import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  Bell,
  Wallet,
  User,
  LogOut,
  Settings,
  PlusCircle,
  Menu,
  X,
  Shield,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import SignInModal from "@/components/sign-in-modal";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signInModalOpen, setSignInModalOpen] = useState(false);

  return (
    <>
      {/* Navigation */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/">
                <div className="flex items-center space-x-2 cursor-pointer">
                  <img
                    src="/Group 29.png"
                    alt="NaijaPrompt"
                    className="h-8 w-auto"
                  />
                  <span
                    className="text-xl font-bold text-foreground"
                    data-testid="logo-text"
                  >
                    NaijaPrompt
                  </span>
                </div>
              </Link>
            </div>

            {/* Center Navigation Links */}
            <div className="hidden md:flex space-x-8 absolute left-1/2 transform -translate-x-1/2">
              <Link
                href={isAuthenticated ? "/" : "/home"}
                className="text-foreground hover:text-primary transition-colors font-medium"
                data-testid="nav-home"
              >
                {isAuthenticated ? "Dashboard" : "Home"}
              </Link>
              <Link
                href="/discover"
                className="text-muted-foreground hover:text-primary transition-colors"
                data-testid="nav-discover"
              >
                Discover
              </Link>
              <Link
                href="/solver-meter"
                className="text-muted-foreground hover:text-primary transition-colors"
                data-testid="nav-solver-meter"
              >
                Solver Meter
              </Link>
              {isAuthenticated && (
                <Link
                  href="/creator-dashboard"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  data-testid="nav-create"
                >
                  Create
                </Link>
              )}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  {/* Points Display */}
                  <div className="hidden md:flex items-center space-x-2 bg-primary/10 px-3 py-2 rounded-lg">
                    <Badge className="h-4 w-4 bg-yellow-500" />
                    <span className="text-sm font-medium text-foreground" data-testid="user-points">
                      {user?.points || 0} pts
                    </span>
                  </div>

                  {/* Balance Display */}
                  <Link href="/wallet">
                    <div className="hidden md:flex items-center space-x-2 bg-muted px-3 py-2 rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                      <Wallet className="h-4 w-4 text-green-600" />
                      <span
                        className="text-sm font-medium text-foreground"
                        data-testid="user-balance"
                      >
                        ₦{user?.balance || "0.00"}
                      </span>
                    </div>
                  </Link>

                  {/* Notifications */}
                  <Link href="/notifications">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="relative"
                      data-testid="button-notifications"
                    >
                      <Bell className="h-4 w-4" />
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 text-xs bg-red-500 text-white rounded-full flex items-center justify-center">
                        3
                      </Badge>
                    </Button>
                  </Link>

                  {/* Theme Toggle */}
                  <div className="hidden md:block">
                    <ThemeToggle />
                  </div>

                  {/* User Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="relative h-10 w-10 rounded-full"
                        data-testid="button-user-menu"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={user?.profileImageUrl}
                            alt={user?.firstName || "User"}
                          />
                          <AvatarFallback>
                            {user?.firstName?.[0] || "U"}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-56"
                      align="end"
                      forceMount
                    >
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p
                            className="text-sm font-medium leading-none"
                            data-testid="user-name"
                          >
                            {user?.firstName} {user?.lastName}
                          </p>
                          <p
                            className="text-xs leading-none text-muted-foreground"
                            data-testid="user-email"
                          >
                            {user?.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link
                          href="/creator-dashboard"
                          className="flex items-center cursor-pointer"
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          <span>Creator Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          href="/admin-dashboard"
                          className="flex items-center cursor-pointer"
                        >
                          <Shield className="mr-2 h-4 w-4" />
                          <span>Admin Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/referrals">
                          <div
                            className="flex items-center cursor-pointer w-full"
                            data-testid="menu-referrals"
                          >
                            <PlusCircle className="mr-2 h-4 w-4" />
                            <span>Referrals</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/profile">
                          <div
                            className="flex items-center cursor-pointer w-full"
                            data-testid="menu-profile"
                          >
                            <User className="mr-2 h-4 w-4" />
                            <span>Profile</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/settings">
                          <div
                            className="flex items-center cursor-pointer w-full"
                            data-testid="menu-settings"
                          >
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Settings</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={async () => {
                          const { supabase } = await import("@/lib/supabase");
                          await supabase.auth.signOut();
                          window.location.href = "/";
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        <span data-testid="menu-logout">Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  {/* Theme Toggle for non-authenticated users */}
                  <div className="hidden md:block">
                    <ThemeToggle />
                  </div>
                  <Button
                    onClick={() => setSignInModalOpen(true)}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-signin"
                  >
                    Sign In
                  </Button>
                </>
              )}

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="button-mobile-menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div
              className="md:hidden border-t border-border bg-card"
              data-testid="mobile-menu"
            >
              <div className="px-2 pt-2 pb-3 space-y-1">
                <Link href="/">
                  <div
                    className="block px-3 py-2 text-base font-medium text-foreground hover:text-primary hover:bg-muted rounded-md cursor-pointer"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-home"
                  >
                    Home
                  </div>
                </Link>
                <Link href="/discover">
                  <div
                    className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md cursor-pointer"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-discover"
                  >
                    Discover
                  </div>
                </Link>
                <Link href="/solver-meter">
                  <div
                    className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md cursor-pointer"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-solver-meter"
                  >
                    Solver Meter
                  </div>
                </Link>
                {isAuthenticated && (
                  <Link href="/creator-dashboard">
                    <div
                      className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md cursor-pointer"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-nav-create"
                    >
                      Create
                    </div>
                  </Link>
                )}
                {isAuthenticated && (
                  <Link href="/admin-dashboard">
                    <div
                      className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md cursor-pointer"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-nav-admin"
                    >
                      Admin Dashboard
                    </div>
                  </Link>
                )}
                {isAuthenticated && (
                  <Link href="/notifications">
                    <div
                      className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md cursor-pointer"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-nav-notifications"
                    >
                      Notifications
                    </div>
                  </Link>
                )}
                {isAuthenticated && (
                  <Link href="/wallet">
                    <div className="px-3 py-2">
                      <div className="flex items-center space-x-2 bg-muted px-3 py-2 rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                        <Wallet className="h-4 w-4 text-green-600" />
                        <span
                          className="text-sm font-medium text-foreground"
                          data-testid="mobile-user-balance"
                        >
                          ₦{user?.balance || "0.00"}
                        </span>
                      </div>
                    </div>
                  </Link>
                )}
                {/* Theme Toggle in Mobile Menu */}
                <div className="px-3 py-2">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-medium text-foreground">
                      Theme
                    </span>
                    <ThemeToggle />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      <SignInModal open={signInModalOpen} onOpenChange={setSignInModalOpen} />
    </>
  );
}
