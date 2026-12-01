import { Composition } from "remotion";
import { Edit } from "./Edit";
import { Playground } from "./Playground";
import { Banner } from "./Banner";
import { Thumbnail } from "./Thumbnail";
import { Showcase, SHOWCASE_DURATION } from "./Showcase";
import { PROJECTS } from "./projects/registry";
import "./theme";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    {/* One composition per Longplay project. Beats contain React elements (not
        serializable), so each composition closes over its project instead of props. */}
    {PROJECTS.map((p) => {
      const Comp: React.FC = () => <Edit beats={p.beats} aroll={p.aroll} joints={p.joints} punchFrom={p.punchFrom} face={p.face} />;
      return <Composition key={p.id} id={p.id} component={Comp} durationInFrames={Math.max(1, Math.ceil(p.duration * FPS))} fps={FPS} width={1920} height={1080} />;
    })}
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={FPS} width={1920} height={960} />
    <Composition id="Thumbnail" component={Thumbnail} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="Showcase" component={Showcase} durationInFrames={Math.ceil(SHOWCASE_DURATION * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Playground" component={Playground} durationInFrames={450} fps={FPS} width={1920} height={1080} />
  </>
);
