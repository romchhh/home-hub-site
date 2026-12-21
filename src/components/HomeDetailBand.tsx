"use client";

import type { Dictionary } from "@/dictionaries";
import type { HomepageContent } from "@/lib/siteContent";
import { DetailBand } from "./DetailBand";
import { useRequest } from "@/context/RequestContext";

export function HomeDetailBand({
  dict,
  content,
}: {
  dict: Dictionary;
  content?: Pick<
    HomepageContent,
    "handlesTitle" | "handlesTitleEm" | "handlesText" | "handlesCta"
  >;
}) {
  const h = dict.home;
  const { openRequest } = useRequest();
  const title = content?.handlesTitle || h.detailTitle;
  const titleEm = content?.handlesTitleEm || h.detailTitleEm;
  const text = content?.handlesText || h.detailText;
  const cta = content?.handlesCta || dict.nav.contactCta;

  return (
    <div className="site-section--band">
      <DetailBand
        imageSrc="/images/handle.png"
        title={title}
        titleEm={titleEm}
        ctaLabel={cta}
        onCta={() =>
          openRequest({
            intent: "project",
            model: dict.catalog.hardware,
            source: "Home · Hardware band",
          })
        }
      >
        <p>{text}</p>
      </DetailBand>
    </div>
  );
}
