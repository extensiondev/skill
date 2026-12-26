# STORE.md: One Store Metadata File for Every Store

`STORE.md` is a single tracked file at the project root that holds everything
the stores will ask for at submission time: listing copy, permission
justifications, privacy disclosures, version history, and per-store notes.
Cross-browser extensions submit to several stores; this file is the one place
where that paperwork lives, so resubmissions never reinvent it.

It has a second job: a store submission through extension.dev reads it
automatically and attaches the fields the store APIs accept. Everything else
goes in through the guided first submission or the console's Stores page,
which fill the store's forms in the owner's own account.

**Every data-use and privacy answer is the owner's.** Each one is a
declaration the owner certifies to the store, and a wrong one is a policy
strike on the owner's account. So never write Firefox's
`data_collection_permissions` into the manifest (not even `"none"`, and not
because the build warns that Firefox Add-ons requires it), an answer under
`## Privacy and data use`, or a PRIVACY.md. Say what is missing, quote the
code facts (permissions, network call sites, storage use) and ask. The
rows are listed under The STORE.md draft, below.

## When to create it

The starter already exists at project creation: every template ships a
`STORE.md` with each store's rows as unfilled lines, and a project made with
`extension_project_create` carries one. Fill it from the first commit on,
and create it the moment publishing intent appears when a project has none:

- The user says they want to publish or "get ready for the store".
- A new extension is clearly headed for a store.
- The user asks about listing requirements or review.

Do not wait for the submission itself. The file earns its keep by being
maintained while the code changes, not written in a scramble at the end.
Two values are decided once and never change on the store, so write them at
creation: `browser_specific_settings.gecko.id` in the manifest (Firefox
assigns one on the first upload when absent, and the next build without it
reads as a new add-on) and the Safari bundle id in `extension.config.js`
(`browser.safari.bundleId`, permanent once an app record uses it).

You write the Firefox ID yourself when the manifest has none, as a
provisional `<project-name>@<domain>` (cross-browser.md), and record it
under `## Firefox Add-ons` as provisional until the owner confirms it.

The owner's data declaration is a different matter and is never yours to
write (the rule above).

## Writing the first file

Before writing a first `STORE.md`, call `extension_submission_read` with
`action: "preflight"` when the tool is in the session. Called from the
project's own directory, or with `projectPath`, it answers
`value.readiness.listingDraft` (The STORE.md draft, below): save the draft's `storeMd` as it is, write each
`agentWrites` line, and show the owner every `ownerAnswers` row. Write the
file by hand, from the Structure below and the manifest, only when the tool
is absent or its answer carries no draft.

These rules hold on both paths:

- **One owner row per question, never grouped.** Show the owner each
  data-use and privacy row on its own, with where the store asks it and the
  code facts beside it. Two questions on one tab are two rows: Chrome's
  data usage answer and Chrome's remote code answer are never one line. The
  draft's `ownerAnswers` carries the rows; by hand, list the rows of the
  stores the owner named:

  | Row | Where the store asks it |
  | --- | --- |
  | Chrome data usage | the Chrome Web Store Privacy tab: what user data the extension handles, and the certifications |
  | Chrome remote code | the Chrome Web Store Privacy tab: whether the extension runs remote code |
  | Firefox data collection | `browser_specific_settings.gecko.data_collection_permissions` in the manifest |
  | Edge privacy policy | the Partner Center Privacy page: whether the extension needs a privacy policy |
  | Edge data usage | the Partner Center Privacy page: what user data the extension handles |
  | Edge remote code | the Partner Center Privacy page: whether the extension runs remote code |
  | App Store privacy | the App Privacy answers in App Store Connect |
  | App Store age rating | the App Store age rating questionnaire |
  | App Store content rights | the App Store content rights declaration |

  The column says where each store keeps the question, for the owner's
  information. The owner answers in chat or on the console's first
  submission sheet, and the guided first submission puts the answer on the
  store's form; never send the owner to the store's site to answer it.

- **The reply carries one block per owner row.** Each block has three
  parts: the row, where that store asks it (the draft's `asks`, carried
  through as the answer gives it; by hand, the table above) and that
  row's own code facts (the draft's `codeFacts`), followed by the
  question to the owner. Never one facts line for all the rows, and never
  "the file lists them": a row shown without its facts is a row the owner
  cannot answer. Two rows that share a fact each repeat it.

  ```markdown
  **Chrome data usage.** Asked on the Chrome Web Store Privacy tab: what
  user data the extension handles, and the certifications.
  Code facts: the manifest asks for `storage`, `contextMenus` and
  `activeTab`; content scripts run on `<all_urls>`; no `fetch`,
  `XMLHttpRequest`, `WebSocket`, `sendBeacon` or `EventSource` call in
  `src/`.
  What is your answer?
  ```

- **A row left as `TODO (owner)` keeps its code facts in the file.** Under
  `## Privacy and data use`, write each open row as `TODO (owner)` and
  list its code facts on the lines under it, on both paths. A section of
  bare `TODO (owner)` rows gives the owner nothing to answer from.

  ```markdown
  - Chrome remote code: TODO (owner)
    - Code fact: no `eval`, `new Function` or remote script in `src/`.
  ```

- **A code fact is a call-site finding.** It says what the manifest
  declares or where the source calls what, and names the file: "the
  manifest asks for `storage`, `contextMenus` and `activeTab`",
  "`src/background.js` calls `chrome.storage.local.set` with the key
  `quotes`", "no `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` or
  `EventSource` call in `src/`". It is never a claim about behavior. "Sends
  nothing", "makes no network requests", "collects no data", "reads no
  page content", "your quotes stay on your device" and "runs no remote
  code" are data-use statements, and only the owner makes them.
- **No data-use statement anywhere in the file or the reply.** The
  description, the permission justifications, the single purpose, the
  reviewer notes, the certification notes and the release notes carry none.
  A justification says what the permission is used for ("storage: saves
  the quotes the user picks") and stops there.
- **Listing prose says what the extension does for the person, never
  where data goes.** The `- Summary:`, the `- Description:` and the
  release notes (the App Store's What's New) you draft make no claim about
  where data is stored, sent, shared, synced or kept. That claim belongs
  to the owner's data-use rows, and it enters listing prose only when the
  owner states it, in the owner's words. Wrong: "Your quote is saved in
  the extension." Right: "Save a quote with a right click and browse your
  quotes in the popup." The code facts still go beside the owner rows as
  above: this rule is about the prose, not the facts.
- **Preparing a listing never changes manifest permissions.** When the code
  calls no API of a permission the manifest asks for, leave the manifest as
  it is, tell the owner the permission has no call site and where you
  searched, and write its bullet as `- activeTab: TODO (owner)`. Removing
  it or keeping it is the owner's call.
- **A declaration the manifest lacks is reported, not written.** When a
  store requires a manifest declaration that is absent, as Firefox Add-ons
  requires `data_collection_permissions` of a new add-on, say both halves
  in the reply: the manifest lacks it, and the store requires it. Quote
  beside them the code facts the owner writes it from (the storage calls
  with their file, the network call sites and the remote-code sites, or
  where you searched and found none). Then leave the answer to the owner.
- **An empty screenshots folder gets its capture call by name.** When
  `store/screenshots/<store>/` holds no file for a store that needs one,
  name the call that fills it in the reply: `extension_screenshot` with
  `store: "chrome"` (or `firefox`, `edge`, `safari`, `all`) on a live dev
  session, one call per view.

## Structure

One `##` section per store, shared material above them. Store sections are
matched by heading text, so `## Firefox Add-ons`, `## firefox-amo`, and
`## AMO` all work; the same goes for Chrome and Edge.

```markdown
# Store metadata

Last updated: 2026-07-20

## Listing

Name, one-line summary, long description, category, screenshot list.
Write user benefits, not implementation. "Highlights matching results
on the page", never "Uses MutationObserver". No sentence here says where
data is stored, sent, shared, synced or kept unless the owner stated it.

## Privacy and data use

The owner's answers only: what is collected, stored, or transmitted, and
the privacy policy URL. Until the owner answers, leave each row as
"TODO (owner)" with the code facts beside it. The answers must match what
the code actually does AND the manifest's Firefox
data_collection_permissions declaration, which is also the owner's to
write (see cross-browser.md).

## Chrome Web Store

- Visibility: unlisted

### Permissions justification

- tabs: reads the current tab URL to show per-site settings.
- storage: saves the user's preferences.
- Host access to example.com (a content script on that site only): reads
  the page title to show it in the popup.

### Single purpose

One sentence stating the extension's single purpose.

## Firefox Add-ons

- Add-on ID: my-extension@example.com (provisional until the owner confirms it)

### Reviewer notes

Test credentials and the steps a reviewer needs to exercise the
extension. Include build-from-source instructions when the zip is
minified (it is; Mozilla's reviewers require the sources zip).

### Release notes

User-facing notes for this version.

## Edge Add-ons

### Certification notes

Anything the certification team needs to test the extension.

## Version history

- 1.2.0 (2026-07-20): added per-site settings. Submitted to all three.
- 1.1.0 (2026-07-01): rejected by Mozilla for a vague tabs justification;
  fixed by naming the exact data read.
```

## What the listing reader takes

`extension_submit` `sync-listing` and the preflight advisory read the
`## Listing` section as `- Key: value` bullets (keys are case-insensitive;
aliases in parentheses). A trailing parenthetical note is kept out of the
value, so `- Category: Privacy & Security (Chrome Web Store)` reads as
`Privacy & Security`. A value that starts with `TODO` counts as absent.
Screenshots and the icon are never read from this file: the icon comes from
the build the store receives, and screenshots reach the per-store listing
record only through the Screenshots door below. A `- Screenshots:` line is
reported as skipped and read for no file.

| Line | Stores | Limit and shape |
| --- | --- | --- |
| `- Name:` (`Title`) | all | 100 characters |
| `- Summary:` (`Short description`) | all | 250 characters |
| `- Description:` (`Long description`, `Full description`) | all | indented paragraphs below the bullet; 16,000 characters |
| `- Category:` (`Categories`) | all | one name for every store, or `<name> (Chrome), <name> (Firefox)` per store; up to 5 |
| `- License:` (under `## Firefox Add-ons`) | Firefox | 100 characters; asked only when a version goes to the listed audience |
| `- Support email:` | all | an email address |
| `- Homepage:` (`Website`, `Homepage URL`) | all | an http or https URL |
| `- Search terms:` (`Keywords`, `Tags`) | Edge, Safari | comma list, up to 16; 100 characters joined on the App Store |
| `- Visibility:` (under `## Chrome Web Store`) | Chrome | public, unlisted or private (trusted testers); unlisted when absent |

Under `## Privacy and data use`: `- Privacy policy URL:` (every store). A
line that is present but unreadable (a category naming only two stores, a
support email that is not an address, a value over its limit) makes the
preflight name the exact shape it takes instead of saying "not in STORE.md".

### Other languages

A listing in another language is its own section, named by the language's
tag: `## Listing (pt-BR)`, `## Listing (de)` (`pt_BR` reads the same). It
holds the same `- Name:`, `- Summary:` and `- Description:` lines as
`## Listing`, under the same limits; every other line stays in
`## Listing` and holds for every language.

```markdown
## Listing (pt-BR)

- Name: PII Shield
- Summary: Esconda dados pessoais em todas as abas com um clique.
- Description:

  Vai compartilhar a tela? Clique no PII Shield.
```

A language the extension ships under `_locales/<language>/` with no section
of its own takes its Name and Summary from that folder's messages for the
manifest's `name` and `description`. `sync-listing` sends every language to
Firefox Add-ons as that language's name, summary and description. The Chrome
Web Store and Edge Add-ons APIs take no listing text, and the App Store push
writes the default language only, so for those stores nothing is sent and
the answer's `localized` row names each language and the file its text is
in. Chrome takes each language's name and summary from the package's
`_locales` messages.

## The bring list

Every store demands the inputs below before a review goes through. The
platform derives what the extension already contains (icon sizes, emulator
captures, the source archive, the package scan) and authors nothing;
everything else the owner brings. `extension_submission_read` `preflight`
answers the list per store, free and without writing anything:

- `value.stores.<store>.requirements`: the store's own rows, each with
  `status` have, missing or unknown, its documentation link in `docs`, and
  in `how` what satisfies it: a STORE.md line, a file, a store setting, a
  dashboard tab, or the extension.dev listing record, which a `how` names
  as "the listing draft on the project's <Store> store page in console".
  Most listing rows read that record, not STORE.md: the line counts only
  once the `sync-listing` call the `how` names has copied it there.
  Compact by default: rows on file are counted in `onFile`, a missing row
  comes without `format` (the store's size, count or character limit) and
  an unknown row by its id and status. `detail: true`, or `detail` naming
  stores or row ids, answers those rows in full, `format` included.
- `value.stores.<store>.bringList`: the same rows with `supply` "from your
  build" or "you supply", `clearedBy` naming the exact door that clears the
  row (on a row that reads the listing record, the platform's `how` word
  for word), `decideOnce` on the rows a store never lets you change, and
  `neverPrefilled` on every privacy or data answer; `value.sayToPerson`
  carries the paragraph to read to the person.
- `value.stores.<store>.readyForReview`: true only when no required row is
  missing.

**Brief while no store is connected.** Until a store asked about is
connected, the preflight answers brief:

- Each store's `requirements.items` lists only the missing required rows,
  by `id` with `how` and `docs`; a `docs`, `dashboardUrl` or `actual` that
  several rows share is said once on `requirements`. The other rows are
  counted (`missingOptional`, `unknown`, `onFile`), and
  `value.readiness` names every id by who supplies it.
- `bringList` keeps only its `decideOnce` and `neverPrefilled` ids and a
  `notOnFile` count. Warnings carry their `id` and `label`.
- `value.sayToPerson` is the readiness summary, the lines to read to the
  person, and `value.nextStep.say` is the one next step (connecting a
  store). `value.readiness` leaves its own summary to `sayToPerson`.
- Call again with `detail: ["<store>"]` for the full requirements and
  bring list of that store, `detail: ["<row or check id>"]` for one row
  or check, or `detail: ["readiness"]` for the readiness in full.

Read the bring list to the person at project creation (from `value.readiness`
and `value.sayToPerson` while no store is connected) and before the first
review send, in the store's own numbers. The draft upload never waits on
it: Chrome and Edge drafts do not enter review, a Firefox unlisted upload
is signed without a listing, and a Safari upload stops at App Store Connect
before App Review. Only Send to review is refused on a missing required row.

**Privacy answers are never prefilled.** Chrome's data use certification and
remote code answer, Firefox's `data_collection_permissions`, Edge's personal
information and mature content answers, Apple's App Privacy labels: the
preflight says the row is empty and where it is answered, and never proposes
a value. A derived "none" pasted into a store is a policy strike against the
owner's account. Owner-written or absent.

**Decide-once rows.** `firefox.add_on_id` (`browser_specific_settings.gecko.id`),
`safari.bundle_identifiers`, the App Store name, the Chrome item, the Edge
product and the app record are created once by the guided first submission
(`extension_submit {action: "first-submission"}`, or the console's Stores
page) and recorded once in store settings; the bring list marks them
`decideOnce`.

The Firefox row is the one you fill before the owner asks: when the
manifest has no ID you write a provisional one (cross-browser.md), and the
`- Add-on ID:` line under `## Firefox Add-ons` keeps the words "provisional
until the owner confirms it" until they do. The store reads the ID from the
manifest, never from that line. Drop the note once the owner confirms the
ID or the first Firefox submission has locked it.

### The Screenshots door

Images are not text, so they never live in `STORE.md`. One 1280x800 24-bit
PNG satisfies every store's screenshot row at once:

1. `extension_screenshot` with `store: "chrome"` (or `firefox`, `edge`,
   `safari`, `all`) on an open surface or page in a live session captures
   at that store's own size (`store` sets it, so leave out `width`,
   `height` and `deviceScaleFactor`), flattens the alpha channel on this
   machine, writes the file under `store/screenshots/<store>/`, and answers
   `value.files[]` with `clears` per file and a `reason` when a file does
   not clear the row.
2. `extension_submit` `sync-listing` with `screenshots: [<paths>]` writes
   the files to the store's extension.dev listing record beside the
   STORE.md text, under the owner's own token with no approval (only a
   value the platform derives asks a workspace owner); the answer's
   `value.stores.<store>.images` names the rows the images clear and the
   image rows that remain, read back from the platform.

The Safari push uploads the record's screenshots to App Store Connect;
Chrome's and Edge's go in through the guided first submission, which
attaches them in the owner's account (Google's API takes no listing); the
Firefox first listing attaches its previews. The console's "Add screenshots"
verb writes the same record. A theme has no page to capture: its 1280x800
screenshot comes from themes.extension.dev, or is a 1280x800 PNG with no
transparency in `store/screenshots/chrome/`, which `sync-listing` picks up.

### Send to review refused

When the platform refuses a review send with `409 LISTING_INCOMPLETE`, before
any approval is minted or spent, the store tool answers
`listing-incomplete` with `value.missing` (the rows in the store's words),
`value.bringList`, the store's console page in `value.trackUrl` and
`nextStep` `screenshot` or `sync-listing`. Say exactly that: nothing was
sent to review, no approval was spent and no submission was recorded. Never
tell the person the submission is on its way.

## The STORE.md draft

`extension_submission_read` `preflight` (inputs `action`, `browsers`,
`project`, `projectPath`, `detail`) also answers
`value.readiness.listingDraft`, a draft of the local `STORE.md`, when the
server read the project's code on this machine. It is not the extension.dev
listing record: `sync-listing` writes that record from the saved file, and
`extension_release_read` `include: ["listing"]` reads it back. `projectPath` is the extension's folder, the one that holds
`manifest.json` or `package.json`. With no path, the server reads the client's directory (its
single MCP root, else the server's working directory) when that directory
itself holds `src/manifest.json` or `manifest.json` and is not another
project's folder, and names the directory it read in `warnings`; it tries
no folder above or below. An answer without the draft means the server
read no project folder: pass `projectPath` (the extension project root)
and call again. Only when that answer has no draft either, write
`STORE.md` from the shape above and the manifest, and put every data-use and privacy row to the owner yourself
(Writing the first file, above). The draft writes nothing;
it hands the agent the file to save, the lines to write and the rows to put
to the owner:

- `file`: `STORE.md`, the file the draft is for.

- `exists`: whether the project already has a `STORE.md`.
- `storeMd`: present only when the project has no `STORE.md` and a line was
  read for it. A file to save as it is at the project root, holding the
  manifest's own name and summary (`_locales` messages resolved) under
  `## Listing`, and the `prefilledFrom` lines when there are any.
- `fromCode`: the lines read from the manifest, each with `field` (the
  listing field), `line`, `section`, `stores`, `value` and `from` (the file
  and key it came from). When
  `STORE.md` exists, add these lines under `## Listing` yourself.
- `prefilledFrom`: present only when the project holds a
  `CHROMEWEBSTORE.md`. The owner's own lines read from it: `file`, `fields`,
  `lines` (the same shape as `fromCode`, each under the `section` it names),
  `stillEmpty` (the Chrome fields no line fills yet), `notMapped` (what was
  not taken from it, its privacy answers among them) and a `say` line.
- `agentWrites`: the fields the agent writes itself: `- Description:`,
  an App Store name only when the manifest name is over 30 characters, the
  subtitle, `- Search terms:`, the single purpose, the permission
  justifications, reviewer notes, certification notes and release notes.
  Each carries its `line`, the `section` it goes under, the `stores` that
  read it, `limit` (the parser's own limit) and `facts`, the code facts to
  write it from (the manifest description, the surfaces it declares, the
  content script matches, the permissions to justify one bullet each, the
  package version and whether a CHANGELOG.md exists). Write each line inside
  its limit from those facts. A field two stores read from one section, such
  as the single purpose Chrome and Edge both read under `## Chrome Web
  Store`, is listed once.
- `ownerAnswers`: the data-use and privacy rows still open, each with `id`,
  `asks` (where the store asks it) and `codeFacts` only, never an answer
  field. The ids are `chrome.data_usage`, `chrome.remote_code`,
  `edge.privacy_policy_requirements`, `edge.data_usage`, `edge.remote_code`,
  `firefox.data_collection_permissions`, `safari.app_privacy`,
  `safari.age_rating` and `safari.content_rights`. The code facts are the
  manifest's permissions, host permissions and content script matches, the
  network call sites (`fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`,
  `EventSource`) and remote-code sites (`eval`, `new Function`, a remote
  script) with file and line, the hosts the source's URLs name, the Firefox
  declaration as the manifest writes it, and which folders were read (what
  the build ships: `src/` with `pages/`, `scripts/` and `public/`, or the
  root; never tests, `dist` or `node_modules`). For the age rating and
  content rights the code facts say nothing in the code answers them.
- `gallery`: one entry per store, below.
- `say`: the paragraph to follow. Nothing reaches a store until
  `sync-listing`.

A line `STORE.md` already carries is never drafted again, so a complete file
gets no `fromCode` or `agentWrites` for it.

**The owner answers every `ownerAnswers` row.** Cezar's ruling of
2026-11-01 (option A): Chrome's data usage and remote code answers, Edge's
privacy page, the Firefox data collection declaration, App Store App
Privacy, the age rating and content rights are declarations the owner
certifies to the store. Show the owner each row on its own, never two rows as one line: its
`asks` (where the store asks it) with its
`codeFacts`, quoted as they are (for example "the manifest asks for no
permissions" or "the source has 1 network call site: src/background.js:3
(fetch)"), and wait for the owner's own words. Never draft, propose or
preselect an answer for these rows, never write a `## Privacy and data use`
answer or a Firefox `data_collection_permissions` declaration the owner did
not state, and never write a PRIVACY.md. A row the owner has answered is no
longer listed.

### The gallery

`listingDraft.gallery` judges each store's screenshot folder before the
person looks. Per store it answers `store`, `folder`
(`store/screenshots/<store>`), `source` (`folder`, `store-md` when the
files come from the `- Screenshots` line in `STORE.md`, or `none`), `takes`
(the count and sizes the store accepts), `shots` and `ready`, with a `say`
line:

- Every PNG in the folder is measured from its own header: `shots[]` holds
  `file`, `size`, `clears` and, when it does not clear, `reason` (a size the
  store does not take, or an alpha channel the store refuses).
- `ready` is true only when the folder holds between the store's minimum and
  maximum and every file clears: Chrome 1 to 5 at 1280x800 or 640x400 with
  no alpha; Edge 1 to 6 at 1280x800 or 640x480; Firefox 0 to 10 at 1280x800,
  so an empty Firefox folder reads ready; the App Store 1 to 10 at 1280x800,
  1440x900, 2560x1600 or 2880x1800 with no alpha.
- An empty folder's `say` names the capture call that fills it at the
  store's size: `extension_screenshot store:"<store>"` on a live dev session
  (a Chromium session, or a Safari one for the App Store), one call per
  view. A refused file's `say` names the retake with the same call.
- When `ready`, `say` asks you to show the screenshots to the person for
  approval. The gallery is an answer, not a page.

## What each store asks for

The console's submission page and store card render the same rows as "What
<store> asks for". Required inputs first; the console, the guided first submission
or a store setting take the ones no STORE.md line can; screenshots go
through the Screenshots door.

| Store | Required | Optional |
| --- | --- | --- |
| Chrome Web Store | Connected developer account and the item created once by the guided first submission (console); `- Name:` (up to 75 characters); `- Summary:` (up to 132); `- Description:` (up to 16,000); `- Category:`; store icon (128x128 px PNG, from the manifest icons); screenshots (1 to 5, 1280x800 or 640x400 px, JPEG or 24-bit PNG, no alpha; the Screenshots door); `### Single purpose`; `### Permissions justification` (one reason per permission and per host, content script matches included); data usage disclosures and the remote code answer (the owner's answers; the guided first submission fills the Privacy tab); language (guided first submission); `- Visibility:` (the guided first submission sets the Distribution tab; a new item starts Public) | `- Privacy policy URL:` (required when the extension handles user data); `- Homepage:`; small promo tile 440x280 px, marquee promo tile 1400x560 px and a YouTube URL (guided first submission); test instructions (guided first submission) |
| Firefox Add-ons | Firefox Add-ons JWT issuer and secret (console); `browser_specific_settings.gecko.id` in the manifest (decide once); distribution channel (store setting; unset reads as unlisted); `data_collection_permissions` in the manifest (never prefilled); source code archive for a bundled build (store setting) with the build steps in `### Reviewer notes`; `### Reviewer notes`; `- Name:` (up to 50); `- Summary:` (up to 250); `- Description:`; `- Category:` (1 to 2); `- Support email:`; add-on icon (128x128 px or larger, from the manifest icons) | `- License:` (only for a listed version, which Firefox Add-ons refuses without one); screenshots (1280x800 px reads best; the Screenshots door); `- Homepage:`; `- Privacy policy URL:` (required when the add-on collects or transmits user data); `### Release notes` |
| Edge Add-ons | Publish API client id and key and the product created once by the guided first submission (console); `- Name:` (up to 45, from the manifest); `- Summary:` (up to 250); `- Description:` (up to 10,000); `- Category:`; store logo 300x300 px PNG (guided first submission, resized on this machine from the largest manifest icon); screenshots (up to 10, 640x480 or 1280x800 px; at least 1 here; the Screenshots door); `- Support email:`; privacy policy requirements and mature content (the owner's answers; guided first submission) | `- Privacy policy URL:` (mandatory when the extension handles personal information); `- Homepage:`; `- Search terms:` (up to 7); `### Certification notes`; small 440x280 px and large 1400x560 px promotional tiles and a YouTube URL (guided first submission) |
| App Store (Safari) | App Store Connect API key with the App Manager role (console); two bundle identifiers, `<bundle id>` and `<bundle id>.extension` (store setting; decide once); two distribution certificates and two provisioning profiles (console: Mint signing assets); the app record created once by the guided first submission (name, primary language, bundle ID, SKU); `- Name:` (up to 30); `- Description:` (up to 4,000); `- Category:` (error 90242 without it); support URL (the project's feedback URL); `- Privacy policy URL:` (every app); screenshots (1 to 10 macOS screenshots at exactly 1280x800, 1440x900, 2560x1600 or 2880x1800 px, RGB with no alpha channel, showing the extension running in Safari; the Screenshots door); app icon (1024x1024 px, stamped from the largest manifest icon); age rating (none by default, `### Age rating` bullets override); content rights (listing push); `- Review contact name|email|phone:` and `### Reviewer notes` under `## Safari`; App Privacy answers (the owner's; the guided first submission fills them); price and availability (listing push) | `- Summary:` as the subtitle (up to 30); `- Search terms:` as keywords (up to 100 characters); `- Homepage:` as the marketing URL; `### Release notes` as What's New |

## What gets submitted automatically

At submission time these fields are read from the file and sent with the
submission; explicit flags or config values win over the file:

| Store section | `###` field | Sent as |
| --- | --- | --- |
| Firefox | Reviewer notes | Firefox Add-ons `approval_notes` |
| Firefox | Release notes | Firefox Add-ons `release_notes` |
| Edge | Certification notes | Edge submission `notes` |

The Chrome Web Store accepts no listing metadata over its API, so the whole
Chrome section goes in through the guided first submission, which fills the
item's tabs in the owner's account. Its shape mirrors the `CHROMEWEBSTORE.md`
convention other agent tooling expects, so an agent looking for that file's
sections finds them here.

Keep one file. When a project already has a `CHROMEWEBSTORE.md`, or another
skill in the session asks for one, carry its listing copy, permission
justifications, single purpose and version history into `STORE.md` (the
shared sections and `## Chrome Web Store`) and maintain them there: the
submission, `sync-listing` and the preflight read `STORE.md` and never
the other file (the STORE.md draft offers its lines once, as
`prefilledFrom`), so copy left in it reaches no store. Its privacy section
does not carry over as written; those rows stay the owner's (see The
STORE.md draft). If the person wants to keep `CHROMEWEBSTORE.md`, leave it a
copy of the Chrome section and keep it out of the zip.

What that means in practice:

- `sync-listing` for Chrome records the listing on extension.dev and sends
  nothing to Google, whose API takes no listing. The guided first
  submission fills the item's Store listing, Privacy, Distribution and Test
  instructions tabs from that record in the owner's account, and
  `first-submission: true` refills a finished fill after a listing change.
  The owner never pastes fields on the store's site.
- The preflight reads every dashboard-only Chrome field as `unknown`, with
  its tab and the item's dashboard address, never as `have`. Google's API
  answers the item's review state, nothing on the listing.
- `- Visibility:` is the audience the project intends: `public`,
  `unlisted` or `private` (trusted testers). Without the line the intent
  is `unlisted`, the least public option. A new item starts **Public** on
  the Distribution tab, so the preflight warns until Chrome itself confirms
  the intent. Set Visibility there before the first review.
- Every host the production Chrome package reaches, content script
  `matches` included, needs a bullet under `### Permissions justification`
  that names the host. The preflight names each uncovered pattern from the
  built package, and flags a `localhost` or `127.0.0.1` match in a
  production build as a review risk: keep development-only matches out of
  the production manifest.

Two facts about where the file is read from, both of which have bitten people:

- **The submission reads `STORE.md` from the project's source repository at
  the built commit**, not from the working directory. An uncommitted or
  unpushed edit does not travel with the submission. Commit and push the
  file, then rebuild, then submit.
- **`extension_submit` checks the local copy and warns**, and the warning is
  worth acting on. Its parser is a pinned port of the one the real submission
  runs, held to the original by a test that replays both implementations over
  the same corpus, so "no Firefox reviewer notes" here means no Firefox
  reviewer notes there. Section headings are matched the same way in both:
  `## Firefox Add-ons`, `## firefox-amo` and `## AMO` all resolve to Firefox,
  and the `###` field heading is matched by prefix.

## Maintenance rules

Update `STORE.md` in the same change that makes it stale:

- **Manifest changed** (`permissions`, `host_permissions`,
  `content_scripts`): revisit every justification. Each permission and
  each host gets a specific, plain-English reason; "needed for the
  extension to work" fails review on every store.
- **The manifest grants `'wasm-unsafe-eval'`**: the listing should be able
  to explain it like a permission. Add one bullet under
  `### Permissions justification` that names what the WebAssembly module
  does and says the binary ships inside the package (shape:
  "`'wasm-unsafe-eval'` (content security policy): compiles the bundled
  SQLite module that stores snippets locally; no code is fetched at run
  time."), and say the same in the Firefox `### Reviewer notes`, naming the
  package the binary comes from. Chrome's remote code answer stays the
  owner's: quote where the binary is loaded from as the code fact.
- **User-facing behavior changed**: refresh the listing copy and bump the
  last-updated date.
- **New release**: add a version history entry and rewrite the release
  notes section for the new version.
- **Data handling changed**: quote the new code facts to the owner and ask
  for a fresh privacy section, policy and Firefox
  `data_collection_permissions` declaration before submitting; the three
  must agree, and only the owner writes them (see The STORE.md draft).
- **Store rejection**: record the reason and the fix in version history, so
  the next submission does not repeat it.

## Hygiene

- Track the file in git; it is part of the project, not a scratch note.
- Exclude it from the extension zip (the `--zip` flag already packages only
  `dist/<browser>/`, so the default build is safe).
- Never put real user credentials in it; reviewer test accounts are
  throwaway by construction.
