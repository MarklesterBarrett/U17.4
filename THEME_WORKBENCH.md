# Theme Workbench - Project State Summary

## What Theme Workbench is

Theme Workbench is an Umbraco backoffice package for managing design tokens visually and generating production CSS variables for the site.

It is intended to become the single authoring surface for:

- foundation primitives
- semantic tokens
- component tokens
- theme previews
- CSS token generation

Theme Workbench owns the token authoring model and editing experience.

The website consumes generated CSS output from Theme Workbench rather than owning token logic itself.

---

# Core Mental Model

Foundation Primitives
->
Semantic Tokens
->
Component Tokens
->
Generated CSS Variables
->
Website usage

Example:

Foundation primitive:

- `color.brand-primary`

Semantic token:

- `semantic.action.primary.background`

Component token:

- `component.button.primary.background`

Generated CSS:

```css
--color-brand-primary
--semantic-action-primary-background
--component-button-primary-background
```

---

# Architecture

## Backend

Server-side ASP.NET / Umbraco application.

Core backend responsibilities:

- token document persistence
- validation
- dependency analysis
- reference migration
- CSS generation
- publish/build pipeline

Primary backend services:

- `DesignTokenDocumentStore`
- `DesignTokenBuildService`
- `DesignTokenCssGenerator`

Generated CSS output:

- `wwwroot/css/generated-tokens.css`

Theme Workbench should prefer deterministic server-side processing over runtime client-side token manipulation.

---

## Frontend

Theme Workbench uses:

- Lit
- Umbraco backoffice extension APIs
- UUI components
- Umbraco workspace/layout patterns

Theme Workbench is implemented as a modern Umbraco extension package under:

- `wwwroot/App_Plugins/ThemeWorkbench`

The editor UI should follow Umbraco interaction patterns:

- list-first management
- modal/sidebar editing
- predictable save/cancel flows
- shallow layouts
- hidden advanced details
- minimal cognitive load

Theme Workbench should not become a custom dashboard application with heavily bespoke interaction patterns.

---

# Source of Truth

The source of truth is:

- a package-owned token document JSON model

NOT:

- document types
- settingsTheme
- multiple distributed configuration sources

The token document is parsed into an internal token registry used for:

- validation
- dependency tracking
- reference resolution
- CSS generation

JSON import/export operates against this token document.

---

# Token Model

## Foundation Primitives

Reusable low-level values.

Examples:

- `color.brand-primary`
- `space.md`
- `radius.lg`
- `font.family.sans`

Supported primitive value types:

- Color
- Dimension
- Typography
- FontFamily
- FontWeight
- Duration
- Number
- Shadow
- Border

Primitive aliases must:

- be lowercase
- use CSS-safe characters
- use kebab-case
- be unique
- be minimum length 2

Examples:

- `brand-primary`
- `blue-100`

Generated internal path:

```text
color.${alias}
```

Example:

```text
alias:
brand-primary

path:
color.brand-primary
```

---

## Semantic Tokens

Meaning-based tokens that reference primitives.

Examples:

- `semantic.surface.page`
- `semantic.text.default`
- `semantic.action.primary.background`

Semantic tokens should usually reference primitives rather than hardcoded values.

Example:

```text
semantic.action.primary.background
    ->
{color.brand-primary}
```

---

## Component Tokens

Component-level tokens that reference semantic tokens.

Examples:

- `component.button.primary.background`
- `component.card.border`
- `component.header.nav.link.color`

These allow components to evolve independently from semantic roles.

---

# Dependency Rules

## Delete Rules

Foundation primitives cannot be deleted if referenced.

Example:

Cannot delete "Brand Primary"

This primitive is currently used by:

- semantic.action.primary.background
- component.button.primary.background

Reassign these references before deleting this primitive.

Delete should be blocked until references are removed or reassigned.

---

## Rename Rules

Rename performs atomic reference migration.

Example:

```text
color.base-color
    ->
color.brand-primary
```

All references must update atomically:

```text
{color.base-color}
    ->
{color.brand-primary}
```

Rename must:

- validate duplicates
- update references
- save atomically
- avoid broken references

If migration fails:

- no partial update should occur

Dependent token references must migrate together before the rename commits.

---

## Validation Rules

Validation catches:

- missing references
- circular references
- duplicate paths
- invalid aliases
- invalid values

Examples of invalid circular references:

```text
color.a -> {color.b}
color.b -> {color.a}
```

```text
semantic.a -> {semantic.b}
semantic.b -> {semantic.c}
semantic.c -> {semantic.a}
```

---

# UX Principles

Theme Workbench should:

- feel like a native Umbraco tool
- use Umbraco interaction patterns
- minimise cognitive load
- expose complexity progressively
- prioritise clarity over cleverness

The normal editing experience should focus on:

- Name
- Type
- Value
- Actions

The editor should not expose:

- registry internals
- dependency graphs
- raw token structures
- generated CSS variables
  unless explicitly requested via Developer Details.

---

# UX Interaction Patterns

Preferred patterns:

- compact collection/list views
- sidebar/modal editing
- sticky footer actions
- UUI alerts for errors
- shallow forms
- hidden advanced details
- clear destructive-action confirmation dialogs

Avoid:

- oversized custom cards
- bespoke dashboard aesthetics
- exposing implementation terminology
- noisy diagnostics in primary workflows

---

# Validation Rules

## Alias Validation

Aliases:

- lowercase only
- allowed characters:
  - a-z
  - 0-9
  - hyphen

- minimum length: 2
- must start with a letter
- must end with letter or number
- no repeated hyphens

Invalid examples:

- `a`
- `123`
- `brand__primary`
- `brand.primary`
- `brand primary`

---

## Duplicate Protection

Duplicate aliases/paths must be blocked.

Example:

```text
color.brand-primary
```

must be globally unique.

Duplicate errors should be explicit and actionable.

Good:

```text
A primitive with the alias "brand-primary" already exists.
```

Bad:

```text
Request failed.
```

---

# Current MVP Scope

Current MVP includes:

- Foundation primitive CRUD
- Color primitive editing
- Alias/path generation
- Dependency-aware delete protection
- Rename with safe reference migration
- JSON import/export
- CSS generation pipeline
- Basic live preview
- Generated CSS publishing

Current MVP excludes:

- advanced theme variants
- runtime hydration
- full site iframe preview
- multi-tenant theme management
- Tailwind integration as a core requirement

---

# Current Working Features

Working:

- token document store
- authenticated management API
- CSS generation pipeline
- Foundation primitive list
- Add/Edit/Delete primitive flows
- alias generation
- duplicate protection
- dependency-aware delete protection
- Lit/UUI editor shell
- generated CSS publishing

In progress:

- semantic token authoring
- component token authoring
- improved validation UX
- dependency visualisation
- usage scanning
- automated reference migration testing

---

# Technical Direction

Theme Workbench should evolve as:

- a reusable Umbraco package
- a deterministic design-token pipeline
- a clean editorial authoring experience

It should NOT evolve into:

- a client-heavy SPA
- a runtime theming engine
- a highly bespoke dashboard framework
- a collection of disconnected settings editors

The package should remain:

- maintainable
- deterministic
- editor-friendly
- server-first
- Umbraco-native in interaction patterns
