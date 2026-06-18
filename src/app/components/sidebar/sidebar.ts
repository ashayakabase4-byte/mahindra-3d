import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { XUV700_360_ROUTE } from '../../constants/showcase';

import { MahindraLogoComponent } from '../mahindra-logo/mahindra-logo';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, MahindraLogoComponent],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent {
  readonly xuv360Route = XUV700_360_ROUTE;

  constructor(
    public userService: UserService,
    private router: Router
  ) {}

  logout() {
    this.userService.logout();
    this.router.navigate(['/showroom']);
  }
}
