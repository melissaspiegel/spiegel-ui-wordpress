import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';

import { shellStyles } from './shell.styles.js';

@customElement('spiegel-shell')
export class SpiegelShell extends LitElement {
  static styles = shellStyles;

  render() {
    return html`
      <div class="layout">
        <aside>
          <nav aria-label="Design system navigation">
            <a href="#overview">Overview</a>

            <h2>Foundations</h2>

            <a href="#colors">Colors</a>
            <a href="#typography">Typography</a>

            <h2>Components</h2>

            <a href="#buttons">Buttons</a>
          </nav>
        </aside>

        <main>
          <slot></slot>
        </main>
      </div>
    `;
  }
}