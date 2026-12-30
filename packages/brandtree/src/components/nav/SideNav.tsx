"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "../ui/sidebar";
import { cn } from "../../lib/utils";
import ThemeToggle from "../theme-toggle";
import type { BrandConfig } from "../../brand/schema";
import type { UIStrings } from "../../core/i18n-ui";
import type { LocaleSwitchOption } from "../../core/types";

interface SideNavBrand {
  meta: Pick<
    BrandConfig["meta"],
    "name" | "documentTitle" | "year" | "version"
  >;
  logotype: BrandConfig["logo"]["logotype"];
}

interface SideNavUi {
  brand: Pick<UIStrings["brand"], "version">;
  languageSwitcher: UIStrings["languageSwitcher"];
  nav: UIStrings["nav"];
  theme: UIStrings["theme"];
}

interface Props {
  className?: string;
  brand: SideNavBrand;
  ui: SideNavUi;
  dir: "ltr" | "rtl";
  localeSwitch: LocaleSwitchOption[];
  navigationRoot: string;
  triggerColors: { background: string; color: string };
  children: ReactNode;
  content?: ReactNode;
}

function BrandLogo({
  artwork,
  brandName,
}: {
  artwork: SideNavBrand["logotype"];
  brandName: string;
}) {
  const alt = artwork.altText ?? `${brandName} logotype`;

  return (
    <span data-slot="sidebar-logo">
      <img
        data-slot="sidebar-logo-image"
        data-theme-art="light"
        className="block h-6 w-auto dark:hidden"
        src={artwork.onLight}
        alt={alt}
        width="1200"
        height={Math.round(1200 / artwork.aspect)}
      />
      <img
        data-slot="sidebar-logo-image"
        data-theme-art="dark"
        className="hidden h-6 w-auto dark:block"
        src={artwork.onDark}
        alt=""
        aria-hidden="true"
        width="1200"
        height={Math.round(1200 / artwork.aspect)}
      />
    </span>
  );
}

export default function SideNav({
  className,
  brand,
  ui,
  dir,
  localeSwitch,
  navigationRoot,
  triggerColors,
  children,
  content,
}: Props) {
  return (
    <SidebarProvider className="min-w-0" defaultOpen>
      <Sidebar
        side={dir === "rtl" ? "right" : "left"}
        labels={ui.nav}
        className={cn("h-full", className)}>
        <SidebarHeader>
          <div className="flex items-center justify-between ps-2 pt-2">
            <a
              data-slot="sidebar-brand"
              href={navigationRoot}
              aria-label={`${brand.meta.name} ${brand.meta.documentTitle}`}>
              <BrandLogo artwork={brand.logotype} brandName={brand.meta.name} />
            </a>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="text-muted-foreground text-(length:--text-body) font-medium">
              {ui.nav.contents}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <nav data-slot="sidebar-navigation" aria-label={ui.nav.sections}>
                {children}
              </nav>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="gap-[var(--space-m)] p-[var(--space-m)]">
          <ThemeToggle labels={ui.theme} />
          <nav
            data-slot="sidebar-locale-switcher"
            className="flex items-center gap-2 text-[length:var(--text-caption)]"
            aria-label={ui.languageSwitcher.label}>
            {localeSwitch.map((candidate, index) => (
              <Fragment key={candidate.code}>
                {index > 0 && <span aria-hidden="true">/</span>}
                <a
                  data-slot="sidebar-locale-link"
                  href={candidate.href}
                  lang={candidate.code}
                  className="underline-offset-4 hover:underline focus-visible:underline aria-[current=page]:underline"
                  aria-current={candidate.isCurrent ? "page" : undefined}
                  data-fallback={candidate.isFallback ? "true" : undefined}
                  dir={candidate.dir}>
                  {candidate.label}
                </a>
              </Fragment>
            ))}
          </nav>
          <p
            data-slot="sidebar-meta"
            className="text-[length:var(--text-caption)] leading-[var(--text-caption--line-height)] tracking-[var(--text-caption--letter-spacing)] text-[var(--muted-foreground)]">
            {brand.meta.name} © {brand.meta.year}
            <br />
            {ui.brand.version} {brand.meta.version}
          </p>
        </SidebarFooter>
      </Sidebar>

      <div
        className="relative min-w-0 flex-1"
        data-page-shell
        style={
          {
            "--trigger-background": triggerColors.background,
            "--trigger-foreground": triggerColors.color,
          } as CSSProperties
        }>
        <SidebarTrigger
          label={ui.nav.toggleSidebar}
          className="absolute inset-s-(--page-gutter) top-(--space-m) z-30 rounded-full border-(--trigger-foreground) text-(color:--trigger-foreground) hover:bg-(--trigger-foreground) hover:text-(color:--trigger-background) focus-visible:border-(--trigger-foreground) focus-visible:ring-(color:--trigger-foreground)"
          variant="outline"
          size="icon"
        />
        {content}
      </div>
    </SidebarProvider>
  );
}
