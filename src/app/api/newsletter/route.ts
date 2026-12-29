import { NextResponse } from "next/server";
import {
  getAllSubscribers,
  subscribeEmail,
  unsubscribeEmail,
} from "@/lib/newsletter-store";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  try {
    const subscribers = getAllSubscribers();
    const activeCount = subscribers.filter((s) => s.status === "ACTIVE").length;
    return NextResponse.json({
      count: activeCount,
      subscribers,
    });
  } catch (error) {
    console.error("Error fetching newsletter subscribers:", error);
    return NextResponse.json(
      { error: "Failed to fetch subscribers" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const source = typeof body?.source === "string" ? body.source : "Homepage Newsletter";

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const result = await subscribeEmail(email, source);

    if (result.alreadySubscribed) {
      return NextResponse.json(
        {
          message: "You are already subscribed! Watch your inbox for our weekly tech updates.",
          alreadySubscribed: true,
          subscriber: result.subscriber,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        message: "Thank you for subscribing! Check your inbox for free tech resources.",
        alreadySubscribed: false,
        subscriber: result.subscriber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error subscribing to newsletter:", error);
    return NextResponse.json(
      { error: "Unable to process subscription right now. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email") || "";
    if (!email) {
      return NextResponse.json({ error: "email query param required" }, { status: 400 });
    }
    const removed = unsubscribeEmail(email);
    if (!removed) {
      return NextResponse.json({ error: "Subscriber not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Unsubscribed successfully" });
  } catch (error) {
    console.error("Error unsubscribing:", error);
    return NextResponse.json({ error: "Failed to unsubscribe" }, { status: 500 });
  }
}
