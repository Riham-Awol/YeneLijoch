# Cultural content guidelines

Little Ethiopia teaches children about real people and real cultures. Accuracy and respect come before volume.

## Rules for every piece of content

1. **Never invent facts.** Every cultural fact cites at least one reference. The API refuses to submit a fact without one.
2. **Prefer strong references:** UNESCO listings, published books, museum and archive material, academic articles, and recorded interviews with community members (with consent). Note the page or section in the citation.
3. **Keep fiction and history apart.**
   - Story characters are fictional unless clearly stated.
   - Historical people are described only with referenced facts.
4. **No stereotypes.**
   - Describe practices as things *some* or *many* people do, not things *all* members of a community do.
   - Avoid ranking communities and avoid "primitive/modern" framing.
   - Many traditions are shared across communities. Do not claim a shared tradition belongs to one community only.
5. **Communities are not regions.**
   - A community can live in many regions and cities, and a region is home to many communities.
   - Use the community's places list. Never say "the X region's people".
6. **Match details to the community.** Clothing, instruments, food, language and greetings must belong to the community being shown. When unsure, ask a Cultural Reviewer.
7. **Write for children aged 3–10.**
   - Use short sentences, concrete words and a positive tone.
   - Set the fact's age range: younger children get simpler facts.
8. **Three languages.**
   - English, Amharic and Afaan Oromoo versions are translations of the same reviewed meaning. They must not add new claims.
   - Each language version needs a Language Reviewer (Phase 5 adds per-language review).

## Workflow

```
Story Editor / Content Admin      Cultural Reviewer         Content Admin
      write (DRAFT)  ──submit──▶  review (IN_REVIEW)  ──approve──▶  APPROVED  ──publish──▶  PUBLISHED (children see it)
            ▲                          │ send back with notes
            └──────────────────────────┘
```

- **Review must be independent:** a reviewer cannot approve content they wrote or submitted.
- **Edits mean re-review:** changing reviewed or published text sends it back to draft.
- **Archived content is hidden everywhere**, but kept for history.

## Placeholders and sample data

| Label | Meaning | Shown to children? |
|---|---|---|
| **Placeholder** (`isPlaceholder`) | The profile says only that it is being prepared. It makes no claims. | Yes, with a "Coming soon" badge |
| **Sample** (`isSample`) | Development seed content that is not yet reviewed | Only outside production, always with a "Sample" badge |
| **Needs reference** (seeded DRAFT facts) | A topic worth covering that still needs a verified source | No |

The development seed (`npm run db:seed`) creates the following:

- **5 communities: Oromo, Amhara, Tigrayan, Somali and Sidama.**
  - Each has a placeholder profile.
  - Each is linked to the regions and cities where many members live.
- **8 sample facts.** Each is a short, widely documented statement with one reference: a UNESCO listing or an Encyclopaedia Britannica language article.
- **4 draft topics** marked "needs reference".

All seeded Amharic and Afaan Oromoo text is a development draft awaiting Language Reviewer approval.
