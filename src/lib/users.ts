import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import type { User, Role } from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

async function ensureDataDir(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
}

export async function getAllUsers(): Promise<User[]> {
  try {
    const raw = await readFile(USERS_FILE, "utf-8");
    return JSON.parse(raw) as User[];
  } catch {
    return [];
  }
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const users = await getAllUsers();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

async function saveUsers(users: User[]): Promise<void> {
  await ensureDataDir();
  await writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

async function createUser(
  email: string,
  name: string,
  password: string,
  role: Role,
): Promise<User> {
  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    email,
    name,
    passwordHash,
    role,
    createdAt: now,
    updatedAt: now,
  };
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Seed all users defined in env vars (Admin, Manager, Developer, QA). */
export async function seedUsers(): Promise<void> {
  const users = await getAllUsers();

  const seeds: Array<{ email: string; name: string; password: string; role: Role }> = [
    {
      email: process.env.ADMIN_EMAIL ?? "admin@example.com",
      name: "Admin",
      password: process.env.ADMIN_PASSWORD ?? "admin",
      role: "Admin",
    },
    {
      email: process.env.MANAGER_EMAIL ?? "manager@example.com",
      name: "Manager",
      password: process.env.MANAGER_PASSWORD ?? "manager",
      role: "Manager",
    },
    {
      email: process.env.DEVELOPER_EMAIL ?? "developer@example.com",
      name: "Developer",
      password: process.env.DEVELOPER_PASSWORD ?? "developer",
      role: "Developer",
    },
    {
      email: process.env.QA_EMAIL ?? "qa@example.com",
      name: "QA Engineer",
      password: process.env.QA_PASSWORD ?? "qa",
      role: "QA",
    },
  ];

  let changed = false;
  for (const seed of seeds) {
    const exists = users.find(
      (u) => u.email.toLowerCase() === seed.email.toLowerCase(),
    );
    if (!exists) {
      users.push(await createUser(seed.email, seed.name, seed.password, seed.role));
      changed = true;
    }
  }

  if (changed) {
    await saveUsers(users);
  }
}
