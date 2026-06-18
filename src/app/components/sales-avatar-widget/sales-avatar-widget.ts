import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { SalesAvatarService } from '../../services/sales-avatar.service';
import { UserService } from '../../services/user.service';
import { XUV700_360_ROUTE } from '../../constants/showcase';

@Component({
  selector: 'app-sales-avatar-widget',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="sales-widget" *ngIf="userService.isLoggedIn && !isHiddenRoute">
      <button type="button" class="widget-fab" (click)="togglePanel()" [class.speaking]="salesAvatar.isSpeaking">
        <span class="fab-icon">👨‍💼</span>
        <span class="fab-pulse" *ngIf="!panelOpen"></span>
      </button>

      <div class="widget-panel glass" *ngIf="panelOpen">
        <div class="panel-header">
          <strong>{{ salesAvatar.executiveName }}</strong>
          <span>Your showroom executive</span>
          <button type="button" class="close-btn" (click)="panelOpen = false">✕</button>
        </div>
        <p class="panel-msg">Hi! I can guide you around the virtual showroom, explain vehicle features, or calculate ownership costs.</p>
        <div class="panel-actions">
          <button type="button" (click)="go('/ai-assistant')">💬 Talk to {{ salesAvatar.executiveName.split(' ')[0] }}</button>
          <button type="button" (click)="openXuv360()">🏎️ XUV700 360° View</button>
          <button type="button" (click)="go('/ownership-cost')">💰 Ownership Cost</button>
          <button type="button" (click)="go('/my-account', { tab: 'booking' })">📅 Test Drive</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sales-widget {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      z-index: 1000;
    }
    .widget-fab {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: 2px solid rgba(39, 85, 177, 0.45);
      background: linear-gradient(135deg, #1e293b, #0f172a);
      cursor: pointer;
      position: relative;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
      transition: transform 0.2s;
    }
    .widget-fab:hover { transform: scale(1.08); }
    .widget-fab.speaking { border-color: #2755B1; animation: fab-pulse 1s infinite; }
    .fab-icon { font-size: 24px; }
    .fab-pulse {
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 2px solid rgba(119, 66, 198, 0.35);
      animation: ring 2s infinite;
    }
    .glass {
      background: rgba(8,10,24,0.92);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.6);
    }
    .widget-panel {
      position: absolute;
      bottom: 68px;
      right: 0;
      width: 260px;
      padding: 1rem;
    }
    .panel-header {
      position: relative;
      margin-bottom: 0.65rem;
    }
    .panel-header strong {
      display: block;
      font-size: 12px;
      color: #fff;
    }
    .panel-header span {
      font-size: 9px;
      color: #64748b;
    }
    .close-btn {
      position: absolute;
      top: 0;
      right: 0;
      background: none;
      border: none;
      color: #64748b;
      cursor: pointer;
      font-size: 12px;
    }
    .panel-msg {
      font-size: 10px;
      color: #94a3b8;
      line-height: 1.45;
      margin-bottom: 0.75rem;
    }
    .panel-actions {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .panel-actions button {
      text-align: left;
      padding: 0.45rem 0.65rem;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.06);
      background: rgba(255,255,255,0.03);
      color: #e2e8f0;
      font-size: 10px;
      font-weight: 600;
      cursor: pointer;
    }
    .panel-actions button:hover {
      border-color: rgba(39, 85, 177, 0.45);
      background: rgba(13, 45, 120, 0.2);
    }
    @keyframes ring {
      0% { transform: scale(1); opacity: 1; }
      100% { transform: scale(1.3); opacity: 0; }
    }
    @keyframes fab-pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(39, 85, 177, 0.4); }
      50% { box-shadow: 0 0 0 8px rgba(39, 85, 177, 0); }
    }
  `]
})
export class SalesAvatarWidgetComponent {
  panelOpen = false;

  constructor(
    public salesAvatar: SalesAvatarService,
    public userService: UserService,
    private router: Router
  ) {}

  get isHiddenRoute(): boolean {
    const url = this.router.url;
    return url.includes('/ai-assistant') || url.includes('/showroom') && !this.userService.isLoggedIn;
  }

  togglePanel() {
    this.panelOpen = !this.panelOpen;
  }

  go(route: string, query?: Record<string, string>) {
    this.panelOpen = false;
    this.router.navigate([route], { queryParams: query });
  }

  openXuv360() {
    this.panelOpen = false;
    this.router.navigate([XUV700_360_ROUTE]);
  }
}
