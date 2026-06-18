import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CarDataService, Vehicle } from '../../services/car-data.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-compare',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './compare.html',
  styleUrl: './compare.css'
})
export class CompareComponent implements OnInit {
  vehicles: Vehicle[] = [];

  // Comparison State
  compareId1 = 'xuv700';
  compareId2 = 'scorpio_n';
  compareId3 = ''; // Optional third vehicle

  car1?: Vehicle;
  car2?: Vehicle;
  car3?: Vehicle;

  // Finance State
  financeCarId = 'xuv700';
  loanAmount = 1000000;
  downPayment = 300000;
  interestRate = 8.5; // percent
  loanTenure = 5; // years

  // Results
  monthlyEmi = 0;
  totalInterest = 0;
  totalRepayment = 0;
  principalPercent = 70;
  interestPercent = 30;

  // SVG Circle Stroke offsets for Donut chart
  strokeDashOffset = 188.4; // Circumference = 2 * PI * r (r=30) -> 188.4

  constructor(
    private carDataService: CarDataService,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.vehicles = this.carDataService.vehicles;
    this.updateComparison();
    this.onCarSelectFinance();
  }

  updateComparison() {
    this.car1 = this.carDataService.getCarById(this.compareId1);
    this.car2 = this.carDataService.getCarById(this.compareId2);
    this.car3 = this.compareId3 ? this.carDataService.getCarById(this.compareId3) : undefined;
    this.userService.addXP(5);
  }

  onCarSelectFinance() {
    const car = this.carDataService.getCarById(this.financeCarId);
    if (car) {
      // Auto-set loan values based on base price
      const price = car.basePrice;
      this.downPayment = Math.round(price * 0.2); // 20% downpayment standard
      this.loanAmount = price - this.downPayment;
      this.calculateLoan();
    }
  }

  calculateLoan() {
    // EMI Formula: [P x R x (1+R)^N]/[((1+R)^N)-1]
    const p = this.loanAmount;
    const r = (this.interestRate / 12) / 100; // monthly rate
    const n = this.loanTenure * 12; // monthly periods

    if (p <= 0 || r <= 0 || n <= 0) {
      this.monthlyEmi = 0;
      this.totalInterest = 0;
      this.totalRepayment = 0;
      return;
    }

    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    this.monthlyEmi = Math.round(emi);
    this.totalRepayment = Math.round(emi * n);
    this.totalInterest = Math.round(this.totalRepayment - p);

    // Percentage splits
    const total = p + this.totalInterest;
    this.principalPercent = Math.round((p / total) * 100);
    this.interestPercent = 100 - this.principalPercent;

    // SVG donut offset: dashoffset = circumference * (1 - percent)
    // circumference for r=30 is 188.49
    this.strokeDashOffset = 188.49 * (1 - (this.interestPercent / 100));

    this.userService.addXP(2);
  }
}
