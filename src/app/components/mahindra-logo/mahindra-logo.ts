import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-mahindra-logo',
  standalone: true,
  template: `
    <span class="logo-wrap" [class.full-wordmark]="variant === 'full'">
      <img
        [src]="variant === 'full' ? fullLogoSrc : symbolSrc"
        [class]="size"
        alt="Mahindra"
        loading="eager"
      />
    </span>
  `,
  styles: [`
    :host { display: inline-flex; align-items: center; }
    .logo-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      line-height: 0;
    }
    img {
      object-fit: contain;
      display: block;
      width: auto;
      max-width: 100%;
      height: auto;
    }
    /* Twin Peaks M symbol only — transparent, no white box */
    .sm { height: 22px; }
    .md { height: 32px; }
    .lg { height: 44px; }
    .xl { height: 56px; }
    .splash { height: clamp(48px, 9vw, 72px); }
    /* Full logo with wordmark (optional) */
    .full-wordmark .sm { height: 24px; }
    .full-wordmark .md { height: 36px; }
    .full-wordmark .lg { height: 48px; }
    .full-wordmark .xl { height: 64px; }
    .full-wordmark .splash { height: clamp(56px, 10vw, 88px); }
  `]
})
export class MahindraLogoComponent {
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' | 'splash' = 'md';
  /** symbol = Twin Peaks M only (default) | full = symbol + mahindra wordmark */
  @Input() variant: 'symbol' | 'full' = 'symbol';
  /** @deprecated — symbol is transparent; no white background needed */
  @Input() onDark = false;

  symbolSrc = '/images/mahindra-symbol.svg';
  fullLogoSrc = '/images/mahindra-logo.png';
}
