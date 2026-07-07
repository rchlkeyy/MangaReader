import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  getProfileByUsername,
  getFollowCounts,
  getCommentCount,
  isFollowing,
  getFollowersList,
  getFollowingList,
} from "@/actions/social";
import { getUserComments } from "@/actions/comments";
import { FollowButton } from "@/components/social/follow-button";
import { ProfileTabs } from "@/components/social/profile-tabs";
import { UserCircle, Users, MessageSquare, Calendar, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isOwnProfile = user?.id === profile.id;

  const [{ followers_count, following_count }, commentCount, following, followers, followingList, userComments] =
    await Promise.all([
      getFollowCounts(profile.id),
      getCommentCount(profile.id),
      user ? isFollowing(profile.id) : false,
      getFollowersList(profile.id),
      getFollowingList(profile.id),
      getUserComments(profile.id),
    ]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="glass rounded-lg p-6">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          {profile.avatar_url ? (
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full ring-2 ring-border">
              <Image src={profile.avatar_url} alt={profile.username} fill className="object-cover" />
            </div>
          ) : (
            <UserCircle size={96} className="shrink-0 text-muted-foreground" />
          )}

          <div className="flex-1">
            <h1 className="flex items-center justify-center gap-2 text-xl font-bold sm:justify-start">
              {profile.display_name ?? profile.username}
              {profile.role === "admin" && (
                <span className="flex items-center gap-0.5 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                  <ShieldCheck size={12} /> Admin
                </span>
              )}
            </h1>
            {!profile.display_name && <p className="text-sm text-muted-foreground">@{profile.username}</p>}
            {profile.bio && <p className="mt-2 text-sm">{profile.bio}</p>}

            <div className="mt-3 flex flex-wrap justify-center gap-4 text-sm text-muted-foreground sm:justify-start">
              <span className="flex items-center gap-1">
                <Users size={14} /> {followers_count} pengikut · {following_count} mengikuti
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare size={14} /> {commentCount} komentar
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={14} /> Bergabung {format(new Date(profile.created_at), "MMMM yyyy", { locale: idLocale })}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            {isOwnProfile ? (
              <Link
                href="/settings/profile"
                className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                Edit Profil
              </Link>
            ) : user ? (
              <FollowButton targetProfileId={profile.id} initialFollowing={following} />
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <ProfileTabs followers={followers} following={followingList} comments={userComments} />
      </div>
    </div>
  );
}
