import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authenticator } from "otplib";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validations";
import { env } from "@/lib/env";

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * env.ADMIN_SESSION_HOURS,
    updateAge: 15 * 60,
  },
  pages: { signIn: "/admin/login", error: "/admin/login" },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        totp: { label: "2FA code", type: "text" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password, totp } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() },
        });
        if (!user || !user.passwordHash) return null;
        if (user.role === "CUSTOMER") return null;

        if (user.lockedUntil && user.lockedUntil > new Date()) {
          throw new Error("Account temporarily locked. Try again later.");
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
          const failedLogins = user.failedLogins + 1;
          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLogins,
              lockedUntil:
                failedLogins >= MAX_FAILED_LOGINS
                  ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000)
                  : null,
            },
          });
          await prisma.loginAttempt.create({
            data: { email: user.email, success: false },
          });
          return null;
        }

        if (user.totpEnabled && user.totpSecret) {
          if (!totp || !authenticator.check(totp, user.totpSecret)) {
            return null;
          }
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { failedLogins: 0, lockedUntil: null },
        });
        await prisma.loginAttempt.create({
          data: { email: user.email, success: true },
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = String(user.id ?? "");
        token.role =
          (user as { role?: "ADMIN" | "STAFF" | "CUSTOMER" }).role ?? "CUSTOMER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.uid === "string" ? token.uid : "";
        session.user.role =
          token.role === "ADMIN" || token.role === "STAFF" || token.role === "CUSTOMER"
            ? token.role
            : "CUSTOMER";
      }
      return session;
    },
  },
});
