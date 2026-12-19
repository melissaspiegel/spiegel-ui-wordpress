import { css } from 'lit';

export const shellStyles = css`
  :host {
    display: block;
    min-height: 100dvh;
    font-family: var(--spiegel-font-family);
    color: var(--spiegel-on-surface);
  }

  header {
    min-height: var(--spiegel-header-height);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spiegel-space-md);
    padding: 12px 24px;
    border-bottom: 1px solid var(--spiegel-border);
    background: var(--spiegel-surface);
  }

  .brand {
    font-size: 22px;
    font-weight: 600;
  }

  .layout {
    display: grid;
    grid-template-columns:
      var(--spiegel-sidebar-width) minmax(0, 1fr);

    min-height: calc(
      100dvh - var(--spiegel-header-height)
    );
  }

  aside {
    padding: var(--spiegel-space-lg);
    border-right: 1px solid var(--spiegel-border);
    background: rgb(
      var(--mdui-color-surface-container-low)
    );
  }

  nav {
    display: flex;
    flex-direction: column;
    gap: var(--spiegel-space-xs);
  }

  nav h2 {
    margin: 20px 12px 8px;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  nav a {
    display: block;
    padding: 12px 16px;
    border-radius: 24px;
    color: inherit;
    text-decoration: none;
  }

  nav a:hover {
    background: rgb(
      var(--mdui-color-secondary-container)
    );
  }

  nav a:focus-visible {
    outline: 2px solid var(--spiegel-primary);
    outline-offset: 2px;
  }

  main {
    min-width: 0;
    padding: clamp(20px, 4vw, 48px);
  }

  @media (max-width: 768px) {
    .layout {
      grid-template-columns: 1fr;
    }

    aside {
      border-right: 0;
      border-bottom: 1px solid var(--spiegel-border);
    }

    nav {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
    }

    nav h2 {
      width: 100%;
    }
  }
`;