"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getProfileByUsername(username: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (error) return null;
  return data;
}

export async function getFollowCounts(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_follow_counts", { profile_id: profileId });
  if (error || !data?.[0]) return { followers_count: 0, following_count: 0 };
  return data[0];
}

export async function getCommentCount(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_comment_count", { profile_id: profileId });
  if (error) return 0;
  return data ?? 0;
}

export async function isFollowing(targetProfileId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from("follows")
    .select("id")
    .eq("follower_id", user.id)
    .eq("following_id", targetProfileId)
    .maybeSingle();

  return !!data;
}

export async function toggleFollow(targetProfileId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Kamu harus login untuk follow pengguna lain");
  if (user.id === targetProfileId) throw new Error("Tidak bisa follow diri sendiri");

  const { data: existing } = await supabase
    .from("follows")
    .select("id")
    .eq("follower_id", user.id)
    .eq("following_id", targetProfileId)
    .maybeSingle();

  if (existing) {
    await supabase.from("follows").delete().eq("id", existing.id);
    revalidatePath("/profile/[username]", "page");
    return { following: false };
  } else {
    await supabase.from("follows").insert({ follower_id: user.id, following_id: targetProfileId });
    revalidatePath("/profile/[username]", "page");
    return { following: true };
  }
}

export async function getFollowersList(profileId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("follows")
    .select("follower:profiles!follows_follower_id_fkey(*)")
    .eq("following_id", profileId);

  return data?.map((d: any) => d.follower) ?? [];
}

export async function getFollowingList(profileId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("follows")
    .select("following:profiles!follows_following_id_fkey(*)")
    .eq("follower_id", profileId);

  return data?.map((d: any) => d.following) ?? [];
}

export async function updateOwnProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const displayName = formData.get("displayName") as string;
  const bio = formData.get("bio") as string;

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName || null,
      bio: bio || null,
    })
    .eq("id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/settings/profile");
  revalidatePath("/profile/[username]", "page");
}

export async function updateOwnAvatar(file: File) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const admin = createAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  const path = `${user.id}/avatar.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: upErr } = await admin.storage.from("avatars").upload(path, buffer, {
    contentType: file.type,
    upsert: true,
  });
  if (upErr) throw new Error(upErr.message);

  const { data: pub } = admin.storage.from("avatars").getPublicUrl(path);
  const url = `${pub.publicUrl}?v=${Date.now()}`;

  const { error } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/settings/profile");
  revalidatePath("/profile/[username]", "page");
  return url;
}
