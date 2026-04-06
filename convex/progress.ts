import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getUserProgress = query({
  args: {
    courseId: v.id("courses"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const progress = await ctx.db
      .query("progress")
      .withIndex("by_user_course", (q) =>
        q.eq("userId", args.userId).eq("courseId", args.courseId),
      )
      .unique();

    return progress;
  },
});

export const initiateProgress = mutation({
  args: {
    userId: v.id("users"),
    courseId: v.id("courses"),
    orgId: v.optional(v.id("organizations")),
  },
  handler: async (ctx, args) => {
    const exisitingProgress = await ctx.db
      .query("progress")
      .withIndex("by_user_course", (q) =>
        q.eq("userId", args.userId).eq("courseId", args.courseId),
      )
      .unique();
    if (!exisitingProgress) {
      await ctx.db.insert("progress", {
        userId: args.userId,
        courseId: args.courseId,
        organizationId: args.orgId,
        completedPages: [],
      });
    }
  },
});

export const updateProgress = mutation({
  args: {
    userId: v.id("users"),
    courseId: v.id("courses"),
    finishedPageId: v.id("pages"),
  },
  handler: async (ctx, args) => {
    const progress = await ctx.db
      .query("progress")
      .withIndex("by_user_course", (q) =>
        q.eq("userId", args.userId).eq("courseId", args.courseId),
      )
      .unique();
    if (progress && !progress.completedPages.includes(args.finishedPageId)) {
      const currentProgress = progress.completedPages;
      currentProgress.push(args.finishedPageId);
      await ctx.db.patch(progress?._id, { completedPages: currentProgress });
    }
  },
});

export const getEmployeeProgresses = query({
  args: { userId: v.id("users"), orgClerkId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    const organization = await ctx.db
      .query("organizations")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.orgClerkId))
      .unique();

    if (organization) {
      const employeeProgresses = await ctx.db
        .query("progress")
        .withIndex("by_user_org", (q) =>
          q.eq("userId", args.userId).eq("organizationId", organization._id),
        )
        .collect();

      const progressInfo = await Promise.all(
        employeeProgresses.map(async (ePrg) => {
          const course = await ctx.db.get(ePrg.courseId);
          if (course) {
            return {
              id: ePrg._id,
              courseName: course.title,
              progress: Math.trunc(
                (ePrg.completedPages.length * 100) / course.pages.length,
              ),
            };
          }
        }),
      );

      return progressInfo;
    }
  },
});
