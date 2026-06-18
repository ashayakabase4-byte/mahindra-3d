import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CarDataService } from '../../services/car-data.service';
import { OwnershipCostService, OwnershipBreakdown, FuelType } from '../../services/ownership-cost.service';
import { MahindraLogoComponent } from '../../components/mahindra-logo/mahindra-logo';
import { SHOWCASE_VEHICLE_NAME } from '../../constants/showcase';

@Component({
  selector: 'app-ownership-cost',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MahindraLogoComponent],
  templateUrl: './ownership-cost.html',
  styleUrl: './ownership-cost.css'
})
export class OwnershipCostComponent implements OnInit {
  vehicleName = SHOWCASE_VEHICLE_NAME;
  exShowroom = 0;
  onRoadPrice = 0;
  downPaymentPercent = 20;
  loanTenureYears = 5;
  interestRate = 8.5;
  fuelType: FuelType = 'diesel';
  annualKm = 15000;

  breakdown!: OwnershipBreakdown;

  costSegments: { label: string; value: number; color: string; pct: number }[] = [];

  constructor(
    private carData: CarDataService,
    private ownership: OwnershipCostService
  ) {}

  ngOnInit() {
    const v = this.carData.getShowcaseVehicle();
    this.exShowroom = v.basePrice;
    this.onRoadPrice = this.ownership.defaultOnRoadFromExShowroom(this.exShowroom);
    this.recalculate();
  }

  recalculate() {
    this.breakdown = this.ownership.calculate({
      onRoadPrice: this.onRoadPrice,
      downPaymentPercent: this.downPaymentPercent,
      loanTenureYears: this.loanTenureYears,
      interestRateAnnual: this.interestRate,
      fuelType: this.fuelType,
      annualKm: this.annualKm
    });
    this.updateChart();
  }

  private updateChart() {
    const b = this.breakdown;
    const items = [
      { label: 'Loan (EMI + Interest)', value: b.emi.totalLoanPaid, color: '#ef4444' },
      { label: 'Down Payment', value: b.emi.downPayment, color: '#f97316' },
      { label: 'Insurance (5 yr)', value: b.insurance.total5Year, color: '#3b82f6' },
      { label: 'Fuel (5 yr)', value: b.fuel.total5Year, color: '#10b981' },
      { label: 'Service (5 yr)', value: b.service.total5Year, color: '#8b5cf6' },
      { label: 'Registration & extras', value: b.registrationExtras, color: '#64748b' }
    ];
    const total = b.total5YearOwnership || 1;
    this.costSegments = items.map(i => ({ ...i, pct: Math.round((i.value / total) * 100) }));
  }

  get fuelLabel(): string {
    return this.fuelType === 'diesel' ? 'Diesel' : 'Petrol';
  }
}
