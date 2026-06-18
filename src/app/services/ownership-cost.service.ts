import { Injectable } from '@angular/core';

export type FuelType = 'petrol' | 'diesel';

export interface OwnershipInputs {
  onRoadPrice: number;
  downPaymentPercent: number;
  loanTenureYears: number;
  interestRateAnnual: number;
  fuelType: FuelType;
  annualKm: number;
}

export interface OwnershipBreakdown {
  emi: {
    downPayment: number;
    loanAmount: number;
    monthlyEmi: number;
    totalInterest: number;
    totalLoanPaid: number;
  };
  insurance: {
    firstYear: number;
    renewalPerYear: number;
    total5Year: number;
  };
  fuel: {
    mileageKmPerL: number;
    pricePerLitre: number;
    monthlyCost: number;
    yearlyCost: number;
    total5Year: number;
  };
  service: {
    yearlySchedule: number[];
    total5Year: number;
  };
  registrationExtras: number;
  total5YearOwnership: number;
  monthlyAverageCost: number;
  costPerKm: number;
}

@Injectable({ providedIn: 'root' })
export class OwnershipCostService {
  private readonly FUEL = {
    petrol: { mileage: 13.0, pricePerL: 102 },
    diesel: { mileage: 15.4, pricePerL: 92 }
  };

  calculate(inputs: OwnershipInputs): OwnershipBreakdown {
    const downPayment = Math.round(inputs.onRoadPrice * (inputs.downPaymentPercent / 100));
    const loanAmount = inputs.onRoadPrice - downPayment;
    const months = inputs.loanTenureYears * 12;
    const r = inputs.interestRateAnnual / 100 / 12;

    let monthlyEmi = 0;
    let totalInterest = 0;
    if (loanAmount > 0 && months > 0 && r > 0) {
      monthlyEmi = Math.round((loanAmount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
      totalInterest = monthlyEmi * months - loanAmount;
    } else if (loanAmount > 0 && months > 0) {
      monthlyEmi = Math.round(loanAmount / months);
    }

    const totalLoanPaid = loanAmount + totalInterest;

    const idv = inputs.onRoadPrice * 0.95;
    const firstYearInsurance = Math.round(idv * 0.045);
    const renewalPerYear = Math.round(idv * 0.85 * 0.032);
    const insuranceTotal5 = firstYearInsurance + renewalPerYear * 4;

    const fuelSpec = this.FUEL[inputs.fuelType];
    const litresPerYear = inputs.annualKm / fuelSpec.mileage;
    const yearlyFuel = Math.round(litresPerYear * fuelSpec.pricePerL);
    const monthlyFuel = Math.round(yearlyFuel / 12);
    const fuelTotal5 = yearlyFuel * 5;

    const serviceSchedule = [14000, 16000, 18000, 20000, 22000];
    const serviceTotal5 = serviceSchedule.reduce((a, b) => a + b, 0);

    const registrationExtras = Math.round(inputs.onRoadPrice * 0.02);

    const total5YearOwnership =
      downPayment +
      totalLoanPaid +
      insuranceTotal5 +
      fuelTotal5 +
      serviceTotal5 +
      registrationExtras;

    const totalKm5Year = inputs.annualKm * 5;
    const costPerKm = totalKm5Year > 0 ? Math.round(total5YearOwnership / totalKm5Year) : 0;
    const monthlyAverageCost = Math.round(total5YearOwnership / 60);

    return {
      emi: {
        downPayment,
        loanAmount,
        monthlyEmi,
        totalInterest: Math.round(totalInterest),
        totalLoanPaid: Math.round(totalLoanPaid)
      },
      insurance: {
        firstYear: firstYearInsurance,
        renewalPerYear,
        total5Year: insuranceTotal5
      },
      fuel: {
        mileageKmPerL: fuelSpec.mileage,
        pricePerLitre: fuelSpec.pricePerL,
        monthlyCost: monthlyFuel,
        yearlyCost: yearlyFuel,
        total5Year: fuelTotal5
      },
      service: {
        yearlySchedule: serviceSchedule,
        total5Year: serviceTotal5
      },
      registrationExtras,
      total5YearOwnership: Math.round(total5YearOwnership),
      monthlyAverageCost,
      costPerKm
    };
  }

  defaultOnRoadFromExShowroom(exShowroom: number): number {
    const gst = Math.round(exShowroom * 0.28);
    const insurance = Math.round(exShowroom * 0.045);
    const rto = Math.round(exShowroom * 0.12);
    return exShowroom + gst + insurance + rto;
  }
}
