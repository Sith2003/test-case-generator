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

  const seeds: Array<{ email: string | undefined; name: string | undefined; password: string | undefined; role: Role | undefined }> = [
    {
      email: process.env.ADMIN_EMAIL,
      name: process.env.ADMIN_NAME,
      password: process.env.ADMIN_PASSWORD,
      role: process.env.ADMIN_ROLE as Role | undefined,
    },
    {
      email: process.env.MANAGER_EMAIL,
      name: process.env.MANAGER_NAME,
      password: process.env.MANAGER_PASSWORD,
      role: process.env.MANAGER_ROLE as Role | undefined,
    },
    {
      email: process.env.DEVELOPER_EMAIL,
      name: process.env.DEVELOPER_NAME,
      password: process.env.DEVELOPER_PASSWORD,
      role: process.env.DEVELOPER_ROLE as Role | undefined,
    },
    {
      email: process.env.QA_EMAIL,
      name: process.env.QA_NAME,
      password: process.env.QA_PASSWORD,
      role: process.env.QA_ROLE as Role | undefined,
    },
  ];

  let changed = false;
  for (const seed of seeds) {
    if (!seed.email || !seed.password || !seed.name || !seed.role) continue;
    const exists = users.find(
      (u) => u.email.toLowerCase() === seed.email!.toLowerCase(),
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
