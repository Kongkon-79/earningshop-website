import { cache } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { createAuthOptions } from "./auth";
<<<<<<< HEAD
import { getOrderTokenBalance } from "./backend-orders";
=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
import { getAccountProfile } from "./backend-profile";

export const getDashboardUser = cache(async () => {
  const session = await getServerSession(createAuthOptions());
  if (!session?.user?.accessToken) {
    redirect("/login?callbackUrl=%2Fuser-dashboard");
  }
  return session.user;
});

<<<<<<< HEAD
export const getDashboardTokenBalance = cache(async () => {
  const user = await getDashboardUser();
  return user.role === "user" ? getOrderTokenBalance(user.accessToken) : null;
});

=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
export const getDashboardProfile = cache(async () => {
  const user = await getDashboardUser();
  const profile = await getAccountProfile(user.accessToken);
  return profile?.id === user.id ? profile : null;
});
