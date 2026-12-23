import PageBreadcrumb from "@/components/admin/PageBreadCrumb";
import ContentForm from "@/components/admin/ContentForm";
import { getCampaignsStored, getHomepageContentStored } from "@/lib/admin/queries";
import { mergeHomepageContentStored } from "@/lib/siteContent";

export const dynamic = "force-dynamic";

export default function AdminContentPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Site content" />
      <ContentForm
        initialHomepage={getHomepageContentStored() || mergeHomepageContentStored()}
        initialCampaigns={getCampaignsStored()}
      />
    </div>
  );
}
