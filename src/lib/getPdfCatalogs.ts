import "server-only";

import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import { getPdfCatalogsStored } from "@/lib/admin/queries";
import type { PdfCatalog } from "@/lib/pdfCatalogs";

export function getVisiblePdfCatalogs(): PdfCatalog[] {
  if (!isAdminDbEnabled()) return [];
  try {
    return getPdfCatalogsStored().filter((catalog) => catalog.visible && catalog.file);
  } catch {
    return [];
  }
}
