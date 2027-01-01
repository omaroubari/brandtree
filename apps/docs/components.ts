import { defineComponents } from "blume";
import ComponentPreview from "./components/docs/ComponentPreview.astro";
import Sidebar from "./components/docs/Sidebar.astro";
import Header from "./components/site/Header.astro";
import PageHeader from "./components/site/PageHeader.astro";

export default defineComponents({
  layout: { Header, Sidebar, PageHeader },
  mdx: { ComponentPreview },
});
