# CG07 — Approved personal tree title page
Author approval: use the **latest corrected posture** artwork of Robin leaning against the great eucalyptus tree at Kariong.

## Asset supplied
`CG07_Crystal_Journey_Title_Page_Approved.jpg` (1448 × 1086, JPEG; contains title and author text). Use this exact file, not the earlier version with a bent back. Do not regenerate or crop.

## Codex implementation
- Work on `cg07-personal-tree-title-page` (draft PR for review).
- Add the supplied JPEG at `images/crystal-journey/CG07_Crystal_Journey_Title_Page_Approved.jpg` exactly.
- `crystal-journey.html` and `crystal-journey.css` already point to that path, replacing the business-like teal masthead. They preserve a hidden semantic H1 for accessibility.
- Preserve the entire image and its embedded text. Do not overlay a second title or author name.
- Test at desktop, tablet and mobile. Ensure image loads and title stays readable without cropping/overflow.
- Do not change narrative, photo-gallery draft PR #8, or homepage card.
- Provide screenshots for Robin's approval before merging. Do not merge with a missing asset.
