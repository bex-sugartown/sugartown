# Red-pen claim table: PIM architecture

**Diagram:** `docs/diagrams/diagram-pim-architecture.txt` (published, a text diagram in a `code` block, max line 25 characters). `diagram-pim-architecture.mmd` is the Mermaid design source it was drawn from; it is not published, because glossary `extendedDefinition` has no Mermaid block.
**Published in:** glossary term "Product information management" (`glossaryTerm-pim`), `extendedDefinition`.
**Measured:** 2026-12-06. Sources fetched that day. Approved by Bex by popup, 2026-12-06 (#119 session).

All sources are vendor pages. No neutral reference architecture was found, so every row is a convention: how vendors describe the usual setup, not a rule any system enforces.

| Diagram element | Evidence | Class |
|---|---|---|
| ERP owns SKUs, prices, inventory | Akeneo API guide, "Who does what?": ERPs own "hot" product information (prices and stocks). https://api.akeneo.com/guides/ecommerce-connection/step1-who-does-what.html | convention |
| ERP to PIM: product record | Same page: the PIM manages "cold" product information and is the reference for marketing product information | convention |
| Prices and inventory skip the PIM, ERP to ecommerce | Same page: hot information goes directly from the ERP to the ecommerce solution | convention |
| PIM to ecommerce: content | Same page: data flows from the PIM to the ecommerce platform | convention |
| DAM to PIM (arrow inside the box) | Same page: the DAM transfers media asset URL and metadata to the PIM. Orange Logic, "PIM vs DAM vs CMS" (2026-08-19), https://www.orangelogic.com/pim-vs-dam-vs-cms: the PIM links product records to approved images and video held in the DAM | convention |
| DAM to CMS: media; PIM to CMS: content | Orange Logic: a CMS typically integrates with a DAM (approved media) and a PIM (product data for commerce pages) | convention |
| Box labelled PXM around DAM and PIM | Canto, "How a DAM + PIM platform transforms your product experience management strategy" (2025-02-13), https://www.canto.com/blog/product-experience-management/: DAM and PIM are the foundation of PXM. Pimcore's glossary (https://pimcore.com/en/glossary/pxm) defines PXM as going beyond PIM and does not mention DAM; the copy says "vendors start calling it PXM", not that all agree | convention (vendor term) |
| CMS and ecommerce to storefront to customer | The general shape of a commerce site; no source. Drawn as the example end of the flow | convention |
| "PIM owns the product content" (copy) | Akeneo: the PIM is the reference for marketing product information. Wording requested by Bex | convention |

Bottom-left label zone (`README.md` rule 4): does not apply. This is text in a code block, not an image flagged AI-generated.
Renderer check (rule 5): rendered at 360 px wide in a monospace `pre-wrap` block before sync, and checked live on 2026-12-06 at 375 px: no line wraps (`pre` scrollWidth 323 = clientWidth 323).
