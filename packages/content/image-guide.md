# Museum images

The catalog uses 40 exhibit images and six room covers. Each public asset is a 1200 × 800 WebP smaller than 200,000 bytes, served from `apps/web/public/exhibits/`.

## Choose a historical image

Open the exhibit's [Wikimedia Commons search](./commons-searches.json), then open the individual file page. Use the original JPG or PNG, or export a PNG rendition of a freely licensed diagram. Record the credited creator, exact license name and version, and the permanent file-description URL in [credits.json](./credits.json). Use the photographer or illustrator named on that page. The uploader may be someone else. For a public-domain file, record the public-domain designation given there. Empty fields identify selections in progress.

The project center-crops, resizes and re-encodes source images. Follow any attribution wording and license-link requirements on the chosen file's page when displaying the credit. [Wikimedia Commons reuse guide](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia)

## Create an illustration

[Image prompts](./image-prompts.json) contains a complete prompt for each imagined exhibit and room cover. The covers use the `room-` prefix found in the catalog's `coverUrl`. Generated-image credits link to the corresponding prompt.

## Convert and review

From the repository root, after `npm ci`, run:

```sh
node packages/content/convert-images.cjs ./originals
```

Name each source after its exhibit slug or room cover stem, for example `black-hole-image-2019.jpg` or `room-space.png`. A room slug such as `space.png` also maps to `room-space.webp`. To keep the original Commons filenames, supply a JSON object such as `{"Black hole - Messier 87 crop.jpg":"black-hole-image-2019"}`:

```sh
node packages/content/convert-images.cjs ./originals ./apps/web/public/exhibits ./filenames.json
```

Inspect each **final WebP** after cropping. Update the exhibit's `imageAlt` to one sentence describing what remains visible. Use the file page to identify people, places or scientific objects that cannot be identified by sight alone.
