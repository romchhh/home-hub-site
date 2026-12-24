import { randomBytes } from "crypto";
import fs from "fs";
import { open, rename, unlink } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { PDF_MAX_BYTES, pdfDir } from "@/lib/pdfStorage";

export const runtime = "nodejs";

/**
 * The PDF is the raw request body and goes straight to disk, because catalogues can be
 * large. The path starts with /api/admin/uploads so the proxy does not buffer it.
 */
export async function POST(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  if (!request.body) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

  fs.mkdirSync(pdfDir, { recursive: true });
  const filename = `${randomBytes(8).toString("hex")}.pdf`;
  const target = path.join(pdfDir, filename);
  const temporary = `${target}.part`;
  const reader = request.body.getReader();
  let size = 0;
  let failure: { error: string; status: number } | null = null;

  try {
    const file = await open(temporary, "wx");
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > PDF_MAX_BYTES) {
          failure = { error: "The PDF is larger than 150 MB", status: 413 };
          break;
        }
        await file.writeFile(value);
      }
    } finally {
      await file.close();
    }
    const expected = Number(request.headers.get("content-length"));
    if (!failure && expected && size !== expected) failure = { error: "The upload was cut off. Try again", status: 400 };
    if (!failure) {
      const check = await open(temporary, "r");
      const head = Buffer.alloc(5);
      await check.read(head, 0, 5, 0);
      await check.close();
      if (head.toString("latin1") !== "%PDF-") failure = { error: "This file is not a PDF", status: 400 };
    }
    if (failure) {
      await reader.cancel().catch(() => {});
      await unlink(temporary);
      return NextResponse.json({ error: failure.error }, { status: failure.status });
    }
    await rename(temporary, target);
    return NextResponse.json({ file: filename, size });
  } catch (e) {
    await unlink(temporary).catch(() => {});
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 500 });
  }
}
