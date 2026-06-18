import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService, TestDriveBooking } from '../../services/user.service';
import { CarDataService } from '../../services/car-data.service';

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string;
  date: string;
  status: 'Pending' | 'Contacted';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class AdminDashboardComponent implements OnInit {
  activeTab: 'admin' | 'analytics' = 'analytics';
  bookings: TestDriveBooking[] = [];

  // Admin Mock Inquiries
  inquiries: Inquiry[] = [
    { id: 'INQ_3092', name: 'Rohan Sharma', email: 'rohan.sharma@gmail.com', phone: '+91 98765 43210', interest: 'Thar Offroad Accessories Pack', date: '2026-05-30', status: 'Pending' },
    { id: 'INQ_1928', name: 'Neha Gupta', email: 'neha.gupta@outlook.com', phone: '+91 99123 45678', interest: 'XUV700 Level 2 ADAS Tech Details', date: '2026-05-29', status: 'Contacted' },
    { id: 'INQ_4882', name: 'Vikram Malhotra', email: 'vikram.m@techmahindra.com', phone: '+91 98223 99887', interest: 'BE.05 IN-GLO EV Platform Specs', date: '2026-05-28', status: 'Pending' }
  ];

  // Analytics Stats
  popularColors = [
    { name: 'Napoli Black', count: 184, hex: '#111111', percent: 34 },
    { name: 'Red Rage', count: 135, hex: '#dc2626', percent: 25 },
    { name: 'Electric Blue', count: 97, hex: '#2563eb', percent: 18 },
    { name: 'Satin Matte Gray', count: 70, hex: '#4b5563', percent: 13 },
    { name: 'Everest White', count: 54, hex: '#f8fafc', percent: 10 }
  ];

  popularVehicles = [
    { name: 'Thar', bookings: 342, percent: 85 },
    { name: 'Scorpio-N', bookings: 284, percent: 71 },
    { name: 'XUV700', bookings: 260, percent: 65 },
    { name: 'BE.05', bookings: 124, percent: 31 },
    { name: 'XUV 3XO', bookings: 98, percent: 24 }
  ];

  engagementStats = [
    { label: 'Total Showroom Visits', val: '4,892', change: '+24%' },
    { label: 'Configs Saved', val: '1,382', change: '+18%' },
    { label: 'Avg Session Duration', val: '14.2 min', change: '+9%' },
    { label: 'Test Drives Scheduled', val: '468', change: '+32%' }
  ];

  constructor(
    public userService: UserService,
    private carDataService: CarDataService
  ) {}

  ngOnInit() {
    this.refreshBookings();
    
    // Add mock bookings to admin lists if user has none, to make dashboard look populated
    if (this.userService.testDriveBookings.length === 0) {
      this.userService.bookTestDrive('thar', 'Mahindra Thar', 'LX Diesel 4x4', 'Sahyadri Off-road Hub, Pune', '2026-06-03', '03:30 PM - 04:30 PM');
      this.userService.bookTestDrive('xuv700', 'Mahindra XUV700', 'AX7 Premium', 'Twin Peaks Showroom, Mumbai', '2026-06-05', '10:00 AM - 11:00 AM');
      this.refreshBookings();
    }
  }

  refreshBookings() {
    this.bookings = this.userService.testDriveBookings;
  }

  setTab(tab: 'admin' | 'analytics') {
    this.activeTab = tab;
    this.userService.addXP(5);
  }

  deleteBooking(id: string) {
    this.userService.testDriveBookings = this.userService.testDriveBookings.filter(b => b.id !== id);
    this.refreshBookings();
    this.userService.addXP(5);
  }

  toggleInquiry(inq: Inquiry) {
    inq.status = inq.status === 'Pending' ? 'Contacted' : 'Pending';
    this.userService.addXP(5);
  }
}
