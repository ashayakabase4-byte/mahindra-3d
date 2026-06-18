import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { CarDataService, Vehicle } from '../../services/car-data.service';
import { UserService, TestDriveBooking } from '../../services/user.service';
import { ApiService } from '../../services/api.service';
import { MahindraLogoComponent } from '../../components/mahindra-logo/mahindra-logo';
import { SHOWCASE_VEHICLE_ID, SHOWCASE_VEHICLE_NAME } from '../../constants/showcase';

export interface TimeSlot {
  id: string;
  start: string;
  end: string;
  label: string;
  status: 'Available' | 'Booked';
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MahindraLogoComponent],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class CustomerDashboardComponent implements OnInit {
  activeTab: 'booking' | 'locator' | 'dashboard' = 'dashboard';
  vehicles: Vehicle[] = [];
  showcaseName = SHOWCASE_VEHICLE_NAME;

  bookCarId = SHOWCASE_VEHICLE_ID;
  bookVariant = 'AX7 Luxury Pack Diesel AT';
  bookShowroom = 'Mahindra Twin Peaks Concept Showroom, Mumbai';
  bookDate = '';
  minDate = '';
  bookSlot = '';
  bookingError = '';

  xuv700Variants = [
    'MX Diesel MT',
    'AX5 Diesel AT',
    'AX7 Petrol MT',
    'AX7 Petrol AT',
    'AX7 Diesel AT',
    'AX7 L Luxury Pack Diesel AT',
    'AX7 L Luxury Pack Petrol AT'
  ];

  showrooms = [
    'Mahindra Twin Peaks Concept Showroom, Mumbai',
    'Rise Automotive Premium Dealership, Delhi NCR',
    'Apex Mahindra Experience Center, Bangalore',
    'Mahindra World City Showroom, Chennai',
    'Sahyadri Off-road Hub & Dealership, Pune'
  ];

  timeSlots: TimeSlot[] = [];
  latestBooking?: TestDriveBooking;
  emailConfirmationSent = false;
  smsConfirmationSent = false;

  selectedCity = 'Mumbai';
  dealersList = [
    { name: 'Mahindra Twin Peaks Concept Showroom', address: 'Worli Sea Face, Mumbai', phone: '+91 22 2490 1441', hours: '9:00 AM - 8:00 PM', type: 'Sales & Service' },
    { name: 'Nahar Mahindra Motors', address: 'Andheri West, Mumbai', phone: '+91 22 6678 9890', hours: '9:30 AM - 7:30 PM', type: 'Sales' },
    { name: 'Rise Automotive Premium Dealership', address: 'Saket District Centre, New Delhi', phone: '+91 11 4160 5500', hours: '9:00 AM - 8:00 PM', type: 'Sales & Service' },
    { name: 'Noida Off-Roading Arena', address: 'Sector 63, Noida', phone: '+91 120 4556 700', hours: '9:00 AM - 6:00 PM', type: 'Service & Customization' },
    { name: 'Apex Mahindra Experience Center', address: 'Indiranagar Double Road, Bangalore', phone: '+91 80 4332 1000', hours: '9:00 AM - 8:30 PM', type: 'Sales, Service & 3D Lounge' },
    { name: 'Mahindra World City Showroom', address: 'GST Road, Chengalpattu, Chennai', phone: '+91 44 2746 0000', hours: '9:00 AM - 7:00 PM', type: 'Sales & Service' },
    { name: 'Sahyadri Off-road Hub & Dealership', address: 'Senapati Bapat Road, Pune', phone: '+91 20 6734 5500', hours: '9:30 AM - 7:30 PM', type: 'Sales, Service & Off-Road Track' }
  ];

  constructor(
    public userService: UserService,
    private carDataService: CarDataService,
    private route: ActivatedRoute,
    private api: ApiService
  ) {}

  ngOnInit() {
    this.vehicles = [this.carDataService.getShowcaseVehicle()];
    this.minDate = this.getDefaultDate();
    this.bookDate = this.minDate;

    this.route.queryParams.subscribe(params => {
      if (params['tab']) this.activeTab = params['tab'];
      if (params['tab'] === 'booking' || params['car']) {
        this.bookVariant = 'AX7 L Luxury Pack Diesel AT';
      }
    });

    this.refreshTimeSlots();
  }

  private getDefaultDate(): string {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  }

  onDateChange() {
    this.bookSlot = '';
    this.refreshTimeSlots();
  }

  refreshTimeSlots() {
    const day = new Date(this.bookDate).getDay();
    const isWeekend = day === 0 || day === 6;

    this.timeSlots = [
      { id: 's1', start: '10:00 AM', end: '11:00 AM', label: '10:00 AM - 11:00 AM', status: 'Available' },
      { id: 's2', start: '11:30 AM', end: '12:30 PM', label: '11:30 AM - 12:30 PM', status: isWeekend ? 'Booked' : 'Available' },
      { id: 's3', start: '02:00 PM', end: '03:00 PM', label: '02:00 PM - 03:00 PM', status: 'Available' },
      { id: 's4', start: '03:30 PM', end: '04:30 PM', label: '03:30 PM - 04:30 PM', status: day === 3 ? 'Booked' : 'Available' },
      { id: 's5', start: '05:00 PM', end: '06:00 PM', label: '05:00 PM - 06:00 PM', status: isWeekend ? 'Available' : 'Booked' },
      { id: 's6', start: '06:30 PM', end: '07:30 PM', label: '06:30 PM - 07:30 PM', status: 'Available' }
    ];
  }

  get availableSlotCount(): number {
    return this.timeSlots.filter(s => s.status === 'Available').length;
  }

  setTab(tab: 'booking' | 'locator' | 'dashboard') {
    this.activeTab = tab;
    this.userService.addXP(5);
  }

  selectSlot(slot: TimeSlot) {
    if (slot.status === 'Booked') return;
    this.bookSlot = slot.label;
    this.bookingError = '';
  }

  isSlotSelected(slot: TimeSlot): boolean {
    return this.bookSlot === slot.label;
  }

  submitBooking(event: Event) {
    event.preventDefault();
    this.bookingError = '';

    if (!this.bookDate) {
      this.bookingError = 'Please select a date for your test drive.';
      return;
    }
    if (!this.bookSlot) {
      this.bookingError = 'Please select an available time slot.';
      return;
    }

    const carObj = this.carDataService.getShowcaseVehicle();

    this.api.createBooking({
      email: this.userService.email,
      name: this.userService.username,
      carId: this.bookCarId,
      carName: carObj.name,
      variant: this.bookVariant,
      showroom: this.bookShowroom,
      date: this.bookDate,
      timeSlot: this.bookSlot
    }).subscribe(res => {
      if (res.success && res.booking) {
        this.latestBooking = res.booking as TestDriveBooking;
        this.userService.testDriveBookings.push(this.latestBooking);
      } else {
        this.latestBooking = this.userService.bookTestDrive(
          this.bookCarId, carObj.name, this.bookVariant,
          this.bookShowroom, this.bookDate, this.bookSlot
        );
      }

      this.emailConfirmationSent = true;
      this.smsConfirmationSent = !!this.userService.mobile;
      this.userService.addXP(40);
      this.userService.unlockAchievement('Pilot Pioneer');
    });
  }

  clearBookingConfirmation() {
    this.latestBooking = undefined;
    this.emailConfirmationSent = false;
    this.smsConfirmationSent = false;
    this.bookSlot = '';
    this.setTab('dashboard');
  }

  deleteSavedConfig(id: string) {
    this.userService.savedConfigurations = this.userService.savedConfigurations.filter(c => c.id !== id);
    this.userService.addXP(5);
  }

  filterDealers() {
    return this.dealersList.filter(d => d.address.includes(this.selectedCity));
  }

  formatDisplayDate(iso: string): string {
    if (!iso) return '';
    return new Date(iso + 'T12:00:00').toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  get xpPercentage(): number {
    return (this.userService.xpCurrent / this.userService.xpMax) * 100;
  }
}
