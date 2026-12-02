import ParticipantPortal from "@/components/ParticipantPortal";
import SiteHeader from "@/components/SiteHeader";

export const metadata = {
  title: "Participant workspace | Techsiege 2026",
  description: "Choose a Hackathon problem statement and prepare your project evaluation brief.",
};

export default function ParticipantPage() {
  return <div className="detail-shell"><SiteHeader /><ParticipantPortal /></div>;
}
