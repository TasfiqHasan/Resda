import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN" | "CLIENT";
  batch: string;
  phone: string;
  status: "ACTIVE" | "SUSPENDED";
  joined: string;
  createdAt: string;
  hashedPassword?: string;
}

export type PublicUser = Omit<StoredUser, "hashedPassword">;

const globalUsers = global as unknown as {
  _resdaUsers?: StoredUser[];
  _resdaDefaultHash?: string;
};

if (!globalUsers._resdaDefaultHash) {
  globalUsers._resdaDefaultHash = bcrypt.hashSync("Password123!", 10);
}

if (!globalUsers._resdaUsers) {
  const defaultHash = globalUsers._resdaDefaultHash;
  globalUsers._resdaUsers = [
    {
      id: "demo-student-001",
      name: "Tanvir Ahmed",
      email: "student@resda.org",
      role: "STUDENT",
      batch: "WD-48 (MERN)",
      phone: "+880 1700-123456",
      status: "ACTIVE",
      joined: "Oct 01, 2026",
      createdAt: new Date().toISOString(),
      hashedPassword: defaultHash,
    },
    {
      id: "usr-2",
      name: "MD. Rafiqul Islam",
      email: "rafiq@resda.org",
      role: "INSTRUCTOR",
      batch: "Python & Data Track",
      phone: "+880 1711-234567",
      status: "ACTIVE",
      joined: "Jan 12, 2026",
      createdAt: new Date().toISOString(),
      hashedPassword: defaultHash,
    },
    {
      id: "usr-3",
      name: "Nusrat Jahan",
      email: "nusrat@resda.org",
      role: "INSTRUCTOR",
      batch: "UI/UX Design Track",
      phone: "+880 1722-345678",
      status: "ACTIVE",
      joined: "Mar 05, 2026",
      createdAt: new Date().toISOString(),
      hashedPassword: defaultHash,
    },
    {
      id: "usr-4",
      name: "Apex Global Retail",
      email: "sarah@apexglobal.com",
      role: "CLIENT",
      batch: "E-Commerce System Project",
      phone: "+880 1733-456789",
      status: "ACTIVE",
      joined: "Aug 19, 2026",
      createdAt: new Date().toISOString(),
      hashedPassword: defaultHash,
    },
    {
      id: "usr-5",
      name: "Mahmud Hasan",
      email: "mahmud@gmail.com",
      role: "STUDENT",
      batch: "NET-29 (Network Admin)",
      phone: "+880 1744-567890",
      status: "ACTIVE",
      joined: "Sep 25, 2026",
      createdAt: new Date().toISOString(),
      hashedPassword: defaultHash,
    },
    {
      id: "demo-admin-001",
      name: "System Admin",
      email: "admin@resda.org",
      role: "ADMIN",
      batch: "All Access",
      phone: "+880 1700-000000",
      status: "ACTIVE",
      joined: "Jan 01, 2026",
      createdAt: new Date().toISOString(),
      hashedPassword: defaultHash,
    },
  ];
}

const memoryUsers = globalUsers._resdaUsers!;

// Ensure seeded accounts keep hashedPassword across hot reloads
for (const u of memoryUsers) {
  if (!u.hashedPassword) {
    u.hashedPassword = globalUsers._resdaDefaultHash!;
  }
}

function sanitizeUser(u: StoredUser): PublicUser {
  const { hashedPassword: _omit, ...rest } = u;
  return rest;
}

export async function getAllUsers(): Promise<PublicUser[]> {
  try {
    const dbUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
    if (dbUsers && dbUsers.length > 0) {
      const mapped: PublicUser[] = dbUsers.map((u) => ({
        id: u.id,
        name: u.name || "User",
        email: u.email,
        role: (u.role as PublicUser["role"]) || "STUDENT",
        batch: "General Admission",
        phone: u.phone || "+880 1700-000000",
        status: u.isActive ? "ACTIVE" : "SUSPENDED",
        joined: new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        createdAt: u.createdAt.toISOString(),
      }));

      const dbEmails = new Set(mapped.map((u) => u.email.toLowerCase()));
      const remainingMem = memoryUsers
        .filter((u) => !dbEmails.has(u.email.toLowerCase()))
        .map(sanitizeUser);
      return [...mapped, ...remainingMem];
    }
  } catch {
    // Database offline
  }
  return memoryUsers.map(sanitizeUser);
}

export async function createUser(data: {
  name: string;
  email: string;
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN" | "CLIENT";
  password?: string;
  batch?: string;
  phone?: string;
  rejectDuplicates?: boolean;
}): Promise<PublicUser> {
  const cleanEmail = data.email.trim().toLowerCase();

  if (data.rejectDuplicates) {
    const existingMem = memoryUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existingMem) {
      throw new Error("DUPLICATE_EMAIL");
    }
    try {
      const existingDb = await prisma.user.findUnique({ where: { email: cleanEmail } });
      if (existingDb) {
        throw new Error("DUPLICATE_EMAIL");
      }
    } catch (err) {
      if (err instanceof Error && err.message === "DUPLICATE_EMAIL") {
        throw err;
      }
    }
  }

  const rawPassword = data.password && data.password.trim().length >= 6 ? data.password : "Password123!";
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  const newUser: StoredUser = {
    id: `usr-${Date.now()}`,
    name: data.name.trim(),
    email: cleanEmail,
    role: data.role,
    batch: data.batch || (data.role === "STUDENT" ? "Batch 2026" : data.role === "ADMIN" ? "Admin Access" : "Faculty"),
    phone: data.phone || "+880 1700-000000",
    status: "ACTIVE",
    joined: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    createdAt: new Date().toISOString(),
    hashedPassword,
  };

  memoryUsers.unshift(newUser);

  try {
    const dbCreated = await prisma.user.create({
      data: {
        name: newUser.name,
        email: cleanEmail,
        hashedPassword,
        role: data.role as any,
        phone: data.phone || null,
        isActive: true,
      },
    });
    if (dbCreated?.id) {
      newUser.id = dbCreated.id;
    }
  } catch {
    // DB skipped when offline
  }

  return sanitizeUser(newUser);
}

export async function verifyUserCredentials(
  email: string,
  password: string
): Promise<
  | {
      ok: true;
      user: {
        id: string;
        name: string;
        email: string;
        role: "STUDENT" | "INSTRUCTOR" | "ADMIN" | "CLIENT";
        image?: string | null;
      };
    }
  | { ok: false; error: string }
> {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Try Prisma database if reachable
  try {
    const dbUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (dbUser) {
      if (!dbUser.hashedPassword) {
        return { ok: false, error: "Invalid email or password" };
      }
      const isValid = await bcrypt.compare(password, dbUser.hashedPassword);
      if (!isValid) {
        return { ok: false, error: "Invalid email or password" };
      }
      if (!dbUser.isActive) {
        return {
          ok: false,
          error: "Account is temporarily suspended. Please contact RESDA support.",
        };
      }
      return {
        ok: true,
        user: {
          id: dbUser.id,
          name: dbUser.name || "RESDA User",
          email: dbUser.email,
          role: (dbUser.role as "STUDENT" | "INSTRUCTOR" | "ADMIN" | "CLIENT") || "STUDENT",
          image: dbUser.image,
        },
      };
    }
  } catch {
    // Database offline or skipped — fall back to dynamic in-memory account store
  }

  // 2. Check dynamic in-memory user store (includes registered & admin-added accounts)
  const memUser = memoryUsers.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!memUser || !memUser.hashedPassword) {
    return { ok: false, error: "Invalid email or password" };
  }

  const isPasswordValid = await bcrypt.compare(password, memUser.hashedPassword);
  if (!isPasswordValid) {
    return { ok: false, error: "Invalid email or password" };
  }

  if (memUser.status !== "ACTIVE") {
    return {
      ok: false,
      error: "Account is temporarily suspended. Please contact RESDA support.",
    };
  }

  return {
    ok: true,
    user: {
      id: memUser.id,
      name: memUser.name,
      email: memUser.email,
      role: memUser.role,
    },
  };
}

export async function updateUserRole(id: string, role: "STUDENT" | "INSTRUCTOR" | "ADMIN" | "CLIENT"): Promise<StoredUser | null> {
  const user = memoryUsers.find((u) => u.id === id);
  if (user) {
    user.role = role;
  }
  try {
    await prisma.user.update({
      where: { id },
      data: { role: role as any },
    });
  } catch (err) {
    // Ignore db err
  }
  return user || null;
}

export async function toggleUserStatus(id: string): Promise<StoredUser | null> {
  const user = memoryUsers.find((u) => u.id === id);
  if (user) {
    user.status = user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await prisma.user.update({
        where: { id },
        data: { isActive: user.status === "ACTIVE" },
      });
    } catch (err) {
      // Ignore db err
    }
  }
  return user || null;
}

export async function deleteUser(id: string): Promise<boolean> {
  const idx = memoryUsers.findIndex((u) => u.id === id);
  if (idx !== -1) {
    memoryUsers.splice(idx, 1);
  }
  try {
    await prisma.user.delete({ where: { id } });
  } catch (err) {
    // Ignore db err
  }
  return true;
}
