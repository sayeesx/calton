import { getCurrentUser } from "@/lib/auth";
import { NavbarClient } from "./navbar-client";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <NavbarClient
      user={
        user
          ? {
              primaryRole: user.primaryRole,
              fullName: user.fullName,
            }
          : null
      }
    />
  );
}
