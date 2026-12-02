import ParticipantPasswordReset from "@/components/ParticipantPasswordReset";
import SiteHeader from "@/components/SiteHeader";

export const metadata = {
  title: "Reset participant password | Techsiege 2026",
  description: "Set a new password for the TechSiege Hackathon participant workspace.",
};

export default async function ParticipantPasswordResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return <div className="detail-shell"><SiteHeader /><ParticipantPasswordReset token={token} /></div>;
}
