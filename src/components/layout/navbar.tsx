import { getCurrentUser } from "@/lib/auth";
import { NavbarClient } from "./navbar-client";

export async function Navbar() {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch (err) {
    if (
      err instanceof Error &&
      "digest" in err &&
      (err as { digest?: string }).digest === "DYNAMIC_SERVER_USAGE"
    ) {
      throw err;
    }
    console.error("Navbar getCurrentUser failed:", err);
  }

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
