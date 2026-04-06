import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { Id } from "./_generated/dataModel";

export const getAllOrgGroups = query({
  args: { orgClerkId: v.string(), paginationOpts: paginationOptsValidator },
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
        .query("groups")
        .withIndex("by_orgId", (q) => q.eq("orgId", organization._id))
        .order("desc")
        .paginate(args.paginationOpts);
    } else {
      throw new Error("There is no such organization");
    }
  },
});

export const searchOrgGroups = query({
  args: {
    orgClerkId: v.string(),
    orgTitle: v.string(),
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
        .query("groups")
        .withSearchIndex("search_title", (q) =>
          q.search("title", args.orgTitle).eq("orgId", organization._id),
        )
        .paginate(args.paginationOpts);
    } else {
      throw new Error("There is no such organization");
    }
  },
});

export const createNewGroup = mutation({
  args: { groupTitle: v.string(), orgClerkId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const organization = await ctx.db
      .query("organizations")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.orgClerkId))
      .unique();

    await ctx.db.insert("groups", {
      title: args.groupTitle,
      orgId: organization?._id as Id<"organizations">,
    });
  },
});

export const renameGroup = mutation({
  args: { newName: v.string(), groupId: v.id("groups") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    await ctx.db.patch(args.groupId, {
      title: args.newName,
    });
  },
});

export const deleteGroup = mutation({
  args: { groupId: v.id("groups") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    //TODO: Check whether user is "admin" OR "group-manager"
    const assignments = await ctx.db
      .query("courseAssignments")
      .withIndex("by_groupId", (q) => q.eq("groupId", args.groupId))
      .collect();

    //Deleting all the course assignments of deleted group
    const assignIds: Array<Id<"courseAssignments">> = assignments.map(
      (assign) => assign._id,
    );
    for (const asgId of assignIds) {
      const asg = await ctx.db.get(asgId);
      if (asg) {
        await ctx.db.delete(asg._id);
      }
    }

    //Deleting all the group member records for deleted group
    const groupMembers = await ctx.db
      .query("groupMembers")
      .withIndex("by_groupId", (q) => q.eq("groupId", args.groupId))
      .collect();
    const groupMembersIds: Array<Id<"groupMembers">> = groupMembers.map(
      (groupMember) => groupMember._id,
    );
    for (const gMemId of groupMembersIds) {
      const gMem = await ctx.db.get(gMemId);
      if (gMem) {
        await ctx.db.delete(gMem._id);
      }
    }

    //Finally deleting group record itself
    await ctx.db.delete(args.groupId);
  },
});
