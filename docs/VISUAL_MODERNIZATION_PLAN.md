# Visual modernization plan

Review date: December 1, 2026. This is a design proposal for approval. Phase 3 changes the content and functionality while retaining the existing visual system.

## Independent design review

The peach split hero and lime booking button already distinguish Doctor Mortgages. At 1440px, the oversized headline is legible and the photo balances the layout. The stock property image and generic image caption offer little evidence about who the advisor is. The two actions in the desktop navigation and three in the hero compete for attention. The rate strip below the hero gives sample figures the largest type in that section. The illustrative qualifier is easy to miss.

At 390px, navigation and the hero fit without page overflow. The stacked hero pushes the rate context and next-step choices below the first screen. Keep the booking option visible on the first screen and move supporting links into the page lower down. Preserve phone access and keyboard focus when the mobile menu opens.

The section spacing is generous at desktop size. The repeated white cards, identical icon treatment and grid rhythm make very different decisions feel equally important. The advisor initials block and empty testimonial area convey prototype status. Use a verified portrait and concrete service scope; retain the current approval state until the assets arrive. Calculators and rates should lead with what changed, followed by assumptions. Educational pages now have more content, so line lengths and orientation links matter more than expressive motion.

## Recommended direction

Use warm editorial photography, readable typography and clear financial comparisons. Keep peach #F9EAD7 on broad surfaces, lime #BFE23A for the primary action or selected state with dark text, and crimson #E10600 as a small accent. Use parchment, warm white and dark forest as supporting neutrals. Let layout, specific copy and verified details carry trust. Use motion mainly to confirm a user action.

## Top 10 recommendations

The rows collectively cover placement, experience, impact, method, dependencies, complexity, performance, mobile and accessibility. Rank is the proposed delivery order.

| Rank | Enhancement and placement | Experience and impact | Method and dependencies | Complexity and performance | Mobile and accessibility | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Editorial typography across homepage, guide and mortgage pages | Clearer difference between decisions, explanations and numbers. High | Establish a short type scale, paragraph measure and tabular amounts. Start with local system fonts; consider a single self-hosted font after testing | Low. Minimal with system fonts; a custom font costs one download | Size responsively and test zoom, wrapping and enlarged default fonts | Implement first after approval |
| 2 | CTA hierarchy on header, hero and service pages | Clear booking, learning and application priorities. High | Use current buttons and landmarks. Pair one primary booking action with one quiet secondary link | Low. No package or runtime cost | Keep touch targets generous and a consistent keyboard order | Implement first |
| 3 | Original photo direction in the hero and advisor section | Establish place and a stronger sense of who will advise the client. High | Use approved Ontario photography and Meet Patel’s portrait. Set responsive crops with the existing Next image component | Moderate. Optimize one priority image and defer lower images | Choose separate crop positions and meaningful alt text. Keep text outside images | Implement once approved media is supplied |
| 4 | Purpose-led asymmetric layout for homepage mortgage and tool links | Make purchase, renewal and equity paths easier to distinguish. High | Use CSS Grid with one featured tile and supporting links. Reuse current cards where uniform lists are appropriate | Low. No JavaScript required | Collapse to ordered single-column flow. Match reading and tab order | Implement after approval |
| 5 | Verified advisor trust block on About and homepage | Licensing, brokerage, location and consultation context are easy to scan. High | Use approved portrait and biography, visible licensing and optional authorized reviews | Low with approved assets. Defer portrait below fold | Text-first fallback, alt text and readable disclosures | Implement when approved |
| 6 | Scenario snapshots in calculators and service pages | Put the payment, interest or remaining balance next to the decision it informs. High | Use existing calculation output with compact tables, figure captions and selective graphs | Moderate. Reuse data and render graphs only when present | Keep the readable summary and accessible table present on every screen | Implement thoughtfully |
| 7 | Distinct section backgrounds and dividers on long pages | Give the reader visible landmarks and reduce the feeling of repeated cards. High | Use peach, warm white and forest surfaces with quiet border lines; add a subtle CSS gradient only where useful | Low. CSS only | Preserve contrast. Keep patterned surfaces away from small text | Implement first |
| 8 | Interactive journey timeline on first-time buyer and renewal guides | Reveal the right tasks at budget, offer, approval and closing or maturity. High | Semantic details sections or disclosure controls with optional brief CSS motion | Moderate. Small component, no new runtime dependency | Use a vertical sequence and preserve all information without motion | Implement after a static content test |
| 9 | Chart and data hierarchy on rates and payment tools | Make comparisons understandable before interacting. High | Reuse Recharts selectively, with units, data source, static summaries and a table. Animate just the updated result where helpful | Moderate. Manage render frequency and defer chart code where practical | Draw fewer ticks on small widths. Use distinct line styles and text, not colour alone | Implement after contrast and performance review |
| 10 | Original illustration system on selected evergreen guides | Show how a deposit, prepayment or closing date relates to the next step. Medium to high | Commission licensed or original editorial illustrations. Use optimized bitmap art for scenes and existing icons for simple labels | Moderate. Use tight image budgets and reserve layout space | Pair illustrations with concise descriptions and avoid image-only instructions | Prototype one guide before scaling |

## High impact, low complexity

Start with the typography, CTA order, calmer surfaces and asymmetrical link layout above. Use shorter line lengths and local contrast checks before choosing complementary colours. Add subtle CSS state changes for pressed, expanded, loading and updated results. Menus can use a short opacity or position transition while keeping focus management and immediate Escape behavior. Avoid a site-wide animation library change for these interactions.

## High impact, moderate complexity

Use approved photographs, supported data and page-specific diagrams. A clear amortization comparison or interactive mortgage process beats a decorative animation. Add a tabular alternative to all charts and keep risk assumptions attached to results. For low-priority content below the fold, test a brief stagger or opacity reveal using existing Motion or CSS. Show the content by default when JavaScript or reduced motion applies. Use financial statistics only if they have a verifiable source, publication date, context and accessible static text. Avoid animating values as if indicative rates were current offers.

## Advanced premium enhancements

A short static isometric illustration can explain financing stages. A lightly interactive home-buying diagram could use CSS layering or an accessible illustration with actual link or disclosure targets. If an approved prototype demonstrates a clear teaching benefit, compare a CSS 3D treatment with a lightweight render. Three.js adds a renderer and asset pipeline. React Three Fiber adds a React integration layer and still needs the Three.js runtime. Spline can accelerate authoring but introduces external assets and runtime behavior. For any of these, load only after explicit interaction, preserve a static equivalent and measure CPU, data transfer, battery and low-end mobile responsiveness. A proof of comprehension should precede any implementation.

## Unnecessary or not recommended

- WebGL house tours, decorative floating objects, mouse tracking and hover-driven 3D cards would add cost to tasks that work with photos and diagrams. Device capabilities and accessible alternatives would complicate maintenance.
- Persistent parallax and scroll-driven storytelling can delay access to calculations, and motion may be uncomfortable. Prefer static depth through tonal layers and deliberate crops.
- Animated typography, sweeping page transitions and looping counters obscure navigation or make numbers harder to verify. Keep numbers stable and introduce movement only when there is a meaningful change.
- Strong gradients, glass over detailed photography and extensive bespoke iconography can lower contrast or add visual noise. Use selective texture and familiar icons with text.
- Avoid sticky controls that consume a narrow mobile viewport. Consider a short, dismissible booking option only if task testing shows users cannot find the existing action.

## Acceptance before implementation

Test at 320px, 390px and 1440px as well as at zoom. Validate keyboard order, disclosure semantics, focus return, reduced-motion behavior, contrast, no horizontal overflow, and readability of financing assumptions. Measure against the current build and use the public advice and booking journeys as the baseline. Approve photography, verification claims and the page hierarchy before building more elaborate interactions.
