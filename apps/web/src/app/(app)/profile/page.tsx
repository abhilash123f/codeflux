import { ProfilePageClient } from "@/components/app/profile-page-client";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return <ProfilePageClient user={user} />;
}
