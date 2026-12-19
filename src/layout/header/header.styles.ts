import { css } from 'lit';

export const headerStyles = css`
  :host {
    display: block;
    font-family: var(--spiegel-font-family);
  }

  .header {
    box-sizing: border-box;
    min-height: var(--spiegel-header-height);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--spiegel-space-md);
    padding: 12px 24px;

    background: var(--spiegel-surface);
    color: var(--spiegel-on-surface);

    border-bottom: 1px solid var(--spiegel-border);
  }

  .brand {
    font-size: 22px;
    font-weight: 600;
    color: inherit;
    text-decoration: none;
  }

  .brand:focus-visible {
    outline: 2px solid var(--spiegel-primary);
    outline-offset: 4px;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: var(--spiegel-space-sm);
  }
`;