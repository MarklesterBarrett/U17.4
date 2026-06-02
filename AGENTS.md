# AGENTS.md

## Project

This repository is an Umbraco website built with server-rendered cshtml views and Tailwind CSS.

---

# Decision priority

When rules conflict, prioritise:

1. Accessibility
2. Simplicity
3. Deterministic rendering
4. Editor usability
5. Visual consistency
6. Developer convenience

---

# Core principles

- Prefer simple, readable, deterministic solutions over abstraction
- Default to server-rendered HTML with minimal JavaScript
- Do not introduce React, Vue, Alpine, or other client-side frameworks unless explicitly requested such as for extensions.
- Do not add dependencies unless clearly justified
- Preserve semantic, accessible HTML
- Mobile-first always
- Keep implementations maintainable for developers and predictable for content editors

---

# Umbraco guidelines

- Prefer straightforward document types and compositions over complex inheritance structures
- Prefer Block List over Block Grid unless a grid-based editorial experience is explicitly required
- Keep templates, partials, and view models focused and shallow
- Avoid deeply nested partial chains and unnecessary wrapper elements
- Avoid custom property editors unless explicitly required
- Prefer deterministic rendering over magic helpers or hidden conventions
- Keep content modelling explicit and editor-friendly
- Avoid introducing unnecessary abstraction layers in rendering pipelines

---

# Tailwind and CSS guidelines

## General

- Tailwind is the default styling approach
- Prefer utility classes for layout and styling
- Extract reusable classes only when:
  - a pattern repeats 3+ times
  - class strings become difficult to maintain
- Avoid near-duplicate utility patterns across templates
- Avoid custom CSS unless Tailwind or tokens cannot express the requirement clearly
- All custom CSS must consume existing tokens
- We will have an extension styles workbench that will create this Tailwind

## Reusable classes

- Reusable classes are single sources of truth
- Define once and reuse consistently
- Include interactive states (`hover`, `focus`, `active`) within reusable class definitions

## Consistency

- Avoid ad hoc variables and one-off styling patterns
- Keep styling decisions centralised and predictable
- Do not hardcode visual values inside components
- Prefer composition and reuse over duplication

### Component tokens

Component tokens compose semantic tokens for specific reusable UI patterns.

Component tokens must not define raw visual values.

# Responsive design

## Breakpoints

Mobile-first breakpoints:

- mobile: 320px+
- tablet: 768px+
- desktop: 1024px+

Responsive token objects should use:

```json
{
  "mobile": "",
  "tablet": "",
  "desktop": ""
}
```

Breakpoints must align with the Tailwind configuration.

---

# Accessibility

- All interactive controls must be keyboard accessible
- Maintain visible focus states
- Use semantic heading hierarchy
- Forms must include labels and validation messaging
- Do not rely solely on color to communicate meaning
- Preserve logical tab order
- Ensure sufficient contrast ratios
- Prefer native HTML behaviour before ARIA enhancements

---

# Performance and rendering

- Prefer server-side rendering over client-side rendering
- Avoid unnecessary hydration and runtime JavaScript
- Keep markup shallow and efficient
- Avoid unnecessary DOM complexity
- Optimise for maintainability before micro-optimisation
- Prefer predictable rendering over implicit behaviour

---

# Workflow expectations

For non-trivial work:

- Briefly explain the implementation approach before making changes
- Make the smallest sensible change
- Keep diffs reviewable
- Run relevant verification commands where available
- Summarise changed files and any notable follow-up risks

---

# Change boundaries

- Prefer incremental change over broad refactors
- Do not rename files or move folders unless necessary
- If requirements are ambiguous, choose the simplest implementation aligned with this document
- Preserve existing architectural direction unless explicitly asked to change it

---

# Theme Workbench - Project State

See the concise project state summary: [THEME_WORKBENCH.md](THEME_WORKBENCH.md)

Quick notes:
- Purpose: centralised design token management and build-time CSS generation for Site17.4.
- Architecture: server-rendered Umbraco + Tailwind, minimal client JS, token document store, CSS generator.
- Follow the repository guidelines when making changes to the workbench (accessibility, simplicity, deterministic rendering).

## Theme Workbench - Current Product Decisions

- Theme Workbench is an Umbraco backoffice extension for managing design tokens.
- Current scope is token authoring, relationships, live previews, import/export, and generated CSS publishing.
- It is not a Figma replacement.

### Token model

- Use a two-layer token architecture only:
  - Primitive tokens store raw values
  - Semantic tokens reference primitives
- Do not introduce component tokens into the Theme Workbench UX unless explicitly requested.
- Keep the token model DTCG-aligned where practical, but prefer editor clarity and deterministic implementation over abstract purity.

### List view

- Use a single unified token list for primitive and semantic tokens.
- Keep columns focused on:
  - Name
  - Value
  - Type
  - Used by
- Semantic tokens may be slightly indented in the Name column.
- Do not add primitive/semantic badges unless explicitly required.
- The Value column should contain preview plus value text.
- The Used by column should stay compact:
  - roundel only when used
  - empty when unused
  - no "Unused" label
- Row actions should stay hidden until hover/focus interaction.

### Relationships

- Use the term `Used by`.
- Relationships should be clickable and open related editing flows using Umbraco Infinite Editing patterns where possible.
- Child dialog saves should update parent dialog state predictably.

### Dialog structure

- Keep dialog structure shallow and consistent:
  - Header
  - Editable fields
  - Preview
  - Relationships
  - Actions
- Prefer predictable save/cancel flows.
- Footer actions should remain visible.
- Avoid adding diagnostic or implementation detail into the primary editing flow.

### Preview architecture

- Use one shared outer preview wrapper: `primitive-preview`.
- This shared wrapper owns:
  - sizing
  - alignment
  - compact/list vs dialog variants
  - shared preview behaviour
- Add inner elements only when the preview type actually needs them.
- Avoid wrapper elements used only for alignment or spacing.
- Preview CSS should be split by responsibility:
  - `primitive-preview`: shared sizing and alignment
  - `primitive-preview--*`: token-type-specific layout
  - `primitive-preview__*`: rendered visual elements
- Dimension previews should stay CSS-driven:
  - one wrapper plus one line element where possible
  - arrow heads via pseudo-elements
  - line width reflects value
- Keep preview markup minimal and reusable across:
  - list views
  - edit dialogs
  - create dialogs

### Primitive editor decisions

- Color:
  - no Type field during edit when not needed
  - palette affordance in the value field
  - large live swatch preview
- Font Weight:
  - preview uses `Aa`
  - dropdown first, custom numeric input only when needed
- Font Family:
  - preview uses readable sample text
- Number:
  - preview stays simple and typographic
- Duration:
  - compact number + unit input pattern
- Dimension:
  - use Duration-style input structure
  - preview is a CSS-only double-headed arrow
- Shadow:
  - compact structured controls
  - no raw CSS string in the main workflow
- Border:
  - width/style/color remain structured fields
  - no raw CSS string in the main workflow

### UX principles specific to Theme Workbench

- Prefer preview-driven editing.
- Keep visual noise low.
- Reuse shared preview and field patterns instead of creating per-type bespoke layouts.
- Prefer shallow workflows over feature-heavy screens.
- Keep implementation maintainable for both backoffice developers and content editors.
