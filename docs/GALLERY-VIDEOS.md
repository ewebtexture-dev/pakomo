# Gallery videos

In Admin → Gallery albums, create or edit an album. Under **Add videos**:

- Upload your own MP4 or WebM files (up to 50 MB each). H.264/AAC MP4 is recommended for browser compatibility. Files stay in persistent Hostinger uploads.
- Select YouTube and paste a video, Shorts, share, or embed link.
- Select Instagram and paste a public post or Reel link. The post must allow embedding.
- Select Own video URL to use an HTTPS MP4/WebM URL hosted elsewhere.

Click **Add video** for links. Each video supports a title, description, optional thumbnail, ordering, enabled/draft status, and a publication date. Save the album as a draft or publish it. Photos and videos can share an album; video-only albums do not require a cover image. YouTube supplies a default thumbnail, while other videos show a play card unless a thumbnail is supplied.

Visitors open a video from the gallery card and use the player controls. YouTube and Instagram also offer an external viewing link. Availability of embedded social videos depends on the original publisher and platform restrictions.

Validation: `node scripts/check-gallery-media.mjs`, `npm run lint`, `npm run typecheck`, and `npm run build`. GitHub `main` uses the existing Hostinger automatic deployment connection. Preserve the live private database, uploads, and environment settings during deployment.
