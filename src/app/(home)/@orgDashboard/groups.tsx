"use client";

import { useOrganization } from "@clerk/nextjs";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  EllipsisVertical,
  LoaderCircle,
  Plus,
  Search,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDeferredValue, useState } from "react";
import { Label } from "@/components/ui/label";
import GroupCard from "@/components/enterprise/group-card";
import { useTranslations } from "next-intl";
import { Id } from "../../../../convex/_generated/dataModel";

export default function OrganizationGroups({
  isAdmin,
  currentUserId,
}: {
  isAdmin: boolean;
  currentUserId: Id<"users">;
}) {
  const t = useTranslations("dashboard.organization");
  const { organization } = useOrganization();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);

  const [newGroup, setNewGroup] = useState({
    title: "",
    loading: false,
  });
  const [newGroupModal, setNewGroupModal] = useState(false);

  const {
    results: groups,
    status,
    loadMore,
    isLoading,
  } = usePaginatedQuery(
    api.groups.getAllOrgGroups,
    organization ? { orgClerkId: organization?.id as string } : "skip",
    { initialNumItems: 10 },
  );

  const {
    results: searchedGroups,
    status: searchStatus,
    loadMore: searchLoadMore,
    isLoading: searchIsLoading,
  } = usePaginatedQuery(
    api.groups.searchOrgGroups,
    { orgClerkId: organization?.id as string, orgTitle: deferredSearch },
    { initialNumItems: 10 },
  );

  const createNewGroup = useMutation(api.groups.createNewGroup);
  const groupsOfUser = useQuery(api.groupMembers.getGroupsOfUser, {
    userId: currentUserId,
  });

  const handleNewGroup = () => {
    if (newGroup.title === "" || newGroup.title.trim() === "") return;
    setNewGroup((prev) => ({ ...prev, loading: true }));
    createNewGroup({
      groupTitle: newGroup.title,
      orgClerkId: organization?.id as string,
    });
    setNewGroup({ title: "", loading: false });
    setNewGroupModal(false);
  };
  return (
    <section className="w-full py-4">
      <div className="w-full flex flex-row items-center justify-between space-x-6">
        <div className="flex-1 relative">
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-full bg-white"
            placeholder={t("groups.searchInput")}
          />
          <Search
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400"
            size={20}
          />
        </div>
        {isAdmin && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant={"ghost"} size="icon" className="rounded-full">
                <EllipsisVertical />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="p-1.5">
              <Dialog open={newGroupModal} onOpenChange={setNewGroupModal}>
                <DialogTrigger asChild>
                  <Button className="w-full justify-start" variant={"ghost"}>
                    <Plus /> {t("groups.newGroup.trigger")}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {t("groups.newGroup.modal.title")}
                    </DialogTitle>
                  </DialogHeader>
                  <div className="grid w-full items-center gap-3">
                    <Label htmlFor="newGroup" className="font-normal">
                      {t("groups.newGroup.modal.label")}
                    </Label>
                    <Input
                      type="text"
                      value={newGroup.title}
                      onChange={(e) =>
                        setNewGroup((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      id="newGroup"
                      placeholder={t("groups.newGroup.modal.placeholder")}
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleNewGroup}
                      disabled={
                        newGroup.loading || newGroup.title.trim() === ""
                      }
                    >
                      {newGroup.loading ? (
                        <LoaderCircle className="animate-spin" />
                      ) : (
                        t("groups.newGroup.modal.button")
                      )}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
        {deferredSearch
          ? searchedGroups.map((sGroup) => (
              <GroupCard
                key={sGroup._id}
                group={sGroup}
                isAdmin={isAdmin}
                isMember={groupsOfUser?.some((g) => g?.groupId === sGroup._id)}
              />
            ))
          : groups.map((group) => (
              <GroupCard
                key={group._id}
                group={group}
                isAdmin={isAdmin}
                isMember={groupsOfUser?.some((g) => g?.groupId === group._id)}
              />
            ))}
      </div>
      {!deferredSearch && status === "CanLoadMore" && (
        <Button
          disabled={isLoading}
          className="mx-auto mt-6"
          variant={"ghost"}
          onClick={() => loadMore(10)}
        >
          Daha çox <ChevronDown />
        </Button>
      )}
      {deferredSearch && searchStatus === "CanLoadMore" && (
        <Button
          disabled={searchIsLoading}
          className="mx-auto mt-6"
          variant={"ghost"}
          onClick={() => searchLoadMore(10)}
        >
          Daha çox <ChevronDown />
        </Button>
      )}
    </section>
  );
}
