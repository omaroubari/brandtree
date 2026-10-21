import data from "../generated/video.json";
import type { VideoProject } from "./types";

// Only the composition registration imports generated data; children receive props.
export const videoProject: VideoProject = data;
export const presentationBrand = videoProject.brands[videoProject.presentation];
