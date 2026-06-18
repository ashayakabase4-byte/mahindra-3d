import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { CarDataService } from '../../services/car-data.service';
import { VIRTUAL_SHOWROOM_TITLE } from '../../constants/showcase';
import { MahindraLogoComponent } from '../mahindra-logo/mahindra-logo';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, MahindraLogoComponent],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  showroomTitle = VIRTUAL_SHOWROOM_TITLE;

  constructor(
    public userService: UserService,
    private carData: CarDataService
  ) {}

  get featuredVehicleName(): string {
    return this.carData.getShowcaseVehicle().name;
  }

  get xpPercentage(): number {
    return (this.userService.xpCurrent / this.userService.xpMax) * 100;
  }
}
