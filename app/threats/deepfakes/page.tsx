import Experience from "../../Experience";
import { ThreatLesson } from "../../components/VisualLearning";

export const metadata = { title: "Deepfakes | AI impersonation and cybercrime" };

export default function Page() {
  return <Experience page="threats" lesson="deepfakes"><ThreatLesson topic="deepfakes" /></Experience>;
}
