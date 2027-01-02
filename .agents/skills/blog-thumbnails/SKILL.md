---
name: blog-thumbnails
description: Use when creating a Brandtree blog post, choosing, adding, replacing or removing its blog index thumbnail, or registering a new coded thumbnail illustration.
---

# Blog thumbnails

Work in `apps/docs/`. Find the target post in `blog/` by title or slug.
Read its frontmatter and opening paragraphs. The `thumbnail` field controls
the card on `/blog`. Keep post artwork and social previews independent.

## 1. Decide whether the card needs artwork

Follow the user's explicit choice. Otherwise, use the brief, supplied assets
and post topic to infer a choice for each post.

- **Existing post** — preserve its current choice, including an omitted field,
  during unrelated edits.
- **Supplied image** — use the image the user identifies for the card. If
  several files could fit, ask which one to use.
- **Coded illustration** — check `components/site/thumbnails/index.ts` and inspect
  the likely matches. Reuse one when it illustrates the post's main idea.
  For example, a guide to logo clear space fits `spacing`.
- **Text only** — omit the thumbnail when the user wants a plain card or a
  visual would add little, such as a short housekeeping announcement.

If the choice is unclear, ask one tailored question. For example, “Would you
like the existing type specimen, an image you supply, a new illustration, or
a text-only card?” Lead with the best fit and leave out irrelevant options.
If artwork is already requested, ask only about the unresolved choice.
Continue independent writing while waiting. Leave the field unchanged until
the choice is clear.

## 2. Apply the chosen option

Edit one `thumbnail` field in the post's YAML frontmatter. For guidance-only
requests, show the exact edit and where the artwork belongs.

### Supplied image

Reuse an existing public file or copy the supplied asset to
`public/blog/images/` under a descriptive filename. Use its public URL,
for example `thumbnail: /blog/images/studio.webp`. If the file is missing,
ask for the upload or its location. Check the actual image in the card's
center crop before accepting it.

### Registered illustration

Set the field to the exact registry key, for example `thumbnail: typography`.
Check the illustration itself when a name could be misleading. The palette
example highlights a specific blue, which may not fit a post about another
color.

### New coded illustration

When the user wants custom artwork, build a focused Astro component in
`components/site/thumbnails/`. Follow a neighboring example. Let
`components/site/BlogThumbnail.astro` own the frame and clipping. Fill that frame
and use `previews/colors.ts` for brand colors. Keep essential
information in the title or description because the artwork is decorative.

Add a dynamic import to the `thumbnails` object in `components/site/thumbnails/index.ts`,
for example `contrast: () => import("./Contrast.astro")`. Blume reads the
keys before Astro loads the components. The same entry enables validation
and rendering. Set `thumbnail: contrast` on the post and add the new option
to the Blog posts section of `README.md`.

### Text only

Omit or remove the entire field. Keep shared assets and registry entries
available to other posts.

## 3. Verify the result

After edits, run `pnpm check`, `pnpm --filter docs build` and
`pnpm --filter docs run doctor` from the repository root. Check each affected
card on `/blog` at narrow and wide widths in light and dark themes. Confirm
the link opens the intended post and the artwork fits or the text-only card
has no empty image strip. For file thumbnails, confirm the URL serves a
decodable image. A valid path can still point to a missing file.

Keep drafts unpublished. If a draft is absent from the index, use an isolated
preview or report what remains unverified. Tell the user which option each
post uses and flag any choice you inferred.
