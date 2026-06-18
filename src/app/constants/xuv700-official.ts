/** Official Mahindra XUV700 colors — local assets + Mahindra CDN fallback */
export interface OfficialXuv700Color {
  name: string;
  hex: string;
  type: 'Metallic' | 'Matte' | 'Dual-Tone';
  price: number;
  imageKey: string;
  imageUrl: string;
  fallbackUrl: string;
}

const MAHINDRA_CDN =
  'https://auto.mahindra.com/dw/image/v2/BKRC_PRD/on/demandware.static/-/Sites-mahindra-product-catalog/default/dw3e292741/images/X700/XUV-700-New-Images/hires';

function localImg(key: string): string {
  return `/images/xuv700/${key}.png`;
}

function cdnImg(key: string): string {
  return `${MAHINDRA_CDN}/AX7L_${key}_1366x443.png`;
}

function color(
  name: string,
  hex: string,
  type: OfficialXuv700Color['type'],
  price: number,
  imageKey: string
): OfficialXuv700Color {
  return {
    name,
    hex,
    type,
    price,
    imageKey,
    imageUrl: localImg(imageKey),
    fallbackUrl: cdnImg(imageKey)
  };
}

export const OFFICIAL_XUV700_COLORS: OfficialXuv700Color[] = [
  color('Everest White', '#f5f5f0', 'Metallic', 0, 'Everest_White'),
  color('Dazzling Silver', '#c0c4c8', 'Metallic', 0, 'Dazzling_Silver'),
  color('Red Rage', '#8b1a1a', 'Metallic', 15000, 'Red_Rage'),
  color('Deep Forest', '#1a3d2e', 'Metallic', 15000, 'Deep_Forest'),
  color('Burnt Sienna', '#6b3a2a', 'Metallic', 15000, 'Burnt_Sienna'),
  color('Midnight Black', '#0a0a0c', 'Metallic', 0, 'Midnight_Black'),
  color('Electric Blue', '#1e4a7a', 'Metallic', 12000, 'Electric_Blue'),
  color('Stealth Black', '#1c1c1e', 'Matte', 45000, 'Midnight_Black'),
  color('Everest White DT', '#f0f0eb', 'Dual-Tone', 25000, 'Everest_White'),
  color('Midnight Black DT', '#111114', 'Dual-Tone', 25000, 'Midnight_Black'),
  color('Electric Blue DT', '#1a4570', 'Dual-Tone', 25000, 'Electric_Blue'),
];

export const OFFICIAL_XUV700_WHEELS = [
  { id: 'wh_r17', name: 'R17 Diamond Cut Alloy', size: '17"', type: 'Alloy', price: 0 },
  { id: 'wh_r18', name: 'R18 Diamond Cut Alloy', size: '18"', type: 'Alloy', price: 28000 },
  { id: 'wh_r18_black', name: 'R18 Matte Black Sport', size: '18"', type: 'Sport Pack', price: 38000 },
];

/** Exterior spin frames for drag-to-rotate (local side profile + simulated angles via 3D) */
export const XUV700_HERO_IMAGE = '/images/xuv700/Electric_Blue.png';
