import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { DataModel, Id } from "./_generated/dataModel";
import { TableAggregate } from "@convex-dev/aggregate";
import { components } from "./_generated/api";

const groupMembersAggregate = new TableAggregate<{
  Key: Id<"groups">;
  DataModel: DataModel;
  TableName: "groupMembers";
}>(components.groupMembersAggregate, {
  sortKey: (doc) => doc.groupId,
});

export const countMembersInGroup = query({
  args: { groupId: v.id("groups") },
  handler: async (ctx, args) => {
    return await groupMembersAggregate.count(ctx, {
      bounds: {
        lower: { key: args.groupId, inclusive: true },
        upper: { key: args.groupId, inclusive: true },
      },
    });
  },
});

export const getOrgMembers = query({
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
        .query("users")
        .withIndex("by_orgId", (q) => q.eq("organizationId", organization._id))
        .order("desc")
        .paginate(args.paginationOpts);
    } else {
      throw new Error("There is no such organization");
    }
  },
});

export const searchOrgMembers = query({
  args: {
    orgClerkId: v.string(),
    memberName: v.string(),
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
        .query("users")
        .withSearchIndex("search_member", (q) =>
          q
            .search("fullname", args.memberName)
            .eq("organizationId", organization._id),
        )
        .paginate(args.paginationOpts);
    } else {
      throw new Error("There is no such organization");
    }
  },
});

export const getGroupMembers = query({
  args: { groupId: v.id("groups"), paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    const groupMembers = await ctx.db
      .query("groupMembers")
      .withIndex("by_groupId", (q) => q.eq("groupId", args.groupId))
      .paginate(args.paginationOpts);
    return groupMembers;
  },
});

export const addMemberToGroup = mutation({
  args: {
    userId: v.id("users"),
    orgId: v.id("organizations"),
    groupId: v.id("groups"),
    groupRole: v.union(
      v.literal("member"),
      v.literal("group-manager"),
      v.literal("admin"),
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    const newGroupMemberId = await ctx.db.insert("groupMembers", {
      ...args,
    });
    const newGroupMemberDoc = await ctx.db.get(newGroupMemberId);
    await groupMembersAggregate.insert(ctx, newGroupMemberDoc!);
  },
});

export const removeMemberFromGroup = mutation({
  args: {
    groupId: v.id("groups"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    const membership = await ctx.db
      .query("groupMembers")
      .withIndex("by_groupId_and_userId", (q) =>
        q.eq("groupId", args.groupId).eq("userId", args.userId),
      )
      .unique();
    if (membership) {
      await ctx.db.delete(membership._id);
      await groupMembersAggregate.delete(ctx, membership);
    }
  },
});

export const getGroupMembership = query({
  args: {
    groupId: v.id("groups"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    const membership = await ctx.db
      .query("groupMembers")
      .withIndex("by_groupId_and_userId", (q) =>
        q.eq("groupId", args.groupId).eq("userId", args.userId),
      )
      .unique();
    if (membership) {
      return true;
    } else {
      return false;
    }
  },
});

export const changeMemberRole = mutation({
  args: {
    groupMemberId: v.id("groupMembers"),
    groupRole: v.union(
      v.literal("member"),
      v.literal("group-manager"),
      v.literal("admin"),
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    const oldDoc = await ctx.db.get(args.groupMemberId);
    await ctx.db.patch(args.groupMemberId, {
      groupRole: args.groupRole,
    });
    const newDoc = await ctx.db.get(args.groupMemberId);
    await groupMembersAggregate.replace(ctx, oldDoc!, newDoc!);
  },
});

export const getGroupsOfUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const usersGroups = await ctx.db
      .query("groupMembers")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const groupsInfo = await Promise.all(
      usersGroups.map(async (uGroup) => {
        const groupDoc = await ctx.db.get(uGroup.groupId);
        if (groupDoc) {
          return {
            groupId: uGroup.groupId,
            groupName: groupDoc.title,
          };
        }
      }),
    );

    return groupsInfo;
  },
});
