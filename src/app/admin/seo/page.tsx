import PageBreadcrumb from "@/components/admin/PageBreadCrumb";
import SeoForm from "@/components/admin/SeoForm";
import {
  getAnalyticsSettingsStored,
  getCrawlFilesStored,
  getSeoPagesStored,
} from "@/lib/admin/queries";

export const dynamic = "force-dynamic";

export default function AdminSeoPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="SEO & tracking" />
      <SeoForm
        initialAnalytics={getAnalyticsSettingsStored()}
        initialPages={getSeoPagesStored()}
        initialCrawl={getCrawlFilesStored()}
      />
    </div>
  );
}
