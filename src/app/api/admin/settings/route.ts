import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  getContactInfoStored,
  getInquiryToEmailsSetting,
  getOfferCampaignStored,
  setContactInfoStored,
  setInquiryToEmailsSetting,
  setOfferCampaignStored,
} from "@/lib/admin/queries";
import {
  mergeContactInfoStored,
  type ContactInfoStored,
} from "@/lib/contactInfo";
import { parseEmailList } from "@/lib/notifyInquiry";
import {
  mergeOfferCampaignStored,
  type OfferCampaignStored,
} from "@/lib/offerCampaign";

export async function GET(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  return NextResponse.json({
    inquiry_to_emails: getInquiryToEmailsSetting(),
    contact: getContactInfoStored(),
    offer_campaign: getOfferCampaignStored(),
  });
}

export async function PATCH(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    const response: {
      inquiry_to_emails?: string;
      contact?: ContactInfoStored;
      offer_campaign?: OfferCampaignStored;
    } = {};

    if (body.inquiry_to_emails !== undefined) {
      const raw = String(body.inquiry_to_emails ?? "").trim();
      const parsed = parseEmailList(raw);
      if (raw && parsed.length === 0) {
        return NextResponse.json(
          { error: "Enter at least one valid email address" },
          { status: 400 },
        );
      }
      const normalized = [...new Set(parsed)].join(", ");
      setInquiryToEmailsSetting(normalized);
      response.inquiry_to_emails = normalized;
    }

    if (body.contact !== undefined) {
      if (!body.contact || typeof body.contact !== "object") {
        return NextResponse.json(
          { error: "Invalid contact settings" },
          { status: 400 },
        );
      }
      const contact = mergeContactInfoStored(body.contact as Partial<ContactInfoStored>);
      if (!contact.email.includes("@")) {
        return NextResponse.json(
          { error: "Enter a valid showroom email" },
          { status: 400 },
        );
      }
      if (!contact.phone.trim()) {
        return NextResponse.json(
          { error: "Enter a phone number" },
          { status: 400 },
        );
      }
      if (!contact.addressLine1.trim() || !contact.addressLine2.trim()) {
        return NextResponse.json(
          { error: "Enter the full showroom address" },
          { status: 400 },
        );
      }
      setContactInfoStored(contact);
      response.contact = contact;
    }

    if (body.offer_campaign !== undefined) {
      if (!body.offer_campaign || typeof body.offer_campaign !== "object") {
        return NextResponse.json(
          { error: "Invalid campaign settings" },
          { status: 400 },
        );
      }
      const offer = mergeOfferCampaignStored(
        body.offer_campaign as Partial<OfferCampaignStored>,
      );
      if (!offer.titleSv.trim() || !offer.paragraphsSv.trim()) {
        return NextResponse.json(
          { error: "Swedish campaign title and text are required" },
          { status: 400 },
        );
      }
      setOfferCampaignStored(offer);
      response.offer_campaign = offer;
    }

    if (
      response.inquiry_to_emails === undefined &&
      response.contact === undefined &&
      response.offer_campaign === undefined
    ) {
      return NextResponse.json(
        { error: "Nothing to update" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      inquiry_to_emails:
        response.inquiry_to_emails ?? getInquiryToEmailsSetting(),
      contact: response.contact ?? getContactInfoStored(),
      offer_campaign: response.offer_campaign ?? getOfferCampaignStored(),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to save settings" },
      { status: 500 },
    );
  }
}
