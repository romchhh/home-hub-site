import PageBreadcrumb from "@/components/admin/PageBreadCrumb";
import PdfCatalogsManager from "@/components/admin/PdfCatalogsManager";
import { getPdfCatalogsStored } from "@/lib/admin/queries";

export const dynamic = "force-dynamic";

export default function AdminCatalogsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="PDF catalogues" />
      <PdfCatalogsManager initial={getPdfCatalogsStored()} />
    </div>
  );
}
