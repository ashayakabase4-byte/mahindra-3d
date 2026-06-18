/** XUV700 interior views — Mahindra-style cabin explorer */
export type InteriorViewId = 'driver' | 'passenger' | 'rearSeat' | 'panoramic';

export interface Xuv700InteriorView {
  id: InteriorViewId;
  label: string;
  title: string;
  description: string;
  imageUrl: string;
  fallbacks: string[];
}

const CDN =
  'https://auto.mahindra.com/dw/image/v2/BKRC_PRD/on/demandware.static/-/Sites-mahindra-product-catalog/default/dw3e292741/images/X700/XUV-700-New-Images/interior';

export const XUV700_INTERIOR_VIEWS: Xuv700InteriorView[] = [
  {
    id: 'driver',
    label: 'Driver',
    title: "Driver's Cockpit",
    description: 'Twin 26.03 cm superscreen, flat-bottom steering & Adrenox controls',
    imageUrl: `${CDN}/AX7L_Interior_Driver_1366x768.png`,
    fallbacks: [`${CDN}/AX7L_Interior_Dashboard_1366x768.png`, '/images/xuv700/interior/driver.svg']
  },
  {
    id: 'passenger',
    label: 'Passenger',
    title: 'Front Passenger',
    description: 'Premium leatherette, ventilated seats & panoramic skyroof view',
    imageUrl: `${CDN}/AX7L_Interior_Passenger_1366x768.png`,
    fallbacks: ['/images/xuv700/interior/passenger.svg']
  },
  {
    id: 'rearSeat',
    label: 'Rear',
    title: '2nd Row Seating',
    description: '60:40 split bench, dedicated AC vents & generous legroom',
    imageUrl: `${CDN}/AX7L_Interior_Rear_1366x768.png`,
    fallbacks: ['/images/xuv700/interior/rear.svg']
  },
  {
    id: 'panoramic',
    label: 'Panoramic',
    title: 'Cabin Panorama',
    description: 'Full cabin view — Sony 3D Surround, ambient lighting & skyroof',
    imageUrl: `${CDN}/AX7L_Interior_Panoramic_1366x768.png`,
    fallbacks: [`${CDN}/AX7L_Interior_Cabin_1366x768.png`, '/images/xuv700/interior/panoramic.svg']
  }
];

export function getInteriorView(id: InteriorViewId): Xuv700InteriorView {
  return XUV700_INTERIOR_VIEWS.find(v => v.id === id) ?? XUV700_INTERIOR_VIEWS[0];
}
