import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export function uploadDir() {
  return process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
}

export async function saveProductPhoto(file: File | null): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (file.size > MAX_SIZE) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }
  const extension = ALLOWED[file.type];
  if (!extension) {
    throw new Error("Format foto harus JPG, PNG, WEBP, GIF, atau SVG.");
  }

  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${extension}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), bytes);
  return `/api/uploads/${filename}`;
}

export function isValidImageUrl(value: string) {
  return (
    value.startsWith("/images/") ||
    value.startsWith("/api/uploads/") ||
    value.startsWith("https://") ||
    value.startsWith("http://")
  );
}
