# Portfolio redesign — installation

From the existing spiegel-theme directory, review local changes, then extract
the archive. It replaces the previous page-portfolio.html and adds its scoped
style file and the existing generated PDF Studio artwork.

Add this to src/styles/index.css after its other local style imports (and before
any normal CSS rules):

    @import "./portfolio.css";

Or import ./styles/portfolio.css in src/main.ts after the existing style imports.

Run pnpm build and refresh /portfolio/. No other layout CSS needs to change.
Verify at desktop, tablet, and mobile widths, then check dark mode.

The PDF Studio image assumes the WordPress installation is at the domain root
and the active theme directory is spiegel-theme. If you later move either,
update the image URL or replace the image through the Site Editor with a Media
Library image. The graphic is decorative because the neighboring heading
identifies the project.

The portfolio is static template content for this first release. Unconfirmed
repository/demo URLs are omitted. No ACF field changes, new UI libraries, or
global theme stylesheet changes are included.

If the old portfolio stays visible, check for a previously customized template
or explicit page-template assignment in WordPress. Review/revert the relevant
customization only after backing it up. Do not reset unrelated templates.

No browser validation against the local WordPress site was possible. Check
that the custom MDUI button block matches the registered save output and that
the scoped CSS is loading.
