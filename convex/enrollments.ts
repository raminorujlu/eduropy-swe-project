import { paginationOptsValidator } from "convex/server";
import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { Id } from "./_generated/dataModel";

export const getUserEnrolledCourse = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new ConvexError("Not authenticated");
    const userEnrolledCourse = await ctx.db
      .query("enrollments")
      .withIndex("by_enrollerId_and_courseId", (q) =>
        q.eq("enrollerId", user._id).eq("courseId", args.courseId),
      )
      .unique();
    if (userEnrolledCourse) {
      return true;
    } else {
      return false;
    }
  },
});

export const getAllEnrollmentsByUser = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    const enrollmentsResult = await ctx.db
      .query("enrollments")
      .withIndex("by_enrollerId", (q) =>
        q.eq("enrollerId", user?._id as Id<"users">),
      )
      .order("desc")
      .paginate(args.paginationOpts);

    const courseDetails = await Promise.all(
      enrollmentsResult.page.map(async (enrollment) => {
        const course = await ctx.db.get(enrollment.courseId);
        return { ...course, enrollmentId: enrollment._id };
      }),
    );
    return { ...enrollmentsResult, page: courseDetails };
  },
});

export const enrollUserToCourse = mutation({
  args: {
    courseId: v.id("courses"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!user) throw new ConvexError("Not authenticated");

    const course = await ctx.db.get(args.courseId);
    if (!course) {
      throw new ConvexError("Course is not available");
    }

    await ctx.db.insert("enrollments", {
      courseId: args.courseId,
      enrollerId: user._id,
      authorId: course.authorId,
    });
    await ctx.db.patch(args.courseId, {
      numberOfEnrolledStudents: course.numberOfEnrolledStudents + 1,
    });
  },
});
