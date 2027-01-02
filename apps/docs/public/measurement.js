const assistants = {
  chatgpt: ["chatgpt.com", "chat.openai.com"],
  claude: ["claude.ai"],
  perplexity: ["perplexity.ai"],
  gemini: ["gemini.google.com"],
  copilot: ["copilot.microsoft.com"],
};

function assistantHost(host) {
  return Object.keys(assistants).find((name) =>
    assistants[name].some(
      (domain) => host === domain || host?.endsWith("." + domain),
    ),
  );
}

function assistantTag(value) {
  const tag = value?.trim().toLowerCase();
  if (tag === "openai") return "chatgpt";
  return Object.hasOwn(assistants, tag) ? tag : assistantHost(tag);
}

const sessionKey = "brandtree-referral";
const timeout = 30 * 60 * 1000;
let source;
let lastActivity = 0;
try {
  const saved = JSON.parse(sessionStorage.getItem(sessionKey));
  source = assistantTag(saved?.source);
  lastActivity = saved?.time ?? 0;
} catch {
  // Storage can be disabled. Attribution still works within this document.
}

function capture(event) {
  const time = Date.now();
  if (time - lastActivity > timeout) source = undefined;
  lastActivity = time;
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify({ source, time }));
  } catch {
    // Storage is optional.
  }
  window.posthog?.capture(event, {
    page: location.pathname.replace(/\/$/, "") || "/",
    ai_source: source ?? "unattributed",
  });
}

function visit(referrer) {
  const tag = new URLSearchParams(location.search).get("utm_source");
  if (tag || (referrer && referrer.origin !== location.origin)) {
    source = assistantTag(tag) ?? assistantHost(referrer?.hostname);
    lastActivity = Date.now();
  }
  capture("brandtree_visit");
}

visit(document.referrer ? new URL(document.referrer) : null);
document.addEventListener("astro:after-swap", () => visit(null));

document.addEventListener("click", (event) => {
  if (event.target.closest("a[data-booking]"))
    capture("handoff_booking_clicked");
});

// Blume changes the accessible label only after a successful clipboard write.
// Its tab strip has one shared button for all the package managers.
new MutationObserver((changes) => {
  if (!/^\/docs\/quickstart\/?$/.test(location.pathname)) return;
  for (const { target } of changes) {
    if (
      !target.matches("[data-blume-copy]") ||
      target.getAttribute("aria-label") !== document.body.dataset.i18nCopied
    )
      continue;
    const block =
      target.closest("pre") ??
      target
        .closest("blume-tabs")
        ?.querySelector("[data-blume-tab-content] > :not(.hidden)");
    if (
      /^(pnpm dlx|npx|bunx) brandtree init\b/.test(
        block?.querySelector("code")?.textContent?.trim(),
      )
    ) {
      capture("install_command_copied");
    }
  }
}).observe(document, { subtree: true, attributeFilter: ["aria-label"] });
