"use client";

import { useOrganization } from "@clerk/nextjs";
import { OrganizationCustomRoleKey } from "@clerk/types";
import { usePaginatedQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  EllipsisVertical,
  LoaderCircle,
  Search,
  UserPlus,
} from "lucide-react";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import OrgMemberCard from "@/components/enterprise/org-member-card";

export default function OrganizationMembers({ isAdmin }: { isAdmin: boolean }) {
  const t = useTranslations("dashboard.organization.members");
  const { organization } = useOrganization();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const {
    results: members,
    status,
    loadMore,
    isLoading,
  } = usePaginatedQuery(
    api.groupMembers.getOrgMembers,
    { orgClerkId: organization?.id as string },
    { initialNumItems: 10 },
  );

  const {
    results: searchedMembers,
    status: searchStatus,
    loadMore: searchLoadMore,
    isLoading: searchIsLoading,
  } = usePaginatedQuery(
    api.groupMembers.searchOrgMembers,
    { orgClerkId: organization?.id as string, memberName: deferredSearch },
    { initialNumItems: 10 },
  );

  const [inviteMember, setInviteMember] = useState({
    email: "",
    loading: false,
  });
  const [inviteMemberModal, setInviteMemberModal] = useState(false);
  const handleMemberInvite = async () => {
    setInviteMember((prev) => ({ ...prev, loading: true }));
    await organization?.inviteMember({
      emailAddress: inviteMember.email,
      role: "org:member" as OrganizationCustomRoleKey,
    });
    setInviteMember({ email: "", loading: false });
    setInviteMemberModal(false);
    toast.success(t("newMember.invitationSent"));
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
            placeholder={t("searchInput")}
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
              <Dialog
                open={inviteMemberModal}
                onOpenChange={setInviteMemberModal}
              >
                <DialogTrigger asChild>
                  <Button className="w-full justify-start" variant={"ghost"}>
                    <UserPlus /> {t("newMember.trigger")}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t("newMember.modal.title")}</DialogTitle>
                  </DialogHeader>
                  <div className="grid w-full items-center gap-3">
                    <Label htmlFor="newMember" className="font-normal">
                      {t("newMember.modal.label")}
                    </Label>
                    <Input
                      type="email"
                      value={inviteMember.email}
                      onChange={(e) =>
                        setInviteMember((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      id="newMember"
                      placeholder={t("newMember.modal.placeholder")}
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      disabled={
                        inviteMember.loading || inviteMember.email === ""
                      }
                      onClick={handleMemberInvite}
                    >
                      {inviteMember.loading ? (
                        <LoaderCircle className="animation-spin" />
                      ) : (
                        t("newMember.modal.button")
                      )}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div className="w-full grid grid-cols-1 gap-4 py-4">
        {deferredSearch
          ? searchedMembers.map((sMember) => (
              <OrgMemberCard
                key={sMember._id}
                isAdmin={isAdmin}
                member={sMember}
              />
            ))
          : members.map((member) => (
              <OrgMemberCard
                key={member._id}
                isAdmin={isAdmin}
                member={member}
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
          {t("more")} <ChevronDown />
        </Button>
      )}
      {deferredSearch && searchStatus === "CanLoadMore" && (
        <Button
          disabled={searchIsLoading}
          className="mx-auto mt-6"
          variant={"ghost"}
          onClick={() => searchLoadMore(10)}
        >
          {t("more")} <ChevronDown />
        </Button>
      )}
    </section>
  );
}
