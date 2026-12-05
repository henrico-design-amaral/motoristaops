# Hallmark adoption — MotoristaOPS V1 + V2

Date: 2026-12-04  
Reference: https://github.com/Nutlope/hallmark  
Reference commit inspected: 04977e15f3dfd6ee4b74c887dac3eb52665d6c92

## Authority

Hallmark is a design-craft and audit method, not a theme or brand source. The canonical order remains: current explicit operator-approved decisions; MotoristaOPS Brand Book V2; DESIGN.md and VISUAL_LOCK.json; design/tokens.json and source/ICONOGRAPHY.md; approved content/assets; Hallmark as an external implementation reference.

## Applied

- Content-first hierarchy and one dominant area per section.
- Purposeful composition rather than generic card walls.
- 4/8 spacing rhythm, constrained content width and responsive reflow.
- Explicit default, hover, focus-visible, active and reduced-motion states.
- No broad transition:all; motion is short and purposeful.
- No decorative shadows or gradient UI surfaces.
- Instrument Sans for interface/body/navigation/forms; Instrument Serif only for the approved V2 hero H1 (Roman first line, Italic second line).
- Exact seven MotoristaOPS color tokens. Alpha values are used only for functional borders/overlays.
- Existing copy, routes, service links, forms, WhatsApp behavior, autocomplete, consent, analytics, SEO and official media remain intact.

## Deliberate non-adoption / higher-authority exceptions

- Generic Hallmark rules do not remove approved MotoristaOPS eyebrow/category labels or the approved two-line Instrument Serif hero treatment.
- No Hallmark theme, external palette, font, logo, photography, React/Tailwind component or third-party dependency is imported.
- No testimonial, review, service, fleet capacity, rating, metric or operational claim is invented or rewritten.
- The V2 photo veil remains the operator-approved uniform 60% Noite overlay; the original photo, parallax and scroll cue remain.
- The V1 official mobile route remains the existing compact, indexable mobile page and PHP User-Agent router.

## Preservation contract

Visual presentation may change; the following must not: section IDs and semantic content; PT/EN/ES switching; service/fleet destinations; form validation and WhatsApp message preparation; Google Places/autocomplete configuration; analytics consent and event semantics; cookie/privacy controls; canonical URLs, metadata, JSON-LD and sitemap; official logo/image/vehicle/person assets; V1/V2 route separation and dashboard.

## QA status

Static design gates are added to the V1 test suite and V2 SEO gate. Build, source-integrity, release and deployment workflows remain the technical gates. Visual acceptance requires rendered desktop/tablet/mobile inspection; a passing static gate is not human visual approval.


## Source synchronization

The implementation branch was reconciled against the current `main` tree (`4077aaf256627a2ad6ef58148a372c569a19dac1`) before final validation. Current V1 mobile metadata and current V2 production asset references are retained; only the Hallmark refinement layer is added on top.
