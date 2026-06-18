import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { XUV700_360_VIEW_URL } from '../../constants/showcase';

@Component({
  selector: 'app-xuv360-view',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './xuv360-view.html',
  styleUrl: './xuv360-view.css'
})
export class Xuv360ViewComponent {
  readonly viewUrl = XUV700_360_VIEW_URL;
  readonly safeViewUrl: SafeResourceUrl;

  constructor(sanitizer: DomSanitizer) {
    this.safeViewUrl = sanitizer.bypassSecurityTrustResourceUrl(XUV700_360_VIEW_URL);
  }
}
