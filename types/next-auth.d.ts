import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "STAFF" | "CUSTOMER";
    } & DefaultSession["user"];
  }

  interface User {
    role?: "ADMIN" | "STAFF" | "CUSTOMER";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid?: string;
    role?: "ADMIN" | "STAFF" | "CUSTOMER";
  }
}
