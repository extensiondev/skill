# Store metadata

Last updated: 2026-11-28

## Listing

- Name: Quote Keeper
- Summary: Save quotes from any page with a right click and browse them in the popup.
- Description:

  Quote Keeper keeps the lines worth remembering.

  Select text on any page, right-click and choose "Save quote to Quote
  Keeper". Open the toolbar popup to read the quotes you have saved.

- Category: Productivity
- Support email: support@quotekeeper.example
- Homepage: https://quotekeeper.example
- Search terms: quotes, notes, reading, highlights

## Privacy and data use

Answered by the owner on 2026-11-28.

- Privacy policy URL: https://quotekeeper.example/privacy
- Chrome data usage: the owner answered it on the Chrome Web Store Privacy tab.
- Chrome remote code: the owner answered it on the Chrome Web Store Privacy tab.
- Firefox data collection: the owner wrote the declaration in src/manifest.json.
- Edge privacy policy, data usage and remote code: the owner answered them on the Partner Center Privacy page.
- App Store privacy, age rating and content rights: the owner answered them in App Store Connect.

## Chrome Web Store

- Visibility: unlisted

### Permissions justification

- storage: saves the quotes the user chooses to keep.
- contextMenus: adds the "Save quote to Quote Keeper" item to the right-click menu on selected text.

### Single purpose

Save quotes selected on web pages and show them in the toolbar popup.

## Firefox Add-ons

- Add-on ID: quote-keeper@quotekeeper.example
- License: MIT

### Reviewer notes

To test: select text on any page, right-click, choose "Save quote to Quote
Keeper", then open the toolbar popup. No account is needed.

To build from source: `npm install`, then
`npm run build -- --browser=firefox`. The output is `dist/firefox/`.

### Release notes

Quotes now show newest first in the popup.

## Edge Add-ons

### Certification notes

To test: select text on any page, right-click, choose "Save quote to Quote
Keeper", then open the toolbar popup. No account is needed.

## Safari

- Subtitle: Save the lines worth keeping

### Reviewer notes

To test: turn the extension on in Safari Settings, select text on any page,
right-click, choose "Save quote to Quote Keeper", then open the toolbar
popup. No account is needed.

## Screenshots

One 1280x800 PNG per store, under `store/screenshots/<store>/`.

## Version history

- 1.2.0 (2026-11-28): quotes show newest first. Not submitted yet.
- 1.1.0 (2026-10-02): first version on all four stores.
