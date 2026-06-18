import { Injectable } from '@angular/core';

export interface SavedConfig {
  id: string;
  carId: string;
  carName: string;
  color: string;
  wheels: string;
  interior: string;
  accessoriesCount: number;
  totalPrice: number;
  date: Date;
}

export interface TestDriveBooking {
  id: string;
  carId: string;
  carName: string;
  variant: string;
  showroom: string;
  date: string;
  timeSlot: string;
  qrcode: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  isLoggedIn = false;
  username = 'Mahindra Guest';
  email = 'guest@mahindra-rise.com';
  selectedAvatar = '🔑';

  level = 1;
  xpCurrent = 0;
  xpMax = 100;

  savedConfigurations: SavedConfig[] = [];
  testDriveBookings: TestDriveBooking[] = [];
  unlockedAchievements: string[] = ['Virtual Visitor'];

  addXP(amount: number) {
    this.xpCurrent += amount;
    if (this.xpCurrent >= this.xpMax) {
      this.xpCurrent -= this.xpMax;
      this.level++;
      this.xpMax = this.level * 100 + 100;
      this.unlockAchievement('Rising Star');
    }
  }

  unlockAchievement(title: string) {
    if (!this.unlockedAchievements.includes(title)) {
      this.unlockedAchievements.push(title);
    }
  }

  rememberMe = false;
  mobile = '';

  login(name: string, email: string, mobile?: string) {
    if (name.trim()) this.username = name.trim();
    if (email.trim()) this.email = email.trim();
    if (mobile?.trim()) this.mobile = mobile.trim();
    this.isLoggedIn = true;
    this.addXP(50);
  }

  /** Mock OTP verification — accepts any 6-digit code for demo */
  verifyOtp(email: string, otp: string): boolean {
    return email.trim().length > 0 && /^\d{6}$/.test(otp);
  }

  sendOtp(email: string): boolean {
    return email.includes('@');
  }

  logout() {
    this.isLoggedIn = false;
    this.username = 'Mahindra Guest';
    this.email = 'guest@mahindra-rise.com';
    this.selectedAvatar = '🔑';
    this.savedConfigurations = [];
    this.testDriveBookings = [];
    this.unlockedAchievements = ['Virtual Visitor'];
    this.level = 1;
    this.xpCurrent = 0;
    this.xpMax = 100;
  }

  saveConfig(carId: string, carName: string, color: string, wheels: string, interior: string, accCount: number, totalPrice: number) {
    const newConf: SavedConfig = {
      id: 'cfg_' + Math.floor(Math.random() * 10000),
      carId,
      carName,
      color,
      wheels,
      interior,
      accessoriesCount: accCount,
      totalPrice,
      date: new Date()
    };
    this.savedConfigurations.push(newConf);
    this.addXP(30);
    this.unlockAchievement('Showroom Curator');
  }

  bookTestDrive(carId: string, carName: string, variant: string, showroom: string, date: string, timeSlot: string) {
    const bookingId = 'BK_' + Math.floor(Math.random() * 900000 + 100000);
    const newBooking: TestDriveBooking = {
      id: bookingId,
      carId,
      carName,
      variant,
      showroom,
      date,
      timeSlot,
      qrcode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + bookingId
    };
    this.testDriveBookings.push(newBooking);
    this.addXP(40);
    this.unlockAchievement('Pilot Pioneer');
    return newBooking;
  }
}
