# Save images and screenshots from Chrome

This is an unpacked extension for one owner. It requires the capture Worker and Access configuration below. Loading the extension does not deploy them.

1. In desktop Chrome 130 or later, open `chrome://extensions`, enable Developer mode and choose **Load unpacked**. Select this repository’s `extension` directory. There’s no build step or store listing.
2. Open **Save to Taste** from Extensions and choose **Sign in to Taste**, or right-click an image and choose **Save to Taste**. Complete Taste’s owner sign-in and choose **Connect Chrome**. Close the window to cancel.
3. Right-click a PNG, JPEG or WebP and choose **Save to Taste**. Chrome shows the receipt with **Open in Taste**. The extension button also shows the last result in this browser session. A repeat says **Already saved**. A changed version gets a version number.

For screenshots, right-click the page background and open **Save to Taste**:

- **Save visible area to Taste** saves the active tab’s viewport, not the browser controls or content below the fold.
- **Save region to Taste** lets you drag in either direction. Release to save, or press Escape to cancel. Chrome removes the overlay and crops the PNG locally. Only the crop goes to Taste.

Both save the page address, viewport size, pixel ratio and scroll position. Regions also record the rectangle. Changing the pixels at the same address and geometry creates a version. Moving the rectangle creates a separate save. Stay on the same page without scrolling or resizing until capture finishes. Chrome limits captures to two per second. If capture fails, wait a moment and try again.

For a clicked image the extension sends one image, its media URL and the page address. On X it prefers the clicked photo’s permalink and handle, then an unambiguous surrounding post, then the post page. Without a match, it leaves credit empty. It does not read bookmarks or monitor browsing.

Only Taste and X’s image CDN have standing host permissions. The menu gesture grants temporary access to the active site. Image downloads omit credentials and reject redirects. Other CDNs must allow the request. Inaccessible, unsupported or oversized images fail without a substitute screenshot. Retry by right-clicking again. On expired access Chrome prompts to reconnect and retries the same pick once. There is no persistent offline queue.

## Operator setup

Follow [the capture API guide](capture-api.md), including both D1 migrations. Protect `/api/chrome/authorize` with the owner’s Access application. Forward `/api/chrome/token` and bearer capture requests directly to the Worker without an interactive Access redirect. Never log authorization query strings, token responses or headers.

Chrome opens its identity window with a random state and S256 challenge. Owner approval posts to the same address. The Worker redirects only to `https://kkljkkdilfgkfbfkcfknlegojcigibhf.chromiumapp.org/`, derived from the **public** key in `manifest.json`. A single-use code expires in 60 seconds. The extension checks state and exchanges the code and verifier for a 90-day Chrome grant. Only trusted extension contexts can read its local storage. Removing the extension clears local data; revoke the connection through the owner API to invalidate it server-side. Clear outstanding `chrome_codes` as well as grants before changing owners.

Run `npm test` for consent, replay, expiry, attribution and receipt checks. For a browser check use an isolated profile, test owner and disposable Worker, D1 and R2. Right-click photo 3 of a four-image fixture, compare the stored bytes with that file and check the `/photo/3` link. Repeat, expire the connection, repeat again and reconnect. Expect a single capture and object, not three.
