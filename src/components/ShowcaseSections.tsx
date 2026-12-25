"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  Layers,
  Laptop,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { ScheduleCallButton } from "@/components/ConsultationModal";

// =========================================================================
// 1. CLICKABLE TECH STACK MARQUEE (Dark Navy Band - BS23 Inspired)
// =========================================================================
const TECH_ROW_1 = [
  { name: "Next.js", courseQuery: "Full-Stack", projectTech: "Next.js" },
  { name: "React", courseQuery: "Full-Stack", projectTech: "React" },
  { name: "Node.js", courseQuery: "Full-Stack", projectTech: "Node.js" },
  { name: "TypeScript", courseQuery: "Web", projectTech: "React" },
  { name: "Python", courseQuery: "Python", projectTech: "Python" },
  { name: "Django", courseQuery: "Python", projectTech: "Django" },
  { name: "Flutter", courseQuery: "Flutter", projectTech: "Flutter" },
  { name: "PostgreSQL", courseQuery: "Web", projectTech: "PostgreSQL" },
  { name: "Docker", courseQuery: "DevOps", projectTech: "Docker" },
  { name: "AWS", courseQuery: "Cloud", projectTech: "AWS" },
];

const TECH_ROW_2 = [
  { name: "Figma", courseQuery: "UI/UX", projectTech: "Figma" },
  { name: "Cybersecurity", courseQuery: "Cybersecurity", projectTech: "Cybersecurity" },
  { name: "Data Science", courseQuery: "Data Science", projectTech: "Python" },
  { name: "MongoDB", courseQuery: "Full-Stack", projectTech: "Node.js" },
  { name: "Redis", courseQuery: "Web", projectTech: "Redis" },
  { name: "Tailwind CSS", courseQuery: "Web", projectTech: "Tailwind CSS" },
  { name: "Firebase", courseQuery: "Flutter", projectTech: "Firebase" },
  { name: "FastAPI", courseQuery: "Python", projectTech: "Python" },
  { name: "Kubernetes", courseQuery: "DevOps", projectTech: "Docker" },
  { name: "AI & ML", courseQuery: "Data Science", projectTech: "Python" },
];

export function ClickableTechStackMarquee() {
  const [targetMode, setTargetMode] = useState<"portfolio" | "courses">("portfolio");

  const renderPill = (item: (typeof TECH_ROW_1)[number], idx: number) => {
    const href =
      targetMode === "portfolio"
        ? `/portfolio?tech=${encodeURIComponent(item.projectTech)}`
        : `/courses?search=${encodeURIComponent(item.courseQuery)}`;

    return (
      <Link
        key={`${item.name}-${idx}`}
        href={href}
        title={
          targetMode === "portfolio"
            ? `Filter portfolio projects built with ${item.name}`
            : `Browse RESDA courses covering ${item.name}`
        }
        className="mx-2.5 inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-accent/60 text-white font-bold text-base sm:text-lg tracking-tight transition-all duration-200 hover:scale-105 group shrink-0"
      >
        <span className="w-2 h-2 rounded-full bg-accent group-hover:scale-125 transition-transform" />
        <span>{item.name}</span>
        <ExternalLink className="w-3.5 h-3.5 text-white/40 group-hover:text-accent transition-colors" />
      </Link>
    );
  };

  return (
    <section className="relative bg-[#0B132B] text-white py-16 sm:py-20 overflow-hidden border-y border-white/10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(91,45,142,0.28),transparent_55%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(245,166,35,0.12),transparent_50%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-accent text-xs font-bold uppercase tracking-wider mb-3">
              <Code2 className="w-3.5 h-3.5" />
              Enterprise &amp; Academy Tech Stack
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Yes! We Build &amp; Train Across Your Tech Stack.
            </h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base">
              Click any technology below to filter live client case studies or jump straight into matching RESDA courses.
            </p>
          </div>

          {/* Interactive Toggle: Click destination */}
          <div className="inline-flex p-1.5 rounded-xl bg-white/10 border border-white/15 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setTargetMode("portfolio")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                targetMode === "portfolio"
                  ? "bg-accent text-primary-900 shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Filter Case Studies
            </button>
            <button
              type="button"
              onClick={() => setTargetMode("courses")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                targetMode === "courses"
                  ? "bg-accent text-primary-900 shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Explore Matching Courses
            </button>
          </div>
        </div>
      </div>

      {/* Opposing Scrolling Marquee Rows */}
      <div className="marquee-container space-y-4 relative z-10">
        <div className="overflow-hidden">
          <div className="animate-marquee-left">
            {[...TECH_ROW_1, ...TECH_ROW_1].map((item, idx) => renderPill(item, idx))}
          </div>
        </div>
        <div className="overflow-hidden">
          <div className="animate-marquee-right">
            {[...TECH_ROW_2, ...TECH_ROW_2].map((item, idx) => renderPill(item, idx))}
          </div>
        </div>
      </div>
    </section>
  );
}

// =========================================================================
// 2. INTERACTIVE TABBED CASE STUDIES (BS23-Style Client Spotlight)
// =========================================================================
interface CaseStudyTab {
  id: string;
  portfolioId: string;
  tabLabel: string;
  client: string;
  industry: string;
  title: string;
  summary: string;
  highlights: string[];
  tech: string[];
  gradient: string;
  icon: typeof Laptop;
  kpis: { value: string; label: string }[];
}

const CASE_STUDIES: CaseStudyTab[] = [
  {
    id: "apex",
    portfolioId: "ecommerce-platform",
    tabLabel: "Apex Global Retail",
    client: "Apex Global Retail",
    industry: "E-Commerce & Retail",
    title: "High-Concurrency Multi-Vendor Storefront & Inventory Sync",
    summary:
      "Replaced a slow legacy monolith with a headless Next.js storefront, Node.js microservices, and Redis caching across 14 warehouse hubs—handling 50,000+ daily concurrent shoppers seamlessly.",
    highlights: [
      "99.98% uptime during peak Black Friday flash sales",
      "Real-time stock sync across 14 physical warehouse hubs",
    ],
    tech: ["Next.js", "Node.js", "PostgreSQL", "Redis"],
    gradient: "from-purple-700 via-indigo-700 to-slate-900",
    icon: Laptop,
    kpis: [
      { value: "+62%", label: "Mobile Checkout Conversion" },
      { value: "0.9s", label: "Average Page Load Speed" },
    ],
  },
  {
    id: "hospital",
    portfolioId: "hospital-management-system",
    tabLabel: "City General Hospital",
    client: "City General Hospital & Diagnostics",
    industry: "Healthcare & EMR",
    title: "Paperless Clinical Operations & Automated Diagnostic Lab Portal",
    summary:
      "Engineered a role-based HIPAA-aligned EMR platform with automated lab reporting, doctor scheduling, and instant SMS patient notifications for a 400-bed multi-specialty facility.",
    highlights: [
      "100% paperless diagnostic workflow across 18 departments",
      "Over 120,000 encrypted medical records processed cleanly",
    ],
    tech: ["Python", "Django", "PostgreSQL", "Docker"],
    gradient: "from-emerald-700 via-teal-700 to-slate-900",
    icon: Code2,
    kpis: [
      { value: "-45%", label: "Patient Wait Time Slashed" },
      { value: "120k+", label: "Secure Medical Records" },
    ],
  },
  {
    id: "quickbite",
    portfolioId: "food-delivery-app",
    tabLabel: "QuickBite Express",
    client: "QuickBite Express",
    industry: "On-Demand Logistics",
    title: "Real-Time GPS Delivery Fleet & Instant Kitchen Dispatch App",
    summary:
      "Built cross-platform iOS and Android apps using Flutter with low-battery geofencing and Firebase real-time dispatch—connecting urban consumers with 350+ restaurants under a 30-minute promise.",
    highlights: [
      "Average rider dispatch lowered to under 4.2 minutes",
      "4.8/5 customer rating across iOS & Google Play",
    ],
    tech: ["Flutter", "Firebase", "Google Maps", "Node.js"],
    gradient: "from-amber-600 via-orange-700 to-slate-900",
    icon: Smartphone,
    kpis: [
      { value: "75k+", label: "Active Monthly Users" },
      { value: "4.2m", label: "Avg. Order Dispatch Time" },
    ],
  },
  {
    id: "fintech",
    portfolioId: "fintech-analytics-dashboard",
    tabLabel: "Prime Pay BD",
    client: "Prime Pay Financial Services",
    industry: "Fintech & Payments",
    title: "Real-Time Payment Telemetry, Risk Scoring & SSL Reconciliation",
    summary:
      "Architected an executive financial intelligence & merchant settlement dashboard processing high-throughput BDT transactions with automated reconciliation and fraud anomaly flags.",
    highlights: [
      "Automated daily bKash, Nagad & bank ledger reconciliation",
      "Zero downtime across quarterly audit compliance checks",
    ],
    tech: ["React", "TypeScript", "Python", "AWS"],
    gradient: "from-sky-700 via-blue-800 to-slate-950",
    icon: TrendingUp,
    kpis: [
      { value: "99.98%", label: "Settlement Uptime" },
      { value: "3X", label: "Faster Audit Reporting" },
    ],
  },
];

export function InteractiveCaseStudies() {
  const [activeId, setActiveId] = useState<string>(CASE_STUDIES[0].id);
  const current = CASE_STUDIES.find((c) => c.id === activeId) || CASE_STUDIES[0];
  const Icon = current.icon;

  return (
    <section className="section-padding bg-white border-t border-border relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 text-primary font-bold text-xs uppercase tracking-wider mb-3 border border-primary-100">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              Proven Impact &amp; Client Case Studies
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-heading tracking-tight">
              Real Solutions Delivering Measurable Outcomes
            </h2>
          </div>

          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-50 hover:bg-primary text-primary hover:text-white font-bold text-xs sm:text-sm transition-all border border-primary-100 self-start md:self-auto"
          >
            <span>See All Case Studies</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Client Selector Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {CASE_STUDIES.map((cs) => {
            const isActive = cs.id === current.id;
            return (
              <button
                key={cs.id}
                type="button"
                onClick={() => setActiveId(cs.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#0B132B] text-white border-[#0B132B] shadow-lg shadow-slate-900/15"
                    : "bg-background hover:bg-primary-50/70 text-heading border-border"
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider block mb-1 ${
                    isActive ? "text-accent" : "text-primary"
                  }`}
                >
                  {cs.industry}
                </span>
                <span className="font-extrabold text-sm sm:text-base block truncate">
                  {cs.tabLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Tab Content Card */}
        <div className="rounded-3xl bg-background border border-border overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Showcase Panel */}
          <div
            className={`lg:col-span-5 bg-gradient-to-br ${current.gradient} p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden min-h-[280px]`}
          >
            <div className="absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between relative z-10">
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold">
                {current.industry}
              </span>
              <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center">
                <Icon className="w-6 h-6 text-accent" />
              </div>
            </div>

            <div className="my-8 relative z-10">
              <p className="text-xs uppercase tracking-widest text-white/70 font-bold mb-1 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-accent" />
                {current.client}
              </p>
              <h3 className="text-2xl font-extrabold leading-snug">{current.title}</h3>
            </div>

            <div className="flex flex-wrap gap-2 relative z-10">
              {current.tech.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-lg bg-black/25 border border-white/15 text-xs font-mono font-semibold text-white/90"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Right Narrative + Bold KPIs */}
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between bg-white">
            <div className="space-y-5">
              <p className="text-body text-sm sm:text-base leading-relaxed">
                {current.summary}
              </p>

              <div className="space-y-2">
                {current.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-heading font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2 Bold KPI Callouts + Action */}
            <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="grid grid-cols-2 gap-6 sm:gap-10">
                {current.kpis.map((kpi) => (
                  <div key={kpi.label}>
                    <div className="text-3xl sm:text-4xl font-black text-primary tracking-tight">
                      {kpi.value}
                    </div>
                    <div className="text-xs font-semibold text-body mt-1">{kpi.label}</div>
                  </div>
                ))}
              </div>

              <Link
                href={`/portfolio?project=${encodeURIComponent(current.portfolioId)}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs sm:text-sm transition-colors shadow-md shadow-primary/20 shrink-0"
              >
                <span>View Case Study</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// =========================================================================
// 3. AI-ACCELERATED ENGINEERING METRICS & 4-STEP PROCESS (Alternating Rhythm)
// =========================================================================
export function EnterpriseDeliveryMetrics() {
  const kpis = [
    {
      metric: "70%",
      title: "Faster MVP Delivery",
      subtitle: "AI-Assisted Architecture",
      desc: "Modular Next.js, Python & Flutter boilerplates ship market-ready products weeks faster.",
    },
    {
      metric: "99.9%",
      title: "Defect-Free Releases",
      subtitle: "Automated QA Guardrails",
      desc: "End-to-end Playwright, TypeScript type-safety, and CI regression pipelines.",
    },
    {
      metric: "40%",
      title: "Higher Cost Efficiency",
      subtitle: "Lean Cloud Engineering",
      desc: "Optimized database indexing, edge caching, and containerized deployments.",
    },
    {
      metric: "90%",
      title: "Faster Deployments",
      subtitle: "Zero-Downtime CI/CD",
      desc: "Automated staging previews, rollback safety, and production monitoring.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Discovery & Technical Audit",
      badge: "Free 60-Min Strategy Session",
      desc: "Align on business KPIs, database schema, security scope, and delivery milestones with a senior RESDA architect.",
    },
    {
      num: "02",
      title: "Dedicated Team Onboarding",
      badge: "Vetted Engineers + Mentors",
      desc: "Spin up a cross-functional pod with UI/UX designers, full-stack engineers, QA leads, and transparent sprint tracking.",
    },
    {
      num: "03",
      title: "Build with Security Guardrails",
      badge: "Weekly Live Demos",
      desc: "Iterative 2-week sprints featuring code reviews, OWASP security checks, SSLCommerz/API integrations, and staging builds.",
    },
    {
      num: "04",
      title: "Launch & Scale Confidently",
      badge: "90-Day Post-Launch Care",
      desc: "Production cloud cutover, team training handover, performance monitoring, and long-term SLA support.",
    },
  ];

  return (
    <>
      {/* Light Band: Engineering Metrics Split */}
      <section className="section-padding bg-background border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Summary Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 text-primary font-bold text-xs uppercase tracking-wider border border-primary-100">
                <Cpu className="w-3.5 h-3.5 text-accent" />
                AI-Accelerated Delivery
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-heading tracking-tight leading-tight">
                Engineered for Speed, Reliability &amp; Enterprise Scale
              </h2>
              <p className="text-body text-sm sm:text-base leading-relaxed">
                Whether building bespoke enterprise software or upskilling your engineering workforce, RESDA combines modern AI-augmented workflows with strict architectural discipline.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <ScheduleCallButton
                  topic="Enterprise Software & AI Engineering"
                  label="Book Strategy Call"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-accent hover:bg-accent-light text-primary-900 font-bold text-sm shadow-lg shadow-accent/20 transition-all cursor-pointer"
                />
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-primary-50 text-heading font-semibold text-sm border border-border transition-colors"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* 3-Pillar Bottom Strip */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border text-xs">
                <div className="flex items-center gap-1.5 font-bold text-heading">
                  <Zap className="w-4 h-4 text-accent shrink-0" />
                  <span>Fast Delivery</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-heading">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>100% IP Rights</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-heading">
                  <Rocket className="w-4 h-4 text-primary shrink-0" />
                  <span>Top Mentors</span>
                </div>
              </div>
            </div>

            {/* Right 2x2 Oversized KPI Grid */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {kpis.map((item) => (
                <div
                  key={item.title}
                  className="p-6 sm:p-7 rounded-2xl bg-white border border-border shadow-sm hover:shadow-lg hover:border-primary/40 transition-all"
                >
                  <div className="text-4xl sm:text-5xl font-black text-primary/90 tracking-tight mb-2">
                    {item.metric}
                  </div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-accent-dark bg-amber-50 px-2.5 py-0.5 rounded-full mb-2">
                    {item.subtitle}
                  </span>
                  <h3 className="text-lg font-bold text-heading mb-1.5">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-body leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Dark Navy Band: 4-Step Transparent Delivery Process */}
      <section className="bg-[#0B132B] text-white py-16 sm:py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-accent text-xs font-bold uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5" />
                Our Delivery Process
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Transparent, Predictable &amp; Scalable
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                From initial architecture blueprint to zero-downtime cloud launch, every step includes clear milestones and full visibility.
              </p>
              <div className="pt-2">
                <ScheduleCallButton
                  topic="Project Discovery & Architecture Audit"
                  label="Schedule Discovery Call"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent hover:bg-accent-light text-primary-900 font-bold text-sm shadow-lg shadow-accent/20 transition-all cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {steps.map((s) => (
                <div
                  key={s.num}
                  className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-accent/50 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-accent font-mono">{s.num}</span>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-primary/40 border border-primary-light/40 text-primary-100">
                      {s.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
