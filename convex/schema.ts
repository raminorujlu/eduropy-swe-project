// convex/schema.ts

import { defineSchema, defineTable } from "convex/server";
import { v, Infer } from "convex/values";

const MarginObject = v.optional(
  v.object({
    top: v.number(),
    bottom: v.number(),
  }),
);

const AlignType = v.optional(
  v.union(
    v.literal("start"),
    v.literal("center"),
    v.literal("end"),
    v.literal("stretch"),
  ),
);

export const BlockData = v.union(
  // Text Block
  v.object({
    type: v.literal("text"),
    content: v.string(), // Must be raw HTML, NOT base64 compressed
    align: AlignType,
    margin: MarginObject,
  }),

  // Image Block
  v.object({
    type: v.literal("image"),
    src: v.optional(v.union(v.id("_storage"), v.null())),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    align: AlignType, // <-- Updated
    borderRadius: v.optional(v.number()),
    margin: MarginObject,
  }),

  // Video Block
  v.object({
    type: v.literal("video"),
    src: v.optional(v.union(v.id("_storage"), v.null())),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    align: AlignType, // <-- Updated
    borderRadius: v.optional(v.number()),
    margin: MarginObject,
  }),

  // YouTube Block
  v.object({
    type: v.literal("youtube"),
    youtubeUrl: v.optional(v.string()),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    align: AlignType, // <-- Updated
    borderRadius: v.optional(v.number()),
    margin: MarginObject,
  }),

  // Code Block
  v.object({
    type: v.literal("code"),
    code: v.optional(v.string()),
    lang: v.optional(v.string()),
    theme: v.optional(v.string()),
    filename: v.optional(v.string()),
    fontSize: v.optional(v.number()),
    borderRadius: v.optional(v.number()),
    align: AlignType, // <-- Updated
    margin: MarginObject,
  }),

  // PDF Block
  v.object({
    type: v.literal("pdf"),
    src: v.optional(v.string()),
    srcType: v.optional(v.union(v.literal("file"), v.literal("link"))),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    scale: v.optional(v.number()),
    align: AlignType, // <-- Updated
    downloadable: v.optional(v.boolean()),
    margin: MarginObject,
  }),

  // Quiz Block
  v.object({
    type: v.literal("quiz"),
    question: v.optional(v.string()),
    options: v.optional(
      v.array(
        v.object({
          id: v.string(), // Matches your uuidv4() implementation
          optionTitle: v.string(),
          correct: v.boolean(),
        }),
      ),
    ),
    align: AlignType, // <-- Updated
    margin: MarginObject,
  }),

  // Two Columns Block
  v.object({
    type: v.literal("two-columns"),
    columns: v.optional(v.array(v.any())),
    margin: MarginObject,
    align: AlignType, // <-- Updated
  }),

  // Three Columns Block
  v.object({
    type: v.literal("three-columns"),
    columns: v.optional(v.array(v.any())),
    margin: MarginObject,
    align: AlignType, // <-- Updated
  }),
);

export type BlockDataType = Infer<typeof BlockData>;

export default defineSchema({
  courses: defineTable({
    title: v.string(),
    slug: v.string(),
    description: v.string(),
    format: v.optional(v.union(v.literal("pages"), v.literal("slides"))),
    numberOfEnrolledStudents: v.number(),
    authorId: v.id("users"),
    organizationId: v.optional(v.id("organizations")),
    authorName: v.string(),
    publishedDate: v.optional(v.number()),
    price: v.number(),
    rating: v.optional(v.number()),
    pages: v.array(
      v.object({
        pageId: v.id("pages"),
        pageOrder: v.number(),
        pageTitle: v.string(),
      }),
    ),
    thumbnail: v.optional(v.id("_storage")), // URL of the thumbnail image
    status: v.union(
      v.literal("draft"),
      v.literal("published"),
      v.literal("hidden"),
    ),
    deadlineDate: v.optional(v.string()),
  })
    .index("by_author", ["authorId"])
    .index("by_author_and_orgId", ["authorId", "organizationId"])
    .index("by_slug", ["slug"])
    .index("by_status_and_org", ["status", "organizationId"])
    .index("by_price", ["price"])
    .index("by_organization", ["organizationId"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["authorId", "publishedDate", "price", "organizationId"],
    }),

  pages: defineTable({
    courseId: v.id("courses"),
    blocks: v.array(
      v.object({
        id: v.string(), // A unique ID for React rendering (uuid)
        data: BlockData,
      }),
    ),
    pageMedia: v.array(v.id("_storage")),
  }).index("by_courseId", ["courseId"]),

  users: defineTable({
    fullname: v.string(),
    email: v.string(),
    clerkId: v.string(),
    bio: v.optional(v.string()),
    plan: v.optional(
      v.union(v.literal("free"), v.literal("pro"), v.literal("premium")),
    ),
    organizationId: v.optional(v.id("organizations")),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_orgId", ["organizationId"])
    .searchIndex("search_member", {
      searchField: "fullname",
      filterFields: ["organizationId"],
    }),

  organizations: defineTable({
    title: v.string(),
    slug: v.string(),
    logo: v.optional(v.id("_storage")),
    admins: v.array(v.id("users")),
    clerkId: v.string(),
  }).index("by_clerkId", ["clerkId"]),

  groups: defineTable({
    orgId: v.id("organizations"),
    title: v.string(),
  })
    .index("by_orgId", ["orgId"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["orgId"],
    }),

  groupMembers: defineTable({
    userId: v.id("users"),
    orgId: v.id("organizations"),
    groupId: v.id("groups"),
    groupRole: v.union(
      v.literal("member"),
      v.literal("group-manager"),
      v.literal("admin"),
    ),
  })
    .index("by_orgId", ["orgId"])
    .index("by_groupId", ["groupId"])
    .index("by_userId", ["userId"])
    .index("by_groupId_and_userId", ["groupId", "userId"])
    .index("by_orgId_and_userId", ["orgId", "userId"]),

  courseAssignments: defineTable({
    courseId: v.id("courses"),
    orgId: v.id("organizations"),
    groupId: v.id("groups"),
  })
    .index("by_courseId", ["courseId"])
    .index("by_orgId", ["orgId"])
    .index("by_groupId", ["groupId"])
    .index("by_groupId_and_courseId", ["groupId", "courseId"])
    .index("by_orgId_and_courseId", ["orgId", "courseId"]),

  enrollments: defineTable({
    courseId: v.id("courses"),
    authorId: v.id("users"),
    enrollerId: v.id("users"),
  })
    .index("by_enrollerId", ["enrollerId"])
    .index("by_enrollerId_and_courseId", ["enrollerId", "courseId"])
    .index("by_courseId", ["courseId"]),

  payments: defineTable({
    authorId: v.id("users"),
    courseId: v.id("courses"),
    enrollerId: v.id("users"),
    price: v.number(),
    orderId: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("success"),
      v.literal("failed"),
    ),
  })
    .index("by_authorId", ["authorId"])
    .index("by_enrollerId", ["enrollerId"])
    .index("by_courseId", ["courseId"])
    .index("by_enrollerId_and_courseId", ["enrollerId", "courseId"])
    .index("by_enrollerId_and_courseId_and_status", [
      "enrollerId",
      "courseId",
      "status",
    ])
    .index("by_enrollerId_and_status", ["enrollerId", "status"])
    .index("by_orderId", ["orderId"]),

  progress: defineTable({
    userId: v.id("users"),
    courseId: v.id("courses"),
    organizationId: v.optional(v.id("organizations")),
    completedPages: v.array(v.id("pages")),
  })
    .index("by_user_course_org", ["userId", "courseId", "organizationId"])
    .index("by_org_course", ["organizationId", "courseId"])
    .index("by_user_org", ["userId", "organizationId"])
    .index("by_user_course", ["userId", "courseId"])
    .index("by_user", ["userId"]),

  resources: defineTable({
    organizationId: v.optional(v.id("organizations")),
    userId: v.id("users"),
    title: v.string(),
    size: v.number(),
    storageID: v.id("_storage"),
    type: v.union(
      v.literal("file"),
      v.literal("link"),
      v.literal("text"),
      v.literal("media"),
    ),
    contentType: v.optional(v.string()),
    externalUrl: v.optional(v.string()),
    externalId: v.optional(v.string()),
    textContent: v.optional(v.string()),
    // --- 6. Supermemory/AI State ---
    status: v.string(),
    supermemoryId: v.optional(v.string()),
  })
    .index("by_organization", ["organizationId"])
    .index("by_user", ["userId"]),
});
