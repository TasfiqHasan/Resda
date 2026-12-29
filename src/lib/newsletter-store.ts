import { createInquiry } from "@/lib/inquiries-store";

export interface NewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  status: "ACTIVE" | "UNSUBSCRIBED";
  subscribedAt: string;
}

const globalNewsletter = global as unknown as {
  _resdaSubscribers?: NewsletterSubscriber[];
};

if (!globalNewsletter._resdaSubscribers) {
  globalNewsletter._resdaSubscribers = [
    {
      id: "sub-101",
      email: "rahim.dev@gmail.com",
      source: "Homepage Newsletter",
      status: "ACTIVE",
      subscribedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: "sub-102",
      email: "nusrat.tech@outlook.com",
      source: "Homepage Newsletter",
      status: "ACTIVE",
      subscribedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    },
  ];
}

const memorySubscribers = globalNewsletter._resdaSubscribers!;

export function getAllSubscribers(): NewsletterSubscriber[] {
  return [...memorySubscribers];
}

export async function subscribeEmail(
  rawEmail: string,
  source = "Homepage Newsletter"
): Promise<{
  subscriber: NewsletterSubscriber;
  alreadySubscribed: boolean;
}> {
  const email = rawEmail.trim().toLowerCase();
  const existing = memorySubscribers.find((s) => s.email === email);

  if (existing) {
    if (existing.status === "UNSUBSCRIBED") {
      existing.status = "ACTIVE";
      existing.subscribedAt = new Date().toISOString();
      return { subscriber: existing, alreadySubscribed: false };
    }
    return { subscriber: existing, alreadySubscribed: true };
  }

  const newSub: NewsletterSubscriber = {
    id: `sub-${Date.now()}`,
    email,
    source,
    status: "ACTIVE",
    subscribedAt: new Date().toISOString(),
  };

  memorySubscribers.unshift(newSub);

  // Also log to CRM inquiries pipeline so admin sees subscribers in /admin/inquiries
  try {
    const displayName = email.split("@")[0].replace(/[._-]+/g, " ");
    await createInquiry({
      name: displayName || "Newsletter Subscriber",
      email,
      subject: "Newsletter Subscription (Tech Community)",
      message: `Subscribed via ${source} for exclusive course discounts, free weekly workshops, and IT career insights.`,
      type: "GENERAL",
    });
  } catch (err) {
    console.warn("[NewsletterStore] CRM inquiry log skipped:", (err as Error)?.message);
  }

  return { subscriber: newSub, alreadySubscribed: false };
}

export function unsubscribeEmail(rawEmail: string): boolean {
  const email = rawEmail.trim().toLowerCase();
  const existing = memorySubscribers.find((s) => s.email === email);
  if (!existing) return false;
  existing.status = "UNSUBSCRIBED";
  return true;
}
