import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { companies, verificationDocuments, auditLogs } from "@/db/schema";
import { getCurrentUser, toRlsActor } from "@/lib/auth";
import { AdminConsole } from "@/components/dashboard/admin-console";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.primaryRole !== "admin") redirect("/");

  const data = await withRlsContext(toRlsActor(user), async (tx) => {
    const comps = await tx.select().from(companies).orderBy(desc(companies.updatedAt)).limit(100);
    const docs = await tx.select().from(verificationDocuments);
    const docCounts = new Map<string, number>();
    for (const d of docs) {
      docCounts.set(d.companyId, (docCounts.get(d.companyId) || 0) + 1);
    }
    const logs = await tx.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50);

    return {
      companies: comps.map((c) => ({
        id: c.id,
        name: c.name,
        companyRole: c.companyRole,
        countryCode: c.countryCode,
        verificationStatus: c.verificationStatus,
        isPublic: c.isPublic,
        isSample: c.isSample,
        documentsCount: docCounts.get(c.id) || 0,
      })),
      auditLogs: logs.map((l) => ({
        id: l.id,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  });

  return (
    <div className="container-page py-8">
      <AdminConsole companies={data.companies} auditLogs={data.auditLogs} />
    </div>
  );
}
