import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { PDF_FILENAME } from "@/lib/pdfCatalogs";
import { pdfDir } from "@/lib/pdfStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Catalogue PDFs uploaded in /admin/catalogs. A replaced PDF gets a new name. */
export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  if (!PDF_FILENAME.test(filename)) return new Response("Not Found", { status: 404 });
  const filePath = path.join(pdfDir, filename);
  try {
    const info = await stat(filePath);
    if (!info.isFile()) return new Response("Not Found", { status: 404 });
    return new Response(Readable.toWeb(createReadStream(filePath)) as ReadableStream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(info.size),
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=2592000, immutable",
      },
    });
  } catch {
    return new Response("Not Found", { status: 404 });
  }
}
