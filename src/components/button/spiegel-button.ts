import { LitElement, html } from 'lit';
import 'mdui/components/button.js';

import { buttonStyles } from './button.styles.js';

export class SpiegelButton extends LitElement {
  static styles = buttonStyles;

  private handleClick() {
    this.dispatchEvent(
      new CustomEvent('spiegel-click', {
        bubbles: true,
        composed: true,
      })
    );
  }

  render() {
    return html`
      <mdui-button
        variant="filled"
        @click=${this.handleClick}
      >
        <slot>Click me</slot>
      </mdui-button>
    `;
  }
}

customElements.define('spiegel-button', SpiegelButton);