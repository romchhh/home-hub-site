import PageBreadcrumb from "@/components/admin/PageBreadCrumb";
import RedirectsManager from "@/components/admin/RedirectsManager";
import { getRedirectRules } from "@/lib/admin/queries";

export const dynamic = "force-dynamic";

export default function AdminRedirectsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Redirects" />
      <RedirectsManager initial={getRedirectRules()} />
    </div>
  );
}
