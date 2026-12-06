import Experience from "../../Experience";
import { ThreatLesson } from "../../components/VisualLearning";

export const metadata = { title: "Digital impersonation | AI impersonation and cybercrime" };

export default function Page() {
  return <Experience page="threats" lesson="digital-impersonation"><ThreatLesson topic="digital-impersonation" /></Experience>;
}
