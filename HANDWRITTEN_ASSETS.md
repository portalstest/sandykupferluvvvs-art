# Adding Handwritten Category & Link Files

This site is built so you can drop in Sandy's handwritten text scans (PNG, JPG, WebP, or SVG) for every navigation link, logo, section header, and social link without changing any layout code.

## 1. Drop your files into `assets/handwritten/`

Recommended file names:

```text
assets/handwritten/
├── logo.png                   # "SANDY KUPFER" wordmark (already linked to her current logo)
├── work.png                   # Top-right nav: WORK
├── shop.png                   # Top-right nav: SHOP
├── bio.png                    # Top-right nav: BIO
├── contact.png                # Top-right nav: CONTACT
├── selected-exhibitions.png   # Optional top-left header: SELECTED EXHIBITIONS:
├── education.png              # Optional top-left header: EDUCATION:
├── links.png                  # Optional top-left header: LINKS:
├── instagram-paints.png       # Optional social link: @SANDYKUPFERPAINTS
└── instagram-iluvvvlife.png   # Optional social link: @ILUVVVLIFE
```

## 2. Point `data/site-data.js` to each file

Open `data/site-data.js` and fill in the `src` field for each slot you have ready:

```js
nav: {
  work: {
    src: "assets/handwritten/work.png",
    label: "WORK",
    height: 22,
  },
  shop: {
    src: "assets/handwritten/shop.png",
    label: "SHOP",
    height: 22,
  },
  bio: {
    src: "assets/handwritten/bio.png",
    label: "BIO",
    height: 22,
  },
  contact: {
    src: "assets/handwritten/contact.png",
    label: "CONTACT",
    height: 22,
  },
}
```

## 3. Tips for best results

- **No background removal needed**: Black ink on clean white paper blends seamlessly into the `#ffffff` page because `.handwritten-img` uses `mix-blend-mode: multiply`.
- **Active link styling**: When a handwritten nav item is active, its ink automatically shifts to electric blue (`#0000ff`) with a matching underline, preserving the `christaylor.digital` active-route cue.
- **Visual balancing**: Adjust each slot's `height` (in px) in `data/site-data.js` if one handwritten word looks slightly taller or shorter than its neighbors.
- **Automatic fallback**: Any slot left as `src: ""` (or whose file is missing) falls back cleanly to underlined Helvetica Neue text.
