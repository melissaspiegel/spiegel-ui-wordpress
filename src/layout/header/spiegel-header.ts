import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';

import 'mdui/components/button.js';

import { headerStyles } from './header.styles.js';

@customElement('spiegel-header')
export class SpiegelHeader extends LitElement {
  static styles = headerStyles;

  @state()
  private darkMode = false;

  connectedCallback() {
    super.connectedCallback();

    const saved = localStorage.getItem('spiegel-theme');

    this.darkMode = saved
      ? saved === 'dark'
      : window.matchMedia(
          '(prefers-color-scheme: dark)'
        ).matches;

    this.applyTheme();
  }

  private applyTheme() {
    const root = document.documentElement;

    root.classList.remove(
      'mdui-theme-light',
      'mdui-theme-dark',
      'mdui-theme-auto'
    );

    root.classList.add(
      this.darkMode
        ? 'mdui-theme-dark'
        : 'mdui-theme-light'
    );
  }

  private toggleTheme() {
    this.darkMode = !this.darkMode;

    this.applyTheme();

    localStorage.setItem(
      'spiegel-theme',
      this.darkMode ? 'dark' : 'light'
    );
  }

  render() {
    return html`
      <div class="header">
        <a class="brand" href="#overview">
          Spiegel UI
        </a>

        <div class="actions">
          <mdui-button
            variant="tonal"
            @click=${this.toggleTheme}
          >
            ${this.darkMode ? 'Light mode' : 'Dark mode'}
          </mdui-button>
        </div>
      </div>
    `;
  }
}