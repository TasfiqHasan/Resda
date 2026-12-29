import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { verifyUserCredentials } from "@/lib/users-store";

class AuthCredentialError extends CredentialsSignin {
  constructor(code: string) {
    super();
    this.code = code;
  }
}

// Ensure AUTH_SECRET is always populated even without explicit Vercel environment variables
if (!process.env.AUTH_SECRET) {
  process.env.AUTH_SECRET = process.env.NEXTAUTH_SECRET || "resda-production-jwt-auth-secret-key-32chars";
}

// Determine providers dynamically
const providers = [];

// Google OAuth (only activate when keys are actually provided)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

// Dynamic Credentials Provider backed by Prisma + User Store
providers.push(
  Credentials({
    name: "credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
      loginPortal: { label: "Portal", type: "text" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        throw new AuthCredentialError("MISSING_FIELDS");
      }

      const email = (credentials.email as string).trim().toLowerCase();
      const password = credentials.password as string;
      const loginPortal = ((credentials.loginPortal as string) || "").toUpperCase();

      const result = await verifyUserCredentials(email, password);
      if (!result.ok) {
        if (result.error.toLowerCase().includes("suspended")) {
          throw new AuthCredentialError("ACCOUNT_SUSPENDED");
        }
        throw new AuthCredentialError("INVALID_CREDENTIALS");
      }

      if (loginPortal === "ADMIN" && result.user.role !== "ADMIN") {
        throw new AuthCredentialError("ADMIN_ROLE_REQUIRED");
      }

      if (loginPortal === "STUDENT" && result.user.role === "ADMIN") {
        throw new AuthCredentialError("USE_ADMIN_PORTAL");
      }

      return {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        image: result.user.image,
        role: result.user.role,
      };
    },
  })
);

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "resda-auth-secret-key-production-32chars",
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role || "STUDENT";
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || "user";
        session.user.role = (token.role as string) || "STUDENT";
      }
      return session;
    },
  },
});
