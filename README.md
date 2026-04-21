# NT Image Comparison

A small iframe-friendly image comparison build using `image-compare-viewer`. It starts in the middle with a clean vertical divider and circular handle. On desktop, the slider follows hover; on mobile, it can be grabbed.

## Commands

```sh
npm install
npm run dev
npm run build
```

## Iframe Embed

Build with `npm run build`, deploy the `dist` folder, then iframe `dist/index.html`.

The built folder also includes:

- `demo.html`: a host-page example with a full-width `16 / 9` iframe and a `9 / 16` portrait iframe.
- `HOWTO.md`: short instructions for editing `EDIT.js` inside the dist package.

The editable image paths, hotspot location, and hotspot copy live in `EDIT.js`. After build, update `dist/EDIT.js` before uploading or iframing the folder:

```js
window.imageComparisonConfig = {
  before: "./img_a.png",
  after: "./img_b.png",
  hotspot: {
    enabled: true,
    location: "left",
    icon: "./assets/iconhover.svg",
    text: "Use the slider in the centre to view the impacts of drought and flooding",
  },
};
```

Landscape:

```html
<iframe
  src="/image-comparison/index.html"
  title="Before and after image comparison"
  style="width: 100%; aspect-ratio: 16 / 9; border: 0; display: block;"
  loading="lazy"
></iframe>
```

Portrait:

```html
<iframe
  src="/image-comparison/index.html"
  title="Before and after image comparison"
  style="width: 100%; aspect-ratio: 9 / 16; border: 0; display: block;"
  loading="lazy"
></iframe>
```

Responsive host wrapper:

```html
<div class="comparison-frame">
  <iframe
    src="/image-comparison/index.html"
    title="Before and after image comparison"
    loading="lazy"
  ></iframe>
</div>

<style>
  .comparison-frame {
    container-type: inline-size;
  }

  .comparison-frame iframe {
    width: 100%;
    aspect-ratio: 16 / 9;
    border: 0;
    display: block;
  }

  @container (max-width: 520px) {
    .comparison-frame iframe {
      aspect-ratio: 9 / 16;
    }
  }
</style>
```

## Query Options

The iframe has sensible defaults using `img_a.png` and `img_b.png`. You can override them:

```html
<iframe
  src="/image-comparison/index.html?before=/before.jpg&after=/after.jpg&start=50&fit=cover"
  title="Before and after image comparison"
  style="width: 100%; aspect-ratio: 16 / 9; border: 0; display: block;"
></iframe>
```

Supported query params:

- `before`, `after`: image URLs.
- `beforeAlt`, `afterAlt`: image alt text.
- `beforeLabel`, `afterLabel`: visible labels, shown only when `labels=true`.
- `hover`: `true` or `false`. Default is `true`.
- `labels`: `true` or `false`. Default is `false`.
- `hotspot`: `true` or `false`. Default is `true`.
- `hotspotLocation` or `hotspotSide`: `left` or `right`. Default is `right`.
- `hotspotIcon`: SVG/image path for the hotspot icon. Default comes from `window.imageComparisonConfig`.
- `hotspotText`: hotspot copy. Default comes from `window.imageComparisonConfig`.
- `start`: starting split percentage from `0` to `100`. Default is `50`.
- `fit`: `cover` or `contain`.
- `mode`: `horizontal`, `vertical`, or `auto`. Default is `horizontal`.
- `controlColor`: divider color, for example `%23ffffff`.
