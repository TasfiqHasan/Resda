"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  DollarSign,
  Users,
  Clock,
  Sparkles,
  CheckCircle2,
  XCircle,
  MoreVertical,
  X,
  ExternalLink,
  Layers,
  Wrench,
  Rocket,
  Trash2,
  ListChecks,
  Calendar,
  UserPlus,
} from "lucide-react";

interface AdminCourseRow {
  id: string;
  slug?: string;
  title: string;
  category: string;
  mode: string;
  price: number;
  students: number;
  duration: string;
  instructor: string;
  nextBatch?: string;
  schedule?: string;
  seatsLeft?: number;
  isPublished: boolean;
}

export default function AdminCoursesPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [courses, setCourses] = useState<AdminCourseRow[]>([
    {
      id: "crs-1",
      title: "Full-Stack Web Development (MERN)",
      category: "Web Development",
      mode: "ONLINE",
      price: 15000,
      students: 48,
      duration: "6 Months",
      instructor: "Tanvir Ahmed",
      isPublished: true,
    },
    {
      id: "crs-2",
      title: "Python Programming & Data Science",
      category: "Data Science",
      mode: "HYBRID",
      price: 12000,
      students: 32,
      duration: "4 Months",
      instructor: "MD. Rafiqul Islam",
      isPublished: true,
    },
    {
      id: "crs-3",
      title: "Networking & System Administration",
      category: "Infrastructure",
      mode: "OFFLINE",
      price: 18000,
      students: 24,
      duration: "5 Months",
      instructor: "Shakil Hossain",
      isPublished: true,
    },
    {
      id: "crs-4",
      title: "Cybersecurity & Ethical Hacking",
      category: "Security",
      mode: "ONLINE",
      price: 9000,
      students: 19,
      duration: "3 Months",
      instructor: "Security Team",
      isPublished: false,
    },
    {
      id: "crs-5",
      title: "UI/UX Design Masterclass with Figma",
      category: "Design",
      mode: "ONLINE",
      price: 8000,
      students: 65,
      duration: "3 Months",
      instructor: "Nusrat Jahan",
      isPublished: true,
    },
  ]);

  // Load latest courses from store & database
  const loadCourses = async () => {
    try {
      const res = await fetch("/api/courses?admin=true", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setCourses(
            data.map((d: any) => ({
              id: d.id,
              slug: d.slug || d.id,
              title: d.title,
              category: d.category,
              mode: d.mode === "Offline Campus" ? "OFFLINE" : d.mode === "Hybrid Format" ? "HYBRID" : "ONLINE",
              price: d.price,
              students: d.totalStudents || 0,
              duration: d.duration,
              instructor: typeof d.instructor === "object" ? d.instructor?.name || "Mentor" : d.instructor,
              nextBatch: d.nextBatch || "Upcoming Cohort",
              schedule: d.schedule || "Sunday & Wednesday • 8:00 PM – 10:00 PM",
              seatsLeft: typeof d.seatsLeft === "number" ? d.seatsLeft : 15,
              isPublished: d.isPublished ?? true,
            }))
          );
        }
      }
    } catch (err) {
      console.error("Failed to load courses in admin:", err);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  // Edit Batch, Class Schedule & Seat Availability modal state
  const [editingBatchCourse, setEditingBatchCourse] = useState<AdminCourseRow | null>(null);
  const [editNextBatch, setEditNextBatch] = useState("");
  const [editSchedule, setEditSchedule] = useState("");
  const [editSeatsLeft, setEditSeatsLeft] = useState("15");
  const [isSavingBatch, setIsSavingBatch] = useState(false);

  // Allot Student to Course modal state (auto-decrements seat availability)
  const [allottingCourse, setAllottingCourse] = useState<AdminCourseRow | null>(null);
  const [allotStudentName, setAllotStudentName] = useState("");
  const [allotStudentEmail, setAllotStudentEmail] = useState("");
  const [allotBatchLabel, setAllotBatchLabel] = useState("");
  const [isAllotting, setIsAllotting] = useState(false);

  const openEditBatchModal = (course: AdminCourseRow) => {
    setEditingBatchCourse(course);
    setEditNextBatch(course.nextBatch || "December 01, 2026");
    setEditSchedule(course.schedule || "Every Sunday & Wednesday • 8:00 PM – 10:00 PM");
    setEditSeatsLeft(String(course.seatsLeft ?? 15));
  };

  const handleSaveBatchSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBatchCourse) return;
    setIsSavingBatch(true);
    try {
      const targetId = editingBatchCourse.slug || editingBatchCourse.id;
      const res = await fetch("/api/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: targetId,
          action: "updateBatch",
          nextBatch: editNextBatch.trim(),
          schedule: editSchedule.trim(),
          seatsLeft: Math.max(0, Number(editSeatsLeft) || 0),
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setCourses((prev) =>
          prev.map((c) =>
            c.id === editingBatchCourse.id
              ? {
                  ...c,
                  nextBatch: updated.nextBatch,
                  schedule: updated.schedule,
                  seatsLeft: updated.seatsLeft,
                }
              : c
          )
        );
        setEditingBatchCourse(null);
      }
    } catch (err) {
      console.error("Failed to update batch settings:", err);
    } finally {
      setIsSavingBatch(false);
    }
  };

  const openAllotModal = (course: AdminCourseRow) => {
    setAllottingCourse(course);
    setAllotStudentName("");
    setAllotStudentEmail("");
    setAllotBatchLabel(course.nextBatch || "Admissions Batch 2026");
  };

  const handleAllotStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allottingCourse || !allotStudentName.trim()) return;
    setIsAllotting(true);
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: allottingCourse.id,
          courseSlug: allottingCourse.slug || allottingCourse.id,
          title: allottingCourse.title,
          category: allottingCourse.category,
          instructor: allottingCourse.instructor,
          studentName: allotStudentName.trim(),
          userId: allotStudentEmail.trim() || undefined,
          batch: allotBatchLabel.trim() || allottingCourse.nextBatch,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setCourses((prev) =>
          prev.map((c) =>
            c.id === allottingCourse.id
              ? {
                  ...c,
                  students: c.students + 1,
                  seatsLeft:
                    typeof data.seatsLeft === "number"
                      ? data.seatsLeft
                      : Math.max(0, (c.seatsLeft ?? 1) - 1),
                }
              : c
          )
        );
        setAllottingCourse(null);
      }
    } catch (err) {
      console.error("Failed to allot student seat:", err);
    } finally {
      setIsAllotting(false);
    }
  };

  // Form states for new course & rich curriculum builder
  type ModalTab = "basic" | "outcomes" | "curriculum" | "capstone";
  const [modalTab, setModalTab] = useState<ModalTab>("basic");
  const [formError, setFormError] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [newTagline, setNewTagline] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState("Web Development");
  const [newMode, setNewMode] = useState<"ONLINE" | "OFFLINE" | "HYBRID">("ONLINE");
  const [newLevel, setNewLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Intermediate");
  const [newPrice, setNewPrice] = useState("12000");
  const [newOriginalPrice, setNewOriginalPrice] = useState("18000");
  const [newDuration, setNewDuration] = useState("4 Months");
  const [newNextBatch, setNewNextBatch] = useState("1st of Next Month");
  const [newSchedule, setNewSchedule] = useState("Every Sunday & Wednesday • 8:00 PM – 10:00 PM");
  const [newSeatsLeft, setNewSeatsLeft] = useState("20");
  const [newInstructor, setNewInstructor] = useState("RESDA Senior Mentor");

  const [outcomes, setOutcomes] = useState<string[]>([
    "Architect and build scalable, industry-ready production systems",
    "Master real-world deployment pipelines, debugging, and best practices",
  ]);
  const [toolsInput, setToolsInput] = useState(
    "Git & GitHub, Docker, REST APIs, Cloud Hosting"
  );
  const [highlightsInput, setHighlightsInput] = useState(
    "Live Instructor-Led Classes, Capstone Portfolio Projects, Career & CV Mentorship"
  );
  const [prerequisites, setPrerequisites] = useState<string[]>([
    "Basic computer literacy and willingness to practice 6+ hours weekly",
  ]);

  const [modules, setModules] = useState<
    Array<{
      title: string;
      duration: string;
      description: string;
      lessons: Array<{ title: string; duration: string; isFree: boolean }>;
    }>
  >([
    {
      title: "Module 1: Core Foundations & Architecture",
      duration: "Weeks 1-4",
      description: "Establish practical engineering fundamentals and project setup.",
      lessons: [
        { title: "Industry Overview & Environment Setup", duration: "45m", isFree: true },
        { title: "Core Concepts & Hands-On Lab", duration: "1h 15m", isFree: false },
      ],
    },
    {
      title: "Module 2: Production Implementation & Deployment",
      duration: "Weeks 5-8",
      description: "Build, test, secure, and deploy real-world applications.",
      lessons: [
        { title: "Building Real-World Features End-to-End", duration: "1h 30m", isFree: false },
        { title: "Testing, Optimization & Cloud Launch", duration: "1h 20m", isFree: false },
      ],
    },
  ]);

  const [capstones, setCapstones] = useState<
    Array<{ title: string; description: string; techInput: string }>
  >([
    {
      title: "Enterprise Capstone Application",
      description: "End-to-end production system designed to showcase in technical interviews.",
      techInput: "Production Architecture, Security, Cloud Deployment",
    },
  ]);

  const resetForm = () => {
    setModalTab("basic");
    setFormError("");
    setNewTitle("");
    setNewTagline("");
    setNewDescription("");
    setNewCategory("Web Development");
    setNewMode("ONLINE");
    setNewLevel("Intermediate");
    setNewPrice("12000");
    setNewOriginalPrice("18000");
    setNewDuration("4 Months");
    setNewNextBatch("1st of Next Month");
    setNewSchedule("Every Sunday & Wednesday • 8:00 PM – 10:00 PM");
    setNewSeatsLeft("20");
    setNewInstructor("RESDA Senior Mentor");
    setOutcomes([
      "Architect and build scalable, industry-ready production systems",
      "Master real-world deployment pipelines, debugging, and best practices",
    ]);
    setToolsInput("Git & GitHub, Docker, REST APIs, Cloud Hosting");
    setHighlightsInput("Live Instructor-Led Classes, Capstone Portfolio Projects, Career & CV Mentorship");
    setPrerequisites(["Basic computer literacy and willingness to practice 6+ hours weekly"]);
    setModules([
      {
        title: "Module 1: Core Foundations & Architecture",
        duration: "Weeks 1-4",
        description: "Establish practical engineering fundamentals and project setup.",
        lessons: [
          { title: "Industry Overview & Environment Setup", duration: "45m", isFree: true },
          { title: "Core Concepts & Hands-On Lab", duration: "1h 15m", isFree: false },
        ],
      },
      {
        title: "Module 2: Production Implementation & Deployment",
        duration: "Weeks 5-8",
        description: "Build, test, secure, and deploy real-world applications.",
        lessons: [
          { title: "Building Real-World Features End-to-End", duration: "1h 30m", isFree: false },
          { title: "Testing, Optimization & Cloud Launch", duration: "1h 20m", isFree: false },
        ],
      },
    ]);
    setCapstones([
      {
        title: "Enterprise Capstone Application",
        description: "End-to-end production system designed to showcase in technical interviews.",
        techInput: "Production Architecture, Security, Cloud Deployment",
      },
    ]);
  };

  const splitCsv = (val: string) =>
    val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setFormError("Please enter a Course Title in Basic Info before publishing.");
      setModalTab("basic");
      return;
    }
    setFormError("");
    setIsSubmitting(true);

    const parsedOutcomes = outcomes.map((o) => o.trim()).filter(Boolean);
    const parsedTools = splitCsv(toolsInput);
    const parsedHighlights = splitCsv(highlightsInput);
    const parsedPrerequisites = prerequisites.map((p) => p.trim()).filter(Boolean);
    const parsedModules = modules
      .filter((m) => m.title.trim())
      .map((m) => ({
        title: m.title.trim(),
        duration: m.duration.trim() || "2 Weeks",
        description: m.description.trim() || "Practical module coverage.",
        lessons: m.lessons
          .filter((l) => l.title.trim())
          .map((l) => ({
            title: l.title.trim(),
            duration: l.duration.trim() || "45m",
            isFree: l.isFree,
          })),
      }));
    const parsedCapstones = capstones
      .filter((c) => c.title.trim())
      .map((c) => ({
        title: c.title.trim(),
        description: c.description.trim() || "Hands-on commercial capstone project.",
        tech: splitCsv(c.techInput),
      }));

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          tagline: newTagline.trim() || undefined,
          description: newDescription.trim() || undefined,
          category: newCategory,
          mode: newMode,
          level: newLevel,
          price: parseFloat(newPrice) || 12000,
          originalPrice: parseFloat(newOriginalPrice) || undefined,
          duration: newDuration.trim() || "4 Months",
          nextBatch: newNextBatch.trim() || undefined,
          schedule: newSchedule.trim() || undefined,
          seatsLeft: newSeatsLeft !== "" ? Math.max(0, Number(newSeatsLeft) || 0) : 20,
          instructor: newInstructor.trim() || "RESDA Senior Mentor",
          outcomes: parsedOutcomes,
          toolsLearned: parsedTools,
          highlights: parsedHighlights,
          prerequisites: parsedPrerequisites,
          modules: parsedModules,
          capstoneProjects: parsedCapstones,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const created = data.course;
        const newCourseObj: AdminCourseRow = {
          id: created.id,
          slug: created.slug || created.id,
          title: created.title,
          category: created.category,
          mode: newMode,
          price: created.price,
          students: created.totalStudents || 0,
          duration: created.duration,
          instructor:
            typeof created.instructor === "object"
              ? created.instructor?.name || newInstructor
              : created.instructor,
          nextBatch: created.nextBatch || newNextBatch.trim(),
          schedule: created.schedule || newSchedule.trim(),
          seatsLeft:
            typeof created.seatsLeft === "number"
              ? created.seatsLeft
              : Math.max(0, Number(newSeatsLeft) || 20),
          isPublished: true,
        };
        setCourses((prev) => [newCourseObj, ...prev]);
        setShowAddModal(false);
        resetForm();
      } else {
        setFormError("Could not publish course. Please check your inputs and try again.");
      }
    } catch {
      setFormError("Network error while saving course. Ensure server is running.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePublish = async (id: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isPublished: !c.isPublished } : c))
    );
    try {
      await fetch("/api/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "togglePublish" }),
      });
    } catch {
      // Ignore
    }
  };

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase()) ||
    c.instructor.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-accent" /> Course & Syllabus Management
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Create, update pricing, assign classroom batches, and publish training programs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/courses"
            target="_blank"
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-medium text-xs rounded-xl border border-slate-800 transition-colors flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-accent" /> View Online Catalog
          </Link>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-accent hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-lg shadow-accent/20"
          >
            <Plus className="w-4 h-4" /> Create New Course
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title, instructor, or category..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-900 border border-slate-800 text-white rounded-xl focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Course List Table */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Course Program</th>
                <th className="py-3 px-4">Track</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Tuition Fee</th>
                <th className="py-3 px-4">Batch & Schedule</th>
                <th className="py-3 px-4">Seats / Students</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredCourses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-900/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <Link
                      href={`/courses/${c.slug || c.id}`}
                      target="_blank"
                      className="font-bold text-white hover:text-accent transition-colors block"
                    >
                      {c.title}
                    </Link>
                    <p className="text-[11px] text-slate-500">
                      Lead: {c.instructor} • {c.duration}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-200">{c.category}</td>
                  <td className="py-3.5 px-4">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-800">
                      {c.mode}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-accent">৳ {c.price.toLocaleString()}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-white text-[11px]">
                      {c.nextBatch || "Upcoming Cohort"}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate max-w-[190px]">
                      {c.schedule || "Schedule TBD"}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mb-1 ${
                        (c.seatsLeft ?? 15) > 0
                          ? "bg-amber-950/60 text-amber-300 border-amber-700/60"
                          : "bg-rose-950/60 text-rose-300 border-rose-700/60"
                      }`}
                    >
                      {(c.seatsLeft ?? 15) > 0
                        ? `${c.seatsLeft ?? 15} seats left`
                        : "Batch Full (0 left)"}
                    </span>
                    <p className="text-[11px] text-slate-400">{c.students} enrolled</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => togglePublish(c.id)}
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 transition-colors ${
                        c.isPublished
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : "bg-slate-900 text-slate-500 border border-slate-800"
                      }`}
                    >
                      {c.isPublished ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Published
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3" /> Draft
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditBatchModal(c)}
                        title="Edit Next Batch, Class Schedule & Seat Availability"
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg transition-colors inline-flex items-center gap-1"
                      >
                        <Calendar className="w-3 h-3 text-accent" /> Batch/Seats
                      </button>
                      <button
                        type="button"
                        onClick={() => openAllotModal(c)}
                        title="Allot Student to Course (Decrements Seat)"
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-accent/15 hover:bg-accent/25 text-accent border border-accent/40 rounded-lg transition-colors inline-flex items-center gap-1"
                      >
                        <UserPlus className="w-3 h-3" /> Allot
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Rich Course & Curriculum Builder */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-7 max-w-3xl w-full flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent" /> Create New Training Course
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Configure program info, outcomes, tools, syllabus modules, and capstone projects shown on the course detail page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 4-Tab Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-3 border-b border-slate-800/80">
              {[
                { id: "basic" as const, label: "1. Basic Info", icon: BookOpen },
                { id: "outcomes" as const, label: `2. Outcomes & Tools`, icon: Wrench },
                { id: "curriculum" as const, label: `3. Modules (${modules.length})`, icon: Layers },
                { id: "capstone" as const, label: `4. Capstones (${capstones.length})`, icon: Rocket },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = modalTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setModalTab(tab.id)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${
                      active
                        ? "bg-accent/15 text-accent border-accent/50 shadow-sm"
                        : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleCreateCourse} className="flex flex-col flex-1 min-h-0">
              {/* Scrollable Tab Content */}
              <div className="flex-1 overflow-y-auto py-4 pr-1 space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
                    {formError}
                  </div>
                )}

                {/* TAB 1: BASIC INFO */}
                {modalTab === "basic" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Course Title <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Next.js 15 & Cloud Architecture"
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Hero Tagline
                      </label>
                      <input
                        type="text"
                        value={newTagline}
                        onChange={(e) => setNewTagline(e.target.value)}
                        placeholder="e.g. Master production cloud deployments & modern full-stack engineering"
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Program Description
                      </label>
                      <textarea
                        rows={3}
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="Describe what makes this course industry-ready, who it is for, and career impact..."
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Category Track
                        </label>
                        <select
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        >
                          <option>Web Development</option>
                          <option>Data Science</option>
                          <option>Cybersecurity</option>
                          <option>Infrastructure</option>
                          <option>UI/UX Design</option>
                          <option>Digital Marketing</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Delivery Mode
                        </label>
                        <select
                          value={newMode}
                          onChange={(e) => setNewMode(e.target.value as "ONLINE" | "OFFLINE" | "HYBRID")}
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        >
                          <option value="ONLINE">Online Live</option>
                          <option value="OFFLINE">Offline (Nafi Tower)</option>
                          <option value="HYBRID">Hybrid Format</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Difficulty Level
                        </label>
                        <select
                          value={newLevel}
                          onChange={(e) =>
                            setNewLevel(e.target.value as "Beginner" | "Intermediate" | "Advanced")
                          }
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Tuition Fee (BDT ৳)
                        </label>
                        <input
                          type="number"
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Original Price (৳)
                        </label>
                        <input
                          type="number"
                          value={newOriginalPrice}
                          onChange={(e) => setNewOriginalPrice(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Duration
                        </label>
                        <input
                          type="text"
                          value={newDuration}
                          onChange={(e) => setNewDuration(e.target.value)}
                          placeholder="e.g. 4 Months"
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Next Batch
                        </label>
                        <input
                          type="text"
                          value={newNextBatch}
                          onChange={(e) => setNewNextBatch(e.target.value)}
                          placeholder="e.g. 15 Jan 2027"
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Lead Instructor
                        </label>
                        <input
                          type="text"
                          value={newInstructor}
                          onChange={(e) => setNewInstructor(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Class Schedule
                        </label>
                        <input
                          type="text"
                          value={newSchedule}
                          onChange={(e) => setNewSchedule(e.target.value)}
                          placeholder="Every Sunday & Wednesday • 8:00 PM – 10:00 PM"
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Seat Availability
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={newSeatsLeft}
                          onChange={(e) => setNewSeatsLeft(e.target.value)}
                          placeholder="e.g. 20"
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: OUTCOMES & TOOLS */}
                {modalTab === "outcomes" && (
                  <div className="space-y-5">
                    {/* What You Will Master */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-white flex items-center gap-1.5">
                          <ListChecks className="w-3.5 h-3.5 text-accent" />
                          What You Will Master in This Program
                        </label>
                        <button
                          type="button"
                          onClick={() => setOutcomes((prev) => [...prev, ""])}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:text-amber-300"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Outcome
                        </button>
                      </div>
                      <div className="space-y-2">
                        {outcomes.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={item}
                              onChange={(e) =>
                                setOutcomes((prev) =>
                                  prev.map((v, i) => (i === idx ? e.target.value : v))
                                )
                              }
                              placeholder={`Learning outcome #${idx + 1}`}
                              className="flex-1 p-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                            />
                            {outcomes.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setOutcomes((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="p-2 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-900"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Industry Tools & Technologies */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-white">
                        Industry Tools & Technologies Covered (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={toolsInput}
                        onChange={(e) => setToolsInput(e.target.value)}
                        placeholder="e.g. Next.js, TypeScript, Prisma, Docker, AWS"
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                      />
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {splitCsv(toolsInput).map((tool, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-[11px] font-medium"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Program Highlights */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-white">
                        Program Highlights (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={highlightsInput}
                        onChange={(e) => setHighlightsInput(e.target.value)}
                        placeholder="Live Classes, 1-on-1 Mentorship, Job Placement Support"
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                      />
                    </div>

                    {/* Prerequisites */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-white">Prerequisites</label>
                        <button
                          type="button"
                          onClick={() => setPrerequisites((prev) => [...prev, ""])}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:text-amber-300"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Prerequisite
                        </button>
                      </div>
                      {prerequisites.map((req, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={req}
                            onChange={(e) =>
                              setPrerequisites((prev) =>
                                prev.map((v, i) => (i === idx ? e.target.value : v))
                              )
                            }
                            placeholder={`Prerequisite #${idx + 1}`}
                            className="flex-1 p-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                          />
                          {prerequisites.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setPrerequisites((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="p-2 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-900"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 3: DETAILED CURRICULUM MODULES */}
                {modalTab === "curriculum" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white">
                          Detailed Course Curriculum Modules
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Each module renders as an expandable syllabus accordion with its lessons.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setModules((prev) => [
                            ...prev,
                            {
                              title: `Module ${prev.length + 1}: New Topic`,
                              duration: "2 Weeks",
                              description: "Practical hands-on module description.",
                              lessons: [{ title: "Core Session & Practice Lab", duration: "1h", isFree: false }],
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent/15 text-accent border border-accent/40 text-xs font-semibold hover:bg-accent/25"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Module
                      </button>
                    </div>

                    <div className="space-y-4">
                      {modules.map((mod, mIdx) => (
                        <div
                          key={mIdx}
                          className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                              Module #{mIdx + 1}
                            </span>
                            {modules.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setModules((prev) => prev.filter((_, i) => i !== mIdx))
                                }
                                className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove Module
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              value={mod.title}
                              onChange={(e) =>
                                setModules((prev) =>
                                  prev.map((m, i) => (i === mIdx ? { ...m, title: e.target.value } : m))
                                )
                              }
                              placeholder="Module Title"
                              className="sm:col-span-2 p-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                            />
                            <input
                              type="text"
                              value={mod.duration}
                              onChange={(e) =>
                                setModules((prev) =>
                                  prev.map((m, i) =>
                                    i === mIdx ? { ...m, duration: e.target.value } : m
                                  )
                                )
                              }
                              placeholder="e.g. Weeks 1-4"
                              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                            />
                          </div>

                          <input
                            type="text"
                            value={mod.description}
                            onChange={(e) =>
                              setModules((prev) =>
                                prev.map((m, i) =>
                                  i === mIdx ? { ...m, description: e.target.value } : m
                                )
                              )
                            }
                            placeholder="Brief summary of what this module covers"
                            className="w-full p-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                          />

                          {/* Lessons inside module */}
                          <div className="pt-2 border-t border-slate-800/80 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-slate-300">
                                Lessons ({mod.lessons.length})
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setModules((prev) =>
                                    prev.map((m, i) =>
                                      i === mIdx
                                        ? {
                                            ...m,
                                            lessons: [
                                              ...m.lessons,
                                              { title: "", duration: "45m", isFree: false },
                                            ],
                                          }
                                        : m
                                    )
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:text-amber-300"
                              >
                                <Plus className="w-3 h-3" /> Add Lesson
                              </button>
                            </div>

                            {mod.lessons.map((lesson, lIdx) => (
                              <div key={lIdx} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                                <input
                                  type="text"
                                  value={lesson.title}
                                  onChange={(e) =>
                                    setModules((prev) =>
                                      prev.map((m, i) =>
                                        i === mIdx
                                          ? {
                                              ...m,
                                              lessons: m.lessons.map((l, j) =>
                                                j === lIdx ? { ...l, title: e.target.value } : l
                                              ),
                                            }
                                          : m
                                      )
                                    )
                                  }
                                  placeholder={`Lesson ${lIdx + 1} title`}
                                  className="flex-1 min-w-[160px] p-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                                />
                                <input
                                  type="text"
                                  value={lesson.duration}
                                  onChange={(e) =>
                                    setModules((prev) =>
                                      prev.map((m, i) =>
                                        i === mIdx
                                          ? {
                                              ...m,
                                              lessons: m.lessons.map((l, j) =>
                                                j === lIdx ? { ...l, duration: e.target.value } : l
                                              ),
                                            }
                                          : m
                                      )
                                    )
                                  }
                                  placeholder="45m"
                                  className="w-20 p-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                                />
                                <label className="flex items-center gap-1 text-[11px] text-slate-300 whitespace-nowrap cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={lesson.isFree}
                                    onChange={(e) =>
                                      setModules((prev) =>
                                        prev.map((m, i) =>
                                          i === mIdx
                                            ? {
                                                ...m,
                                                lessons: m.lessons.map((l, j) =>
                                                  j === lIdx ? { ...l, isFree: e.target.checked } : l
                                                ),
                                              }
                                            : m
                                        )
                                      )
                                    }
                                    className="rounded border-slate-700 bg-slate-950 accent-amber-400"
                                  />
                                  Free Preview
                                </label>
                                {mod.lessons.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setModules((prev) =>
                                        prev.map((m, i) =>
                                          i === mIdx
                                            ? {
                                                ...m,
                                                lessons: m.lessons.filter((_, j) => j !== lIdx),
                                              }
                                            : m
                                        )
                                      )
                                    }
                                    className="p-1.5 text-slate-500 hover:text-rose-400"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 4: COMMERCIAL CAPSTONE PROJECTS */}
                {modalTab === "capstone" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white">
                          Commercial Capstone Projects You Will Build
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Showcase production portfolio projects students complete in this cohort.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCapstones((prev) => [
                            ...prev,
                            {
                              title: "",
                              description: "",
                              techInput: "React, Node.js, PostgreSQL",
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent/15 text-accent border border-accent/40 text-xs font-semibold hover:bg-accent/25"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Capstone Project
                      </button>
                    </div>

                    <div className="space-y-3">
                      {capstones.map((proj, cIdx) => (
                        <div
                          key={cIdx}
                          className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                              Capstone Project #{cIdx + 1}
                            </span>
                            {capstones.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCapstones((prev) => prev.filter((_, i) => i !== cIdx))
                                }
                                className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove
                              </button>
                            )}
                          </div>

                          <input
                            type="text"
                            value={proj.title}
                            onChange={(e) =>
                              setCapstones((prev) =>
                                prev.map((c, i) => (i === cIdx ? { ...c, title: e.target.value } : c))
                              )
                            }
                            placeholder="Project Title (e.g. Multi-Vendor SaaS Marketplace)"
                            className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                          />

                          <textarea
                            rows={2}
                            value={proj.description}
                            onChange={(e) =>
                              setCapstones((prev) =>
                                prev.map((c, i) =>
                                  i === cIdx ? { ...c, description: e.target.value } : c
                                )
                              )
                            }
                            placeholder="Short description of architecture and business value..."
                            className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent resize-none"
                          />

                          <input
                            type="text"
                            value={proj.techInput}
                            onChange={(e) =>
                              setCapstones((prev) =>
                                prev.map((c, i) =>
                                  i === cIdx ? { ...c, techInput: e.target.value } : c
                                )
                              )
                            }
                            placeholder="Tech stack tags (comma-separated, e.g. Next.js, Stripe, Docker)"
                            className="w-full p-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {modalTab !== "basic" && (
                    <button
                      type="button"
                      onClick={() => {
                        const order: ModalTab[] = ["basic", "outcomes", "curriculum", "capstone"];
                        setModalTab(order[order.indexOf(modalTab) - 1]);
                      }}
                      className="px-3 py-2 text-xs font-semibold text-slate-300 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800"
                    >
                      Previous
                    </button>
                  )}
                  {modalTab !== "capstone" && (
                    <button
                      type="button"
                      onClick={() => {
                        const order: ModalTab[] = ["basic", "outcomes", "curriculum", "capstone"];
                        setModalTab(order[order.indexOf(modalTab) + 1]);
                      }}
                      className="px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-700"
                    >
                      Next Step →
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 bg-accent hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors"
                  >
                    {isSubmitting ? "Publishing..." : "Publish Course"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Batch, Schedule & Seat Availability */}
      {editingBatchCourse && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-accent" /> Batch, Schedule & Seat Availability
                </h3>
                <p className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
                  {editingBatchCourse.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBatchCourse(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBatchSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Next Batch Starts
                </label>
                <input
                  type="text"
                  required
                  value={editNextBatch}
                  onChange={(e) => setEditNextBatch(e.target.value)}
                  placeholder="e.g. January 15, 2027"
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Class Schedule
                </label>
                <input
                  type="text"
                  required
                  value={editSchedule}
                  onChange={(e) => setEditSchedule(e.target.value)}
                  placeholder="Every Sunday & Wednesday • 8:00 PM – 10:00 PM"
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Remaining Seat Availability
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editSeatsLeft}
                  onChange={(e) => setEditSeatsLeft(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Automatically decreases by 1 whenever a student pays or gets allotted a seat.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBatchCourse(null)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingBatch}
                  className="px-5 py-2.5 bg-accent hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-xs rounded-xl"
                >
                  {isSavingBatch ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Allot Student to Course */}
      {allottingCourse && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-accent" /> Allot Student Seat
                </h3>
                <p className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
                  {allottingCourse.title} ({allottingCourse.seatsLeft ?? 0} seats left)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAllottingCourse(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAllotStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Student Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={allotStudentName}
                  onChange={(e) => setAllotStudentName(e.target.value)}
                  placeholder="e.g. Tasfiq Hasan"
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Student Email or User ID (optional)
                </label>
                <input
                  type="text"
                  value={allotStudentEmail}
                  onChange={(e) => setAllotStudentEmail(e.target.value)}
                  placeholder="e.g. tasfiq@example.com"
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Assigned Batch
                </label>
                <input
                  type="text"
                  value={allotBatchLabel}
                  onChange={(e) => setAllotBatchLabel(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/40 text-[11px] text-amber-300">
                Confirming will allot 1 seat to this student, add them to the enrollment roster, and reduce remaining seats from{" "}
                <strong>{allottingCourse.seatsLeft ?? 0}</strong> to{" "}
                <strong>{Math.max(0, (allottingCourse.seatsLeft ?? 0) - 1)}</strong>.
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAllottingCourse(null)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAllotting}
                  className="px-5 py-2.5 bg-accent hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-xs rounded-xl"
                >
                  {isAllotting ? "Allotting..." : "Allot Seat Now"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
