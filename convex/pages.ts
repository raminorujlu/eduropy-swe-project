// convex/pages.ts

import { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { BlockData } from "./schema";

export const getPages = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const pages = await ctx.db
      .query("pages")
      .withIndex("by_courseId", (q) => q.eq("courseId", args.courseId))
      .collect();
    return pages;
  },
});

export const createPage = mutation({
  args: {
    courseId: v.id("courses"),
    blocks: v.array(v.object({ id: v.string(), data: BlockData })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    const pageId = await ctx.db.insert("pages", {
      courseId: args.courseId,
      blocks: args.blocks || [],
      pageMedia: [],
    });
    return pageId;
  },
});

export const getPageContent = query({
  args: { pageId: v.id("pages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    const page = await ctx.db.get(args.pageId);
    if (!page) throw new ConvexError("Page not found");
    return page.blocks;
  },
});

export const updatePageContent = mutation({
  args: {
    pageId: v.id("pages"),
    blocks: v.array(v.object({ id: v.string(), data: BlockData })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    try {
      await ctx.db.patch(args.pageId, {
        blocks: args.blocks,
      });
    } catch (error) {
      throw new ConvexError(`Could not update page content: ${error}`);
    }
  },
});

export const generateMediaUrl = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    return await ctx.storage.generateUploadUrl();
  },
});

export const deleteMedia = mutation({
  args: { storageId: v.id("_storage"), pageId: v.id("pages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    let newPageMediaArr: Id<"_storage">[] = [];
    const page = await ctx.db.get(args.pageId);
    if (page) {
      if (page.pageMedia.length > 0) {
        newPageMediaArr = page.pageMedia.filter(
          (media) => media !== args.storageId,
        );
      }
      await ctx.db.patch(args.pageId, {
        pageMedia: [...newPageMediaArr],
      });
    } else {
      throw new ConvexError("Page not found");
    }
    await ctx.storage.delete(args.storageId);
  },
});

export const uploadMedia = mutation({
  args: {
    storageId: v.id("_storage"),
    pageId: v.id("pages"),
    previousMediaId: v.union(v.id("_storage"), v.null()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");

    let newPageMediaArr: Id<"_storage">[] = [];
    const page = await ctx.db.get(args.pageId);

    if (page && page.pageMedia) {
      if (args.previousMediaId) {
        await ctx.storage.delete(args.previousMediaId);
        newPageMediaArr = page.pageMedia.filter(
          (media) => media !== args.previousMediaId,
        );
      } else {
        newPageMediaArr = [...page.pageMedia];
      }
      await ctx.db.patch(args.pageId, {
        pageMedia: [...newPageMediaArr, args.storageId],
      });
    } else {
      throw new ConvexError("Page is not available");
    }
  },
});

export const getMedia = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");
    return await ctx.storage.getUrl(args.storageId);
  },
});
