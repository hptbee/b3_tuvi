# Tử Vi complete exploration redesign

Baseline: `9b3a250039818baa3a27ee384a737686f4f207c4`. Branch: `codex/tuvi-complete-ux-redesign`. Scope: frontend product/interaction changes only. PR185 merged; PR182 remains the only open concurrent PR. No backend, research, release or calculation changes.

## Audit and implementation plan (before component edits)

The primary problem is that star and palace clicks both enter a modal palace browser. Knowledge then requires another disclosure inside the modal, mixing chart facts, relationships, formation matches and repeated unavailable messages. The existing public client already supports main and supporting libraries and must remain authoritative.

| Journey / priority | User intention and current friction | Proposed solution / component impact | Acceptance |
|---|---|---|---|
| Birth entry / P1 | Generate a chart; optional name and calendar explanations precede required fields. | Put required date/hour/gender first, optional name after; contextual calendar help stays available. BirthForm plus screen styling. | Existing date limits, defaults, validation, query/privacy semantics unchanged. |
| Generate/load/edit / P1 | See committed chart with clear progress and retry. Existing request ownership is sound. | Retain App request lifecycle; shorter result guidance and calmer result hierarchy. | Draft editing never replaces submitted chart; stale results stay rejected. |
| Chart readability / P1 | Inspect real placements without losing the traditional board. | Retain twelve-palace/grid model, enhance type, spacing, selected states and scoped surfaces. | No placements, names, brightness, Tứ Hóa or boundary markers lost. |
| Mobile navigation / P0 | Read at normal size. Current focused layout works, mode concepts are secondary. | Preserve visible palace selector/arrows; full chart and continuous reading remain optional, with differentiated use. | All twelve palaces reachable at360/390/430px; intentional chart scrolling only. |
| Star click / P0 | Understand one star. Current click opens a large palace modal. | Direct compact StarQuickView in one persistent nonmodal ChartInspector. | Main/supporting/unsupported stars need one action; no palace list/empty sections in quick view. |
| Palace click / P0 | See this palace's stars. Current modal competes with knowledge. | Separate PalaceOverview in the same inspector; star row replaces its content. | One inspector, no nested modal; relation/formation/time tools still reachable. |
| Star knowledge / P0 | Read what is publicly available. Long repeated states and content overload. | Reuse validated hook/client. Short exact released paragraph plus optional complete detailed content; concise distinct states. | No invented summary, withheld leak, stale content or missing adverse/conditional detail. |
| Relations / P1 | Navigate related palaces when wanted. Always visible technical blocks distract. | Optional relationship section in palace overview; selection remains reducer-owned. | API relations and navigation remain correct; focus returns sensibly. |
| Formations / P1 | Explore a structural match, not mistake it for interpretation. | Existing advanced exploration remains; palace relevant matches under one optional section. | Existing filters, highlighting, anchor navigation and retry preserved. |
| Advanced tools / P1 | Reach time positions and evidence without reading them first. | Keep one collapsed workspace exploration group; avoid adding more disclosure layers around core actions. | Owners remain mounted, overlay/analysis data still feeds chart, no duplicate requests. |
| Reading / P1 | Read a palace continuously without a grid. | Retain optional inline palace reading; star clicks still use the same quick inspector. | No competing knowledge selection or second dialog. |
| Failure / withheld / P0 | Understand whether to wait, retry or stop. Existing panels repeat unavailable messages. | Quick view uses one state message; retry only temporary failures; palace interpretation one concise message. | Loading, available, withheld, unsupported and temporary error distinguishable. |
| Print/export / P0 | Save complete committed chart. Existing output is already specialized. | Keep ChartActions/print summary/export schema and baseline print CSS; hide inspectors from print. | Existing A4/dense appendix/JSON regressions retained; no inspector or withheld content prints. |
| Accessibility / P0 | Inspect then keep exploring with keyboard, touch or screen reader. Modal traps prevent direct background selection. | Nonmodal labelled inspector, focus heading/restore trigger, Escape/back close, no hidden-tab trap;44px controls. | Native browser focus/back and200% text/viewport checks; reduced motion respected. |

## Phases

1. Separate star quick content and existing full authorized content rendering; add component tests using synthetic released fixtures only.
2. Replace modal ownership with one reducer-driven nonmodal inspector; separate palace and star content; align search and inline reading.
3. Refine form/result/chart surfaces with screen-only styles; keep print/export sources and backend adapters unchanged.
4. Run focused then full frontend tests/lint/build, existing justified browser regressions plus small redesign-specific cases. Inspect actual desktop/mobile/search/palace/loading/error/released/dense/print screenshots.
5. Independent UX/product and engineering reviews; fix confirmed HIGH/MEDIUM findings, rerun relevant checks, create PR main without merge/deployment.

## Implementation and receipts

To be completed with actual changes, measurements, screenshots and review findings before delivery.
