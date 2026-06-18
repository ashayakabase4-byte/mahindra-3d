import { Injectable } from '@angular/core';

export interface CarSpec {
  engine: string;
  power: string;
  torque: string;
  mileage: string;
  safety: string;
  dimensions: string;
  warranty: string;
}

export interface CarColor {
  name: string;
  hex: string;
  type: 'Metallic' | 'Matte' | 'Dual-Tone';
  price: number;
}

export interface WheelOption {
  id: string;
  name: string;
  size: string;
  type: string;
  price: number;
}

export interface AccessoryOption {
  id: string;
  name: string;
  category: string;
  price: number;
}

export interface InteriorOption {
  id: string;
  name: string;
  material: string;
  colorName: string;
  hex: string;
  price: number;
}

export interface Vehicle {
  id: string;
  name: string;
  tagline: string;
  category: string;
  basePrice: number;
  rating: number;
  reviewsCount: number;
  specs: CarSpec;
  colors: CarColor[];
  wheels: WheelOption[];
  accessories: AccessoryOption[];
  interiors: InteriorOption[];
  highlights: string[];
}

@Injectable({
  providedIn: 'root'
})
export class CarDataService {
  
  public vehicles: Vehicle[] = [
    {
      id: 'xuv700',
      name: 'Mahindra XUV700',
      tagline: 'Sci-Fi SUV. Unmissable Presence.',
      category: 'Luxury SUV',
      basePrice: 1399000,
      rating: 4.8,
      reviewsCount: 342,
      highlights: ['Level 2 ADAS', 'Dual 10.25-inch Screens', 'Skyroof®', 'Sony 3D Sound'],
      specs: {
        engine: '2.0L mStallion Turbo Petrol / 2.2L mHawk Diesel',
        power: '200 bhp @ 5000 rpm',
        torque: '380 Nm @ 1750 rpm',
        mileage: '15.4 km/l',
        safety: '5-Star GNCAP (Safer Cars for India)',
        dimensions: '4695 mm L x 1890 mm W x 1755 mm H',
        warranty: '3 Years / Unlimited km'
      },
      colors: [
        { name: 'Metallic Midnight Black', hex: '#0a0d1a', type: 'Metallic', price: 0 },
        { name: 'Electric Blue Metallic', hex: '#0f4c81', type: 'Metallic', price: 12000 },
        { name: 'Dazzling Silver', hex: '#d1d5db', type: 'Metallic', price: 0 },
        { name: 'Red Rage', hex: '#b91c1c', type: 'Metallic', price: 15000 },
        { name: 'Satin Stealth Matte Gray', hex: '#374151', type: 'Matte', price: 45000 },
        { name: 'Dual-Tone Everest White & Black', hex: '#f3f4f6', type: 'Dual-Tone', price: 25000 }
      ],
      wheels: [
        { id: 'wh_standard', name: '17" Premium Steel Rims', size: '17"', type: 'Steel', price: 0 },
        { id: 'wh_diamond', name: '18" Diamond Cut Alloys', size: '18"', type: 'Alloy', price: 28000 },
        { id: 'wh_sport', name: '18" Matte Black Sport Rims', size: '18"', type: 'Sport Pack', price: 38000 }
      ],
      accessories: [
        { id: 'acc_roof', name: 'Sleek Aero Roof Rails', category: 'Exterior', price: 8500 },
        { id: 'acc_spoiler', name: 'Carbon Fiber Sport Spoiler', category: 'Exterior', price: 12000 },
        { id: 'acc_side', name: 'Brushed Aluminum Side Steps', category: 'Exterior', price: 14500 },
        { id: 'acc_chrome', name: 'Showroom Chrome Front Garnish', category: 'Cosmetics', price: 6000 },
        { id: 'acc_mats', name: '7D Premium All-Weather Cabin Mats', category: 'Interior', price: 7500 }
      ],
      interiors: [
        { id: 'int_fabric', name: 'Sporty Charcoal Fabric', material: 'Fabric', colorName: 'Charcoal Black', hex: '#1f2937', price: 0 },
        { id: 'int_leather_white', name: 'Plush Ivory Premium Leatherette', material: 'Leatherette', colorName: 'Ivory White', hex: '#f9fafb', price: 35000 },
        { id: 'int_leather_tan', name: 'Royal Tuscan Tan Leather', material: 'Genuine Leather', colorName: 'Tuscan Tan', hex: '#7c2d12', price: 55000 }
      ]
    },
    {
      id: 'scorpio_n',
      name: 'Mahindra Scorpio-N',
      tagline: 'The Big Daddy of SUVs.',
      category: 'Heavy Duty SUV',
      basePrice: 1385000,
      rating: 4.7,
      reviewsCount: 285,
      highlights: ['4XPLOR 4WD System', 'Frequency Selective Damping', 'Penta-link Suspension', 'Alexa Built-in'],
      specs: {
        engine: '2.0L mStallion Turbo Petrol / 2.2L mHawk Diesel',
        power: '172 bhp @ 3500 rpm',
        torque: '400 Nm @ 1750 rpm',
        mileage: '14.0 km/l',
        safety: '5-Star GNCAP',
        dimensions: '4662 mm L x 1917 mm W x 1857 mm H',
        warranty: '3 Years / 1,00,000 km'
      },
      colors: [
        { name: 'Rocky Beige', hex: '#78716c', type: 'Metallic', price: 0 },
        { name: 'Deep Forest Green', hex: '#14532d', type: 'Metallic', price: 15000 },
        { name: 'Napoli Black', hex: '#111111', type: 'Metallic', price: 0 },
        { name: 'Everest White', hex: '#f8fafc', type: 'Metallic', price: 0 },
        { name: 'Matte Stealth Black', hex: '#262626', type: 'Matte', price: 45000 }
      ],
      wheels: [
        { id: 'wh_standard', name: '17" Silver Steel Wheels', size: '17"', type: 'Steel', price: 0 },
        { id: 'wh_diamond', name: '18" Machined Alloy Wheels', size: '18"', type: 'Alloy', price: 25000 },
        { id: 'wh_heavy', name: '18" Heavy Offroad Rims', size: '18"', type: 'Sport Pack', price: 40000 }
      ],
      accessories: [
        { id: 'acc_roof', name: 'Reinforced Offroad Roof Basket', category: 'Exterior', price: 18000 },
        { id: 'acc_side', name: 'Heavy Duty Side Protective Steps', category: 'Exterior', price: 15000 },
        { id: 'acc_body_cladding', name: 'Rugged Wheel Arch Cladding', category: 'Exterior', price: 9500 },
        { id: 'acc_camera', name: 'Full HD Front Dashcam Integrated', category: 'Electronics', price: 11000 }
      ],
      interiors: [
        { id: 'int_fabric', name: 'Classic Dark Gray Fabric', material: 'Fabric', colorName: 'Dark Gray', hex: '#374151', price: 0 },
        { id: 'int_leather_brown', name: 'Rich Coffee Brown Premium Leatherette', material: 'Leatherette', colorName: 'Coffee Brown', hex: '#451a03', price: 30000 }
      ]
    },
    {
      id: 'thar',
      name: 'Mahindra Thar',
      tagline: 'Explore the Impossible. Pure 4x4 Adventure.',
      category: '4x4 Off-Roader',
      basePrice: 1135000,
      rating: 4.9,
      reviewsCount: 512,
      highlights: ['Shift-on-the-Fly 4WD', 'Mechanical Locking Differential', 'Removable Roof Panel', 'Washable Cabin Floor'],
      specs: {
        engine: '2.0L mStallion Turbo Petrol / 2.2L mHawk Diesel',
        power: '150 bhp @ 5000 rpm',
        torque: '320 Nm @ 1500 rpm',
        mileage: '12.5 km/l',
        safety: '4-Star GNCAP',
        dimensions: '3985 mm L x 1820 mm W x 1844 mm H',
        warranty: '3 Years / 1,00,000 km'
      },
      colors: [
        { name: 'Red Rage', hex: '#991b1b', type: 'Metallic', price: 0 },
        { name: 'Galaxy Grey', hex: '#4b5563', type: 'Metallic', price: 0 },
        { name: 'Napoli Black', hex: '#0f0f10', type: 'Metallic', price: 0 },
        { name: 'Stealth Matte Black', hex: '#1c1c1e', type: 'Matte', price: 40000 },
        { name: 'Desert Sand Matte', hex: '#d2b48c', type: 'Matte', price: 40000 }
      ],
      wheels: [
        { id: 'wh_standard', name: '16" Tough Steel Wheels', size: '16"', type: 'Steel', price: 0 },
        { id: 'wh_alloy', name: '18" Deep Silver Alloys', size: '18"', type: 'Alloy', price: 24000 },
        { id: 'wh_beadlock', name: '18" Rugged Beadlock Matte Black', size: '18"', type: 'Sport Pack', price: 45000 }
      ],
      accessories: [
        { id: 'acc_winch', name: 'Heavy Duty 4.5 Ton Tow Winch', category: 'Adventure', price: 35000 },
        { id: 'acc_snorkel', name: 'Water-Wading Deep Snorkel Intake', category: 'Adventure', price: 14000 },
        { id: 'acc_soft_top', name: 'Premium Foldable Canvas Soft Top', category: 'Exterior', price: 28000 },
        { id: 'acc_grille', name: 'Aggressive Custom Front Grille', category: 'Cosmetics', price: 7500 }
      ],
      interiors: [
        { id: 'int_vinyl', name: 'Washable Adventure Vinyl Seats', material: 'Vinyl', colorName: 'Tactical Black', hex: '#09090b', price: 0 },
        { id: 'int_seat_covers', name: 'Waterproof Sporty Seat Inserts', material: 'Fabric', colorName: 'Black & Red', hex: '#7f1d1d', price: 12000 }
      ]
    },
    {
      id: 'xuv_3xo',
      name: 'Mahindra XUV 3XO',
      tagline: 'Segment-First Skyroof®. The Game Changer.',
      category: 'Compact SUV',
      basePrice: 749000,
      rating: 4.6,
      reviewsCount: 174,
      highlights: ['First-in-Segment Skyroof®', '360° Surround View System', 'Dual-Zone Climate Control', 'ADAS Level 2'],
      specs: {
        engine: '1.2L Turbo Petrol / 1.5L Turbo Diesel',
        power: '129 bhp @ 5000 rpm',
        torque: '230 Nm @ 1500 rpm',
        mileage: '20.1 km/l',
        safety: '5-Star GNCAP Class-Leading',
        dimensions: '3990 mm L x 1821 mm W x 1647 mm H',
        warranty: '3 Years / Unlimited km'
      },
      colors: [
        { name: 'Citrus Yellow Metallic', hex: '#d9f99d', type: 'Metallic', price: 0 },
        { name: 'Nebula Blue', hex: '#1e3a8a', type: 'Metallic', price: 8000 },
        { name: 'Stealth Black', hex: '#171717', type: 'Metallic', price: 0 },
        { name: 'Everest White & Black Roof', hex: '#f5f5f5', type: 'Dual-Tone', price: 15000 },
        { name: 'Red Rage & Black Roof', hex: '#dc2626', type: 'Dual-Tone', price: 15000 }
      ],
      wheels: [
        { id: 'wh_standard', name: '16" Flex Steel Rims', size: '16"', type: 'Steel', price: 0 },
        { id: 'wh_alloy', name: '16" Diamond Cut Alloys', size: '16"', type: 'Alloy', price: 18000 },
        { id: 'wh_premium', name: '17" Multi-spoke Sports Alloys', size: '17"', type: 'Sport Pack', price: 26000 }
      ],
      accessories: [
        { id: 'acc_spoiler', name: 'Aerodynamic Boot Spoiler', category: 'Exterior', price: 6500 },
        { id: 'acc_body_side', name: 'Chrome Side Accent Moulding', category: 'Cosmetics', price: 4200 },
        { id: 'acc_charger', name: '15W Smart Wireless Charging Pad', category: 'Electronics', price: 5500 }
      ],
      interiors: [
        { id: 'int_fabric', name: 'Dual-Tone Fabric Seating', material: 'Fabric', colorName: 'Beige & Black', hex: '#d6d3d1', price: 0 },
        { id: 'int_leatherette', name: 'Ivory White Leatherette Upholstery', material: 'Leatherette', colorName: 'Ivory White', hex: '#fbfbfb', price: 20000 }
      ]
    },
    {
      id: 'be_6',
      name: 'Mahindra BE 6',
      tagline: 'Born Electric. The Racing Cockpit Coupe.',
      category: 'Futuristic Electric Coupe',
      basePrice: 2500000,
      rating: 5.0,
      reviewsCount: 42,
      highlights: ['IN-GLO EV Platform', 'Racing Cockpit Architecture', 'Extreme Aerodynamics', 'Next-Gen Augmented Reality HUD'],
      specs: {
        engine: 'Dual Motor AWD Electric / 80 kWh Battery',
        power: '335 bhp (Electric Combined)',
        torque: '560 Nm (Instant)',
        mileage: '450 km Range (WLTP)',
        safety: '5-Star GNCAP Designed Specs',
        dimensions: '4370 mm L x 1900 mm W x 1635 mm H',
        warranty: '8 Years / 1,60,000 km Battery Warranty'
      },
      colors: [
        { name: 'Quantum Gold Matte', hex: '#eab308', type: 'Matte', price: 0 },
        { name: 'Stealth Carbon Satin', hex: '#1e293b', type: 'Matte', price: 0 },
        { name: 'Liquid Silver Gloss', hex: '#e2e8f0', type: 'Metallic', price: 15000 },
        { name: 'Cyber Red Glow', hex: '#ef4444', type: 'Metallic', price: 25000 }
      ],
      wheels: [
        { id: 'wh_aero', name: '19" Cyber-Aero Alloys', size: '19"', type: 'Alloy', price: 0 },
        { id: 'wh_carbon', name: '20" Carbon-Fiber Aero Inserts', size: '20"', type: 'Premium Pack', price: 55000 }
      ],
      accessories: [
        { id: 'acc_hud', name: 'AR Smart HUD Upgrade Module', category: 'HUD Tech', price: 45000 },
        { id: 'acc_charger_home', name: '22 kW Smart AC Fast Charger Home Installation', category: 'EV Tech', price: 65000 },
        { id: 'acc_ambient', name: 'Reactive Symphony Cabin Sound System', category: 'Sound Tech', price: 32000 }
      ],
      interiors: [
        { id: 'int_recycled', name: 'Alcantara Eco-Recycled Performance Fabric', material: 'Alcantara', colorName: 'Cyber Gray & Yellow', hex: '#475569', price: 0 },
        { id: 'int_nappa', name: 'Ultra-Premium Perforated Vegan Nappa', material: 'Vegan Nappa', colorName: 'Cosmos Black & Gold', hex: '#0f172a', price: 48000 }
      ]
    },
    {
      id: 'xev_9e',
      name: 'Mahindra XEV 9e',
      tagline: 'The Electric Flagship. Born Electric SUV.',
      category: 'Premium Electric SUV',
      basePrice: 2199000,
      rating: 4.9,
      reviewsCount: 28,
      highlights: ['79 kWh Battery Pack', 'Level 2 ADAS', 'Tri-Zone Climate', 'Panoramic Skyroof®'],
      specs: {
        engine: 'Dual Motor AWD Electric / 79 kWh Battery',
        power: '283 bhp (Electric Combined)',
        torque: '380 Nm (Instant)',
        mileage: '542 km Range (MIDC)',
        safety: '5-Star GNCAP Designed',
        dimensions: '4780 mm L x 1900 mm W x 1690 mm H',
        warranty: '8 Years / 1,60,000 km Battery Warranty'
      },
      colors: [
        { name: 'Stealth Black', hex: '#0f0f10', type: 'Metallic', price: 0 },
        { name: 'Everest White', hex: '#f8fafc', type: 'Metallic', price: 0 },
        { name: 'Nebula Blue', hex: '#1e3a8a', type: 'Metallic', price: 12000 },
        { name: 'Crimson Red', hex: '#991b1b', type: 'Metallic', price: 15000 },
        { name: 'Satin Stealth Matte', hex: '#374151', type: 'Matte', price: 45000 }
      ],
      wheels: [
        { id: 'wh_aero', name: '19" Aero Alloys', size: '19"', type: 'Alloy', price: 0 },
        { id: 'wh_premium', name: '20" Diamond Cut Alloys', size: '20"', type: 'Alloy', price: 35000 },
        { id: 'wh_sport', name: '20" Matte Black Sport Rims', size: '20"', type: 'Sport Pack', price: 48000 }
      ],
      accessories: [
        { id: 'acc_charger', name: '11 kW AC Wallbox Home Charger', category: 'EV Tech', price: 55000 },
        { id: 'acc_roof', name: 'Integrated Aero Roof Rails', category: 'Exterior', price: 9500 },
        { id: 'acc_ambient', name: '64-Color Ambient Lighting Pack', category: 'Interior', price: 28000 }
      ],
      interiors: [
        { id: 'int_fabric', name: 'Premium Charcoal Fabric', material: 'Fabric', colorName: 'Charcoal Black', hex: '#1f2937', price: 0 },
        { id: 'int_leather', name: 'Tan Premium Leatherette', material: 'Leatherette', colorName: 'Tuscan Tan', hex: '#7c2d12', price: 40000 },
        { id: 'int_nappa', name: 'Nappa Leather Dual-Tone', material: 'Genuine Leather', colorName: 'Black & Beige', hex: '#451a03', price: 65000 }
      ]
    },
    {
      id: 'bolero',
      name: 'Mahindra Bolero',
      tagline: 'Tough. Reliable. Built for India.',
      category: 'Utility SUV',
      basePrice: 949000,
      rating: 4.5,
      reviewsCount: 890,
      highlights: ['mHawk Engine', 'Rugged Body-on-Frame', '7-Seater Option', 'High Ground Clearance'],
      specs: {
        engine: '1.5L mHawk Turbo Diesel',
        power: '75 bhp @ 3600 rpm',
        torque: '210 Nm @ 1600 rpm',
        mileage: '16.5 km/l',
        safety: 'Dual Airbags, ABS with EBD',
        dimensions: '3990 mm L x 1745 mm W x 1880 mm H',
        warranty: '3 Years / 1,00,000 km'
      },
      colors: [
        { name: 'Diamond White', hex: '#f8fafc', type: 'Metallic', price: 0 },
        { name: 'Rocky Beige', hex: '#78716c', type: 'Metallic', price: 0 },
        { name: 'Lake Side Brown', hex: '#78350f', type: 'Metallic', price: 0 },
        { name: 'Napoli Black', hex: '#111111', type: 'Metallic', price: 0 }
      ],
      wheels: [
        { id: 'wh_standard', name: '15" Steel Wheels', size: '15"', type: 'Steel', price: 0 },
        { id: 'wh_alloy', name: '16" Silver Alloys', size: '16"', type: 'Alloy', price: 15000 }
      ],
      accessories: [
        { id: 'acc_side', name: 'Heavy Duty Side Steps', category: 'Exterior', price: 8500 },
        { id: 'acc_bullbar', name: 'Front Bull Bar Guard', category: 'Exterior', price: 12000 },
        { id: 'acc_mats', name: 'All-Weather Floor Mats', category: 'Interior', price: 3500 }
      ],
      interiors: [
        { id: 'int_fabric', name: 'Durable Gray Fabric', material: 'Fabric', colorName: 'Gray', hex: '#6b7280', price: 0 },
        { id: 'int_vinyl', name: 'Easy-Clean Vinyl Seats', material: 'Vinyl', colorName: 'Beige', hex: '#d6d3d1', price: 8000 }
      ]
    }
  ];

  public getCarById(id: string): Vehicle | undefined {
    return this.vehicles.find(car => car.id === id);
  }

  public getShowcaseVehicle(): Vehicle {
    return this.getCarById('xuv700') ?? this.vehicles[0];
  }

  // Calculate pricing
  public calculatePrice(
    carId: string, 
    colorName: string, 
    wheelId: string, 
    interiorId: string, 
    selectedAccessoryIds: string[]
  ) {
    const car = this.getCarById(carId);
    if (!car) return { base: 0, color: 0, wheels: 0, interior: 0, accessories: 0, gst: 0, insurance: 0, rto: 0, total: 0 };

    const base = car.basePrice;
    
    const colorObj = car.colors.find(c => c.name === colorName);
    const colorCost = colorObj ? colorObj.price : 0;

    const wheelObj = car.wheels.find(w => w.id === wheelId);
    const wheelCost = wheelObj ? wheelObj.price : 0;

    const interiorObj = car.interiors.find(i => i.id === interiorId);
    const interiorCost = interiorObj ? interiorObj.price : 0;

    let accessoriesCost = 0;
    selectedAccessoryIds.forEach(accId => {
      const accObj = car.accessories.find(a => a.id === accId);
      if (accObj) {
        accessoriesCost += accObj.price;
      }
    });

    const exShowroom = base + colorCost + wheelCost + interiorCost + accessoriesCost;
    
    // Taxes & Estimates
    const gst = Math.round(exShowroom * 0.28);
    const insurance = Math.round(exShowroom * 0.045);
    const rto = Math.round(exShowroom * 0.12);
    
    const total = exShowroom + gst + insurance + rto;

    return {
      base,
      color: colorCost,
      wheels: wheelCost,
      interior: interiorCost,
      accessories: accessoriesCost,
      exShowroom,
      gst,
      insurance,
      rto,
      total
    };
  }
}
