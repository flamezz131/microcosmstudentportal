import { useEffect, useState } from "react";
import { Avatar } from "@/components/common/Avatar";
import { cn } from "@/lib/utils";
import { getBlob } from "../api";

const sizes = { sm: "size-10", md: "size-14", lg: "size-20", xl: "size-32" };
const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** A person's photo, or their initials when there is none. Photos need the viewer's sign-in, so they are fetched, not linked. */
export function PersonAvatar({ id, name, photoId, size = "sm", className }: { id: string; name: string; photoId?: string | null; size?: keyof typeof sizes; className?: string }) {
  const [photo, setPhoto] = useState<{ key: string; url: string } | null>(null);
  const key = photoId ? `${id}:${photoId}` : "";

  useEffect(() => {
    if (!key) return;
    let url = "";
    let active = true;
    getBlob(`/people/${id}/photo`).then(
      (blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        setPhoto({ key, url });
      },
      () => undefined, // keep the initials
    );
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, key]);

  if (photo && key && photo.key === key) return <img src={photo.url} alt="" className={cn("shrink-0 rounded-full object-cover", sizes[size], className)} />;
  return <Avatar initials={initials(name)} hue={226} size={size} className={className} />;
}
