import { Composition } from "remotion";
import { Edit } from "./Edit";
import { Playground } from "./Playground";
import { Banner } from "./Banner";
import { PROJECTS } from "./projects/registry";
import "./theme";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    {/* One composition per Longplay project. Beats contain React elements (not
        serializable), so each composition closes over its project instead of props. */}
    {PROJECTS.map((p) => {
      const Comp: React.FC = () => <Edit beats={p.beats} aroll={p.aroll} joints={p.joints} punchFrom={p.punchFrom} />;
      return <Composition key={p.id} id={p.id} component={Comp} durationInFrames={Math.max(1, Math.ceil(p.duration * FPS))} fps={FPS} width={1920} height={1080} />;
    })}
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={FPS} width={1920} height={960} />
    <Composition id="Playground" component={Playground} durationInFrames={450} fps={FPS} width={1920} height={1080} />
  </>
);
