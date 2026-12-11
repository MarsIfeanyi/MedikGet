"use client";

import Link from "next/link";
import { Cross, LogOut } from "lucide-react";

import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import Logo from "./Logo";

export const SiteHeader = () => {
  const { user, logout } = useStore();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link href="/search" className="nav-link">
            Find medicine
          </Link>

          {user?.role === "customer" && (
            <Link href="/account" className="nav-link">
              My account
            </Link>
          )}

          {user?.role === "owner" && (
            <Link href="/owner" className="nav-link">
              Dashboard
            </Link>
          )}

          {user?.role === "admin" && (
            <Link href="/admin" className="nav-link">
              Admin
            </Link>
          )}

          {!user && (
            <Link href="/for-pharmacies" className="nav-link hidden sm:inline-flex">
              For pharmacies
            </Link>
          )}

          {user ? (
            <Button variant="ghost" size="sm" onClick={logout} aria-label="Sign out">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
};

export const SiteFooter = () => {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/50">
      <div className="container-page grid gap-8 py-12 text-sm text-muted-foreground sm:grid-cols-3">
        <div className="space-y-3">
          <Logo />

          <p>Find the medicine you need, at a nearby pharmacy, in one trip.</p>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-foreground">Explore</p>

          <Link href="/search" className="block hover:text-primary">
            Search medicines
          </Link>

          <Link href="/for-pharmacies" className="block hover:text-primary">
            List your pharmacy
          </Link>

          <Link href="/login" className="block hover:text-primary">
            Sign in
          </Link>
        </div>

        <p className="text-xs leading-relaxed">
          MedikGet does not give medical advice, diagnosis or dosage guidance. Stock and prices are
          entered by verified pharmacies. Always consult a pharmacist or doctor.
        </p>
      </div>
    </footer>
  );
};
