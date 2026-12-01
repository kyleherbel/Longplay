import transcript from "./cut_transcript.json";
import { makeTimeline, Transcript } from "../../lib/timeline";
import { registerFootage } from "../../components/builds";
import { FOOTAGE } from "./footage";

registerFootage(FOOTAGE);
import { scene1 } from "./scene1";
import { scene2 } from "./scene2";
import { scene3 } from "./scene3";
import { scene4 } from "./scene4";
import { scene5 } from "./scene5";
import { scene6 } from "./scene6";
import { scene7 } from "./scene7";

export const T = makeTimeline(transcript as Transcript);
export const video01 = {
  id: "video01",
  aroll: "video01/aroll_master.mp4",
  duration: T.duration,
  beats: [...scene1(T), ...scene2(T), ...scene3(T), ...scene4(T), ...scene5(T), ...scene6(T), ...scene7(T)],
  joints: T.joints,
  punchFrom: T.at("on an independent leaderboard"), // auto punch-ins start after the hook
  face: { x: 0.49, y: 0.27 }, // presenter's head (fraction of the frame): zoom anchor + where pop-ins sit
};
