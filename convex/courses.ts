// convex/courses.ts

import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import slug from "slug";
import { v4 as uuidv4 } from "uuid";
import { Id } from "./_generated/dataModel";

export const getCoursesByOrg = query({
  args: {
    orgId: v.string(),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const organization = await ctx.db
      .query("organizations")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.orgId))
      .unique();
    if (organization) {
      const courses = await ctx.db
        .query("courses")
        .withIndex("by_organization", (q) =>
          q.eq("organizationId", organization._id),
        )
        .order("desc")
        .paginate(args.paginationOpts);
      return courses;
    } else {
      throw new Error("There is no such organization");
    }
  },
});

export const searchOrgCourses = query({
  args: {
    orgClerkId: v.string(),
    courseTitle: v.string(),
    paginationOpts: paginationOptsValidator,
  },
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
      return await ctx.db
        .query("courses")
        .withSearchIndex("search_title", (q) =>
          q
            .search("title", args.courseTitle)
            .eq("organizationId", organization._id),
        )
        .paginate(args.paginationOpts);
    } else {
      throw new Error("There is no such organization");
    }
  },
});

export const getAllCoursesByUser = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    const courses = await ctx.db
      .query("courses")
      .withIndex("by_author_and_orgId", (q) =>
        q
          .eq("authorId", user?._id as Id<"users">)
          .eq("organizationId", undefined),
      )
      .order("desc")
      .paginate(args.paginationOpts);
    return courses;
  },
});

export const getMarketplaceCourses = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const courses = await ctx.db
      .query("courses")
      .withIndex("by_status_and_org", (q) =>
        q.eq("status", "published").eq("organizationId", undefined),
      )
      .order("desc")
      .paginate(args.paginationOpts);
    return courses;
  },
});

export const getCourseBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const course = await ctx.db
      .query("courses")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    return course;
  },
});

export const createCourse = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    price: v.number(),
    pages: v.optional(
      v.array(
        v.object({
          pageId: v.id("pages"),
          pageOrder: v.number(),
          pageTitle: v.string(),
        }),
      ),
    ),
    thumbnail: v.optional(v.id("_storage")),
    orgId: v.optional(v.id("organizations")),
    format: v.union(v.literal("pages"), v.literal("slides")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new ConvexError("Not authenticated");

    let generatedSlug = slug(args.title);

    const existingSlug = await ctx.db
      .query("courses")
      .withIndex("by_slug", (q) => q.eq("slug", generatedSlug))
      .unique();

    if (existingSlug) {
      generatedSlug = `${generatedSlug}-${uuidv4().substring(0, 8)}`;
    }

    const courseId = await ctx.db.insert("courses", {
      title: args.title,
      slug: generatedSlug,
      description: args.description,
      format: args.format,
      numberOfEnrolledStudents: 0,
      authorName: user.fullname,
      authorId: user._id,
      publishedDate: undefined,
      price: args.price,
      rating: undefined,
      pages: args.pages || [],
      thumbnail: args.thumbnail,
      status: "draft",
      organizationId: args.orgId ?? undefined,
    });
    return { id: courseId, slug: generatedSlug };
  },
});

export const deletePage = mutation({
  args: { courseId: v.id("courses"), pageId: v.id("pages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    const course = await ctx.db.get(args.courseId);
    const pageDoc = await ctx.db.get(args.pageId);

    if (course) {
      // Find the deleted page to get its order
      const deletedPage = course.pages.find(
        (page) => page.pageId === args.pageId,
      );

      // Filter out the deleted page
      const filteredPages = course.pages.filter(
        (page) => page.pageId !== args.pageId,
      );

      // Update the pageOrder for pages that come after the deleted page
      const updatedPages = filteredPages.map((page) => {
        if (deletedPage && page.pageOrder > deletedPage.pageOrder) {
          return {
            ...page,
            pageOrder: page.pageOrder - 1,
          };
        }
        return page;
      });

      // Update the course with the reordered pages
      await ctx.db.patch(args.courseId, { pages: updatedPages });

      // Delete the page and its associated media
      if (pageDoc) {
        if (pageDoc.pageMedia && pageDoc.pageMedia.length > 0) {
          for (const mediaId of pageDoc.pageMedia) {
            await ctx.storage.delete(mediaId);
          }
        }
        await ctx.db.delete(args.pageId);
      }
    }
  },
});

export const updatePages = mutation({
  args: {
    courseId: v.id("courses"),
    pages: v.array(
      v.object({
        pageId: v.id("pages"),
        pageOrder: v.number(),
        pageTitle: v.string(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    await ctx.db.patch(args.courseId, {
      pages: args.pages,
    });
  },
});

export const updatePageTitle = mutation({
  args: {
    courseId: v.id("courses"),
    pageId: v.id("pages"),
    pageTitle: v.string(),
    pageOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    const course = await ctx.db.get(args.courseId);
    if (!course) {
      throw new Error("Course not found");
    }
    const updatedPages = course.pages.map((page) => {
      if (page.pageId === args.pageId) {
        return { ...page, pageTitle: args.pageTitle };
      }
      return page;
    });
    await ctx.db.patch(args.courseId, {
      pages: updatedPages,
    });
  },
});

export const updateCourseTitle = mutation({
  args: { courseId: v.id("courses"), title: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    await ctx.db.patch(args.courseId, { title: args.title });
  },
});

export const updateCourseDescription = mutation({
  args: { courseId: v.id("courses"), description: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    await ctx.db.patch(args.courseId, { description: args.description });
  },
});

export const updateCoursePrice = mutation({
  args: { courseId: v.id("courses"), price: v.number() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    await ctx.db.patch(args.courseId, { price: args.price });
  },
});

export const generateThumbnailUrl = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    return await ctx.storage.generateUploadUrl();
  },
});

export const updateThumbnail = mutation({
  args: { courseId: v.id("courses"), thumbnail: v.id("_storage") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    const course = await ctx.db.get(args.courseId);
    if (course) {
      if (course.thumbnail) await ctx.storage.delete(course.thumbnail);
      await ctx.db.patch(args.courseId, { thumbnail: args.thumbnail });
    } else {
      throw new ConvexError("Course not found");
    }
  },
});

export const getThumbnail = query({
  args: { storageId: v.optional(v.id("_storage")) },
  handler: async (ctx, args) => {
    if (!args.storageId) return undefined;
    return await ctx.storage.getUrl(args.storageId);
  },
});

export const deleteThumbnail = mutation({
  args: { courseId: v.id("courses"), storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    await ctx.storage.delete(args.storageId);
    await ctx.db.patch(args.courseId, {
      thumbnail: undefined,
    });
  },
});

export const updateCourseStatus = mutation({
  args: {
    courseId: v.id("courses"),
    status: v.union(
      v.literal("draft"),
      v.literal("published"),
      v.literal("hidden"),
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    if (args.status === "published") {
      await ctx.db.patch(args.courseId, {
        status: args.status,
        publishedDate: Date.now(),
      });
    } else {
      await ctx.db.patch(args.courseId, { status: args.status });
    }
  },
});

export const deleteCourse = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    const course = await ctx.db.get(args.courseId);

    if (!course) throw new ConvexError("Course not found");
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (currentUser?._id !== course.authorId) {
      throw new ConvexError("Current user is not course author");
    }
    const pageIds = course.pages.map((page) => page.pageId);

    for (const pageId of pageIds) {
      const page = await ctx.db.get(pageId);
      if (page) {
        if (page.pageMedia && page.pageMedia.length > 0) {
          for (const mediaId of page.pageMedia) {
            await ctx.storage.delete(mediaId);
          }
        }
        await ctx.db.delete(pageId);
      }
    }
    if (course.thumbnail) await ctx.storage.delete(course.thumbnail);
    await ctx.db.delete(args.courseId);
    return { success: true };
  },
});

export const getCourseById = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const course = await ctx.db.get(args.courseId);
    return course;
  },
});

export const checkCourseOrg = query({
  args: { orgId: v.id("organizations"), courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const course = await ctx.db.get(args.courseId);

    if (course && course.organizationId === args.orgId) {
      return true;
    } else {
      return false;
    }
  },
});
