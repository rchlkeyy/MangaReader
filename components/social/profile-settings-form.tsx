"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { updateOwnProfile, updateOwnAvatar } from "@/actions/social";
import type { Profile } from "@/types/database";
import { CheckCircle2, UserCircle } from "lucide-react";

export function ProfileSettingsForm({ profile }: { profile: Profile }) {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(profile.avatar_url);

  return (
    <div className="space-y-6">
      <div className="glass rounded-lg p-4">
        <label className="mb-2 block text-sm text-muted-foreground">Foto Profil</label>
        <div className="flex items-center gap-4">
          {avatarPreview ? (
            <div className="relative h-20 w-20 overflow-hidden rounded-full ring-2 ring-border">
              <Image src={avatarPreview} alt="avatar" fill className="object-cover" />
            </div>
          ) : (
            <UserCircle size={80} className="text-muted-foreground" />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setAvatarPreview(URL.createObjectURL(file));
              startTransition(async () => {
                await updateOwnAvatar(file);
              });
            }}
            className="text-sm"
          />
        </div>
      </div>

      <form
        action={(formData) =>
          startTransition(async () => {
            await updateOwnProfile(formData);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          })
        }
        className="glass space-y-4 rounded-lg p-4"
      >
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Username</label>
          <input
            disabled
            value={profile.username}
            className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-muted-foreground"
          />
          <p className="mt-1 text-xs text-muted-foreground">Username tidak bisa diubah.</p>
        </div>

        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Nama Tampilan</label>
          <input
            name="displayName"
            defaultValue={profile.display_name ?? ""}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Bio</label>
          <textarea
            name="bio"
            defaultValue={profile.bio ?? ""}
            rows={3}
            maxLength={200}
            className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="flex items-center gap-2 rounded-md bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {saved && <CheckCircle2 size={16} />}
            {saved ? "Tersimpan" : "Simpan Perubahan"}
          </button>
          <Link href={`/profile/${profile.username}`} className="text-sm text-muted-foreground">
            Lihat profil publik →
          </Link>
        </div>
      </form>
    </div>
  );
}
