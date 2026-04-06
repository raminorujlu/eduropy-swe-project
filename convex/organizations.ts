import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getOrgById = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) return null;
    // Return null instead of throwing to prevent errors during mode switches between corporate and personal (RACE CONDITION)

    return await ctx.db.get(args.orgId);
  },
});

export const getOrgByClerkId = query({
  args: { orgClerkId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");

    return await ctx.db
      .query("organizations")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.orgClerkId))
      .unique();
  },
});

export const createNewOrganization = mutation({
  args: {
    orgClerkId: v.string(),
    slug: v.string(),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) throw new ConvexError("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new ConvexError("Not authenticated");

    return await ctx.db.insert("organizations", {
      title: args.title,
      admins: [user._id],
      clerkId: args.orgClerkId,
      slug: args.slug,
      logo: undefined,
    });
  },
});
