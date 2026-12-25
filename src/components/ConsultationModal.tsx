"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import {
  Calendar,
  Clock,
  CheckCircle2,
  X,
  Phone,
  Mail,
  User,
  Sparkles,
  ArrowRight,
  Compass,
  ShieldCheck,
} from "lucide-react";

interface JourneyStep {
  path: string;
  time: string;
}

interface ConsultationContextValue {
  isOpen: boolean;
  openModal: (defaultTopic?: string, defaultMode?: "SERVICE" | "ENROLLMENT") => void;
  closeModal: () => void;
  visitorId: string;
  journey: JourneyStep[];
}

const ConsultationContext = createContext<ConsultationContextValue | undefined>(undefined);

export function useConsultation() {
  const ctx = useContext(ConsultationContext);
  if (!ctx) {
    return {
      isOpen: false,
      openModal: () => {},
      closeModal: () => {},
      visitorId: "resda-guest",
      journey: [],
    };
  }
  return ctx;
}

export function ConsultationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [defaultTopic, setDefaultTopic] = useState("Custom Software / Web Platform");
  const [defaultType, setDefaultType] = useState<"SERVICE" | "ENROLLMENT">("SERVICE");
  const [visitorId, setVisitorId] = useState("resda-guest");
  const [journey, setJourney] = useState<JourneyStep[]>([]);

  // First-party visitor ID & page-journey attribution tracker
  useEffect(() => {
    try {
      let vid = sessionStorage.getItem("resda_visitor_id");
      if (!vid) {
        vid = `RESDA-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        sessionStorage.setItem("resda_visitor_id", vid);
      }
      setVisitorId(vid);

      const raw = sessionStorage.getItem("resda_page_journey");
      const existing: JourneyStep[] = raw ? JSON.parse(raw) : [];
      const currentPath = pathname || "/";
      const last = existing[existing.length - 1];

      if (!last || last.path !== currentPath) {
        const updated = [
          ...existing.slice(-9),
          {
            path: currentPath,
            time: new Date().toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ];
        sessionStorage.setItem("resda_page_journey", JSON.stringify(updated));
        setJourney(updated);
      } else {
        setJourney(existing);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [pathname]);

  const openModal = useCallback(
    (topic?: string, mode?: "SERVICE" | "ENROLLMENT") => {
      if (topic) setDefaultTopic(topic);
      if (mode) setDefaultType(mode);
      setIsOpen(true);
    },
    []
  );

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ConsultationContext.Provider value={{ isOpen, openModal, closeModal, visitorId, journey }}>
      {children}
      {isOpen && (
        <ConsultationBookingModal
          defaultTopic={defaultTopic}
          defaultType={defaultType}
          visitorId={visitorId}
          journey={journey}
          onClose={closeModal}
        />
      )}
    </ConsultationContext.Provider>
  );
}

function ConsultationBookingModal({
  defaultTopic,
  defaultType,
  visitorId,
  journey,
  onClose,
}: {
  defaultTopic: string;
  defaultType: "SERVICE" | "ENROLLMENT";
  visitorId: string;
  journey: JourneyStep[];
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState(defaultTopic);
  const [consultationType, setConsultationType] = useState<"SERVICE" | "ENROLLMENT">(defaultType);
  const [preferredSlot, setPreferredSlot] = useState("Afternoon (2:00 PM – 5:00 PM BST)");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const journeySummary =
    journey.length > 0
      ? journey.map((j) => `${j.path} (${j.time})`).join(" → ")
      : "/ (Direct)";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError("Please provide your name, email, and phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const fullMessage = [
        `Preferred Time Slot: ${preferredSlot}`,
        `Topic: ${topic}`,
        notes.trim() ? `Brief: ${notes.trim()}` : null,
        `--- Lead Journey Attribution ---`,
        `Visitor ID: ${visitorId}`,
        `Pages Visited: ${journeySummary}`,
      ]
        .filter(Boolean)
        .join("\n");

      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: `Consultation Call: ${topic}`,
          message: fullMessage,
          type: consultationType,
        }),
      });

      if (!res.ok) {
        throw new Error("Could not book consultation.");
      }

      setSubmitted(true);
    } catch {
      setError("Could not submit booking request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-primary-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B132B] via-primary-dark to-primary p-6 sm:p-7 text-white relative rounded-t-3xl">
          <button
            onClick={onClose}
            aria-label="Close booking dialog"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-bold mb-3 border border-accent/30">
            <Calendar className="w-3.5 h-3.5" />
            <span>30-Min Strategy & Solutions Call</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Schedule a Free Consultation
          </h3>
          <p className="text-xs sm:text-sm text-primary-100 mt-1">
            Speak directly with a RESDA solutions architect or academic counselor.
          </p>
        </div>

        <div className="p-6 sm:p-7">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-xl font-extrabold text-heading">
                Consultation Confirmed!
              </h4>
              <p className="text-sm text-body max-w-md mx-auto leading-relaxed">
                Thank you, <strong className="text-heading">{name}</strong>. Your call request
                for <strong className="text-primary">{topic}</strong> ({preferredSlot}) has been
                logged directly into our CRM pipeline with reference{" "}
                <span className="font-mono font-bold text-heading">{visitorId}</span>.
              </p>
              <div className="p-3.5 rounded-2xl bg-primary-50 border border-primary-100 text-left text-xs text-primary-dark space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-primary" /> Tracked Context Shared With Team:
                </p>
                <p className="text-[11px] text-body break-words">{journeySummary}</p>
              </div>
              <button
                onClick={onClose}
                className="mt-2 px-6 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-bold rounded-xl transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Inquiry Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => setConsultationType("SERVICE")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                    consultationType === "SERVICE"
                      ? "bg-white text-primary shadow-sm"
                      : "text-body hover:text-heading"
                  }`}
                >
                  Enterprise IT / Project
                </button>
                <button
                  type="button"
                  onClick={() => setConsultationType("ENROLLMENT")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                    consultationType === "ENROLLMENT"
                      ? "bg-white text-primary shadow-sm"
                      : "text-body hover:text-heading"
                  }`}
                >
                  Training / Career Track
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-body absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">
                    Phone / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-body absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1700-000000"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-body absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">
                    Preferred Time Window
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-body absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={preferredSlot}
                      onChange={(e) => setPreferredSlot(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border text-xs bg-white focus:outline-none focus:border-primary"
                    >
                      <option>Morning (10:00 AM – 1:00 PM BST)</option>
                      <option>Afternoon (2:00 PM – 5:00 PM BST)</option>
                      <option>Evening (6:00 PM – 9:00 PM BST)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-heading mb-1">
                  Topic / Solution Area
                </label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border text-xs focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-heading mb-1">
                  Project Scope or Questions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Briefly describe your timeline, goals, or tech stack..."
                  className="w-full px-3.5 py-2 rounded-xl border border-border text-xs focus:outline-none focus:border-primary resize-none"
                />
              </div>

              {/* Lead Journey Attribution Badge */}
              <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-[11px] text-body">
                <span className="flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Journey ID: <code className="text-heading font-semibold">{visitorId}</code>
                </span>
                <span className="truncate max-w-[200px]">
                  {journey.length} {journey.length === 1 ? "page" : "pages"} viewed
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 bg-accent hover:bg-accent-light text-primary-900 font-bold text-sm rounded-xl shadow-lg shadow-accent/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                <Sparkles className="w-4 h-4" />
                <span>{submitting ? "Scheduling Call..." : "Confirm Free Consultation"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function ScheduleCallButton({
  topic = "Enterprise Software & IT Consulting",
  mode = "SERVICE",
  label = "Schedule a Call",
  className = "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-light text-primary-900 font-bold text-xs sm:text-sm shadow-md shadow-accent/20 transition-all cursor-pointer",
}: {
  topic?: string;
  mode?: "SERVICE" | "ENROLLMENT";
  label?: string;
  className?: string;
}) {
  const { openModal } = useConsultation();
  return (
    <button
      type="button"
      onClick={() => openModal(topic, mode)}
      className={className}
    >
      <Calendar className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
