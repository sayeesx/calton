import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register Business",
  description: "Create a supplier or international buyer account to trade spices, coconut products, and cashew kernels.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const defaultRole = params.role === "buyer" ? "buyer" : "supplier";

  return (
    <div className="min-h-screen bg-black text-white py-12">
      <div className="container-page">
        <div className="mx-auto max-w-xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Register your agricultural business</CardTitle>
              <CardDescription>
                Company documents remain unverified until reviewed by a platform administrator.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RegisterForm defaultRole={defaultRole} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
