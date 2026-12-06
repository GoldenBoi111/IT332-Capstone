import Experience from "../../Experience";
import { ThreatLesson } from "../../components/VisualLearning";

export const metadata = { title: "How voice cloning works | AI impersonation and cybercrime" };

export default function Page() {
  return <Experience page="threats" lesson="voice-cloning"><ThreatLesson topic="voice-cloning" /></Experience>;
}
