import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getStudentEnrollments,
  enrollStudentInCourse,
  getStudentCertificates,
} from "@/lib/enrollments-store";
import { getDetailedCourseBySlug } from "@/lib/courses-store";

// GET /api/enrollments — List current enrollments
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;
    const certificates = searchParams.get("certificates") === "true";

    if (certificates) {
      const certs = await getStudentCertificates(userId);
      return NextResponse.json(certs);
    }

    const enrollments = await getStudentEnrollments(userId);
    return NextResponse.json(enrollments);
  } catch (error) {
    console.error("Error fetching enrollments:", error);
    return NextResponse.json(
      { error: "Failed to fetch enrollments" },
      { status: 500 }
    );
  }
}

// POST /api/enrollments — Enroll in a course
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { courseId, courseSlug, title, category, mode, batch, instructor, studentName, userId } = body;

    const targetSlug = courseSlug || courseId;
    if (!targetSlug) {
      return NextResponse.json({ error: "courseSlug or courseId is required" }, { status: 400 });
    }

    const detailed = getDetailedCourseBySlug(targetSlug);
    const resolvedName = (studentName || "Tanvir Ahmed").trim();
    const resolvedUserId =
      userId || (resolvedName === "Tanvir Ahmed" ? "demo-student-001" : `stu-${Date.now()}`);

    const enrollment = await enrollStudentInCourse({
      userId: resolvedUserId,
      userName: resolvedName,
      courseId: detailed?.id || targetSlug,
      courseSlug: detailed?.slug || targetSlug,
      title: title || detailed?.title || targetSlug,
      category: category || detailed?.category || "Technology",
      mode: mode || detailed?.mode || "Online Live",
      batch: batch || detailed?.nextBatch || "Batch WD-48",
      instructor: instructor || detailed?.instructor?.name || "Senior Mentor",
    });

    const refreshedCourse = getDetailedCourseBySlug(detailed?.slug || targetSlug);

    return NextResponse.json(
      {
        message: `Successfully enrolled in ${enrollment.title}`,
        enrollment,
        seatsLeft: refreshedCourse?.seatsLeft ?? null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating enrollment:", error);
    return NextResponse.json(
      { error: "Failed to create enrollment" },
      { status: 500 }
    );
  }
}
