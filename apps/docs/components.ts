import { defineComponents } from "blume";
import ComponentPreview from "./components/docs/ComponentPreview.astro";
import Sidebar from "./components/docs/Sidebar.astro";

export default defineComponents({
  layout: { Sidebar },
  mdx: { ComponentPreview },
});
