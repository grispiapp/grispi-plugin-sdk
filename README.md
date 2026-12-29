# Grispi Plugin SDK

[Documentation](https://grispiapp.github.io/grispi-plugin-sdk/)

## Usage

Call plugins:

```html
<script src="https://grispi.app/grispi-plugin-sdk/v1.1.0/grispi-plugin.js"></script>
<script src="https://grispi.app/grispi-plugin-sdk/v1.1.0/grispi-call-plugin.js"></script>
```

Right panel apps:

```html
<script src="https://grispi.app/grispi-plugin-sdk/v1.1.0/grispi-app.js"></script>
```

## Release

Develop on `master`. The SDK is in `src/` and the documentation is in `docs/`. To release, push a tag:

```bash
git tag v1.2.0
git push origin v1.2.0
```

The release workflow replaces `__VERSION__` with the tag version and publishes the files to the `gh-pages` branch, in a folder with the name of the tag. A published version cannot be released again.

The unversioned files in the root of `gh-pages` are frozen. They are there only for existing plugins.
