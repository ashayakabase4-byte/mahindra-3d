import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CarDataService, Vehicle } from '../../services/car-data.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-service',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './service.html',
  styleUrl: './service.css'
})
export class ServicePortalComponent implements OnInit {
  vehicles: Vehicle[] = [];
  selectedCarId = 'xuv700';
  selectedInterval = '10000';

  // Mock Manual downloads
  manuals = [
    { name: 'XUV700 Owner\'s Interactive Manual', size: '14.2 MB', ver: 'v2.1', link: '#' },
    { name: 'Scorpio-N Quick Reference User Guide', size: '8.4 MB', ver: 'v1.4', link: '#' },
    { name: 'Thar 4x4 Off-Road Technical Manual', size: '18.9 MB', ver: 'v3.2', link: '#' },
    { name: 'BE.05 EV Battery & Safety Directives', size: '6.1 MB', ver: 'v1.0', link: '#' }
  ];

  // Service Intervals
  intervals = [
    { value: '10000', label: '10,000 km / 1 Year' },
    { value: '20000', label: '20,000 km / 2 Years' },
    { value: '30000', label: '30,000 km / 3 Years' }
  ];

  // Current selected checklist
  currentChecklist: string[] = [];
  estimatedCost = 0;

  constructor(
    private carDataService: CarDataService,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.vehicles = this.carDataService.vehicles;
    this.updateChecklist();
  }

  updateChecklist() {
    const isElectric = this.selectedCarId === 'be_6' || this.selectedCarId === 'xev_9e';

    if (this.selectedInterval === '10000') {
      this.estimatedCost = isElectric ? 2500 : 4800;
      this.currentChecklist = isElectric ? [
        'High-Voltage Cable Insulation Diagnostic test',
        'Battery Cell voltage balancing validation check',
        'Coolant fluid level verification for Motor & Inverter',
        'Brake pad wear inspection & electronic system diagnosis',
        'HVAC cabin air filter diagnostic replacement',
        'Tire rotation & computer wheel balance check'
      ] : [
        'Engine oil replacement & oil filter renewal',
        'Air intake filter cleaning / replacement',
        'Brake pad wear and brake fluid levels check',
        'Coolant and washer fluid topping up',
        'Battery voltage diagnostics & terminals greasing',
        'Suspension bushes & steering linkage visual check'
      ];
    } else if (this.selectedInterval === '20000') {
      this.estimatedCost = isElectric ? 4200 : 7800;
      this.currentChecklist = isElectric ? [
        'HV Cell Diagnostic test & detailed health report',
        'Gearbox oil replacement for single-speed reducer',
        'Coolant flushing and new EV fluid replacement',
        'Brake pads replacement & caliper sliders lubrication',
        'Wheel alignment check & tire wear profile analysis',
        'ADAS camera sensor calibration verification'
      ] : [
        'Engine oil & oil filter replacement',
        'Fuel filter element renewal (recommended)',
        'Spark plugs gap inspection / replacement (for Petrol)',
        'Wheel alignment & tire rotation setup',
        'Cabin AC filter replacement & evaporator sanitization',
        'Brake fluid flushing & system bleeding check'
      ];
    } else {
      this.estimatedCost = isElectric ? 5500 : 12500;
      this.currentChecklist = isElectric ? [
        'Full IN-GLO software flashing & firmware update',
        'HV battery safety relief valves verification',
        'Battery coolant system pressure test',
        'Complete suspension bushings & shock absorbers inspection',
        'Steering gear rack & tie rods torque verification',
        'Full OBD diagnostic log analysis & fault reset'
      ] : [
        'Complete transmission gearbox oil replacement',
        'Engine drive belt & belt tensioners renewal',
        'Engine coolant flushing and radiator cleaning',
        'Brake disc inspection & pads replacement',
        'Suspension ball joint & control arms replacement (if worn)',
        'Comprehensive ECU diagnostic logging'
      ];
    }

    this.userService.addXP(2);
  }

  downloadManual(manualName: string) {
    this.userService.addXP(5);
    this.userService.unlockAchievement('Manual Explorer');
    alert(`Downloading manual: ${manualName}\nYour download is starting in the background.`);
  }
}
