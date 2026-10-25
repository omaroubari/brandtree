import { Composition, Folder, Still } from "remotion";
import { presentationBrand, videoProject } from "./brand/project";
import { Opener } from "./compositions/references/Opener";
import { DefineFrame } from "./compositions/references/DefineFrame";
import { DetailFrame } from "./compositions/references/DetailFrame";
import { Teaser } from "./compositions/teaser/Teaser";
import type { VideoBrand, VideoProject } from "./brand/types";

// Composition boundaries supply generated defaults. The scene components keep
// required props, and Studio never writes a copy of client data into this file.
function TeaserComposition({
  project = videoProject,
}: {
  project?: VideoProject;
}) {
  return <Teaser project={project} />;
}
function OpenerComposition({
  brand = presentationBrand,
}: {
  brand?: VideoBrand;
}) {
  return <Opener brand={brand} />;
}
function DefineComposition({
  brand = presentationBrand,
}: {
  brand?: VideoBrand;
}) {
  return <DefineFrame brand={brand} />;
}
function DetailsComposition({
  brand = presentationBrand,
}: {
  brand?: VideoBrand;
}) {
  return <DetailFrame brand={brand} />;
}

export function Root() {
  return (
    <>
      <Folder name="Films">
        <Composition
          id="Teaser"
          component={TeaserComposition}
          width={1920}
          height={1080}
          fps={30}
          durationInFrames={1599}
          defaultProps={{}}
        />
      </Folder>
      <Folder name="Creative-References">
        <Composition
          id="BrandtreeOpener"
          component={OpenerComposition}
          width={1920}
          height={1080}
          fps={30}
          durationInFrames={150}
          defaultProps={{}}
        />
        <Still
          id="DefineStyleFrame"
          component={DefineComposition}
          width={1920}
          height={1080}
          defaultProps={{}}
        />
        <Still
          id="DetailsStyleFrame"
          component={DetailsComposition}
          width={1920}
          height={1080}
          defaultProps={{}}
        />
      </Folder>
    </>
  );
}
