import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { XUV700_360_ROUTE } from '../constants/showcase';

export type TourDestination = 'showroom' | 'customizer' | 'interior' | 'booking' | 'ownership';

export interface SalesAction {
  label: string;
  route?: string;
  queryParams?: Record<string, string>;
  externalUrl?: string;
  message?: string;
}

export interface SalesResponse {
  text: string;
  speakText: string;
  actions?: SalesAction[];
  isTable?: boolean;
  tableData?: { headers: string[]; rows: string[][] };
}

@Injectable({ providedIn: 'root' })
export class SalesAvatarService {
  readonly executiveName = 'Vikram Singh';
  readonly executiveTitle = 'Mahindra Virtual Showroom Executive';

  isSpeaking = false;
  voiceEnabled = true;
  private synth?: SpeechSynthesis;
  private currentUtterance?: SpeechSynthesisUtterance;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.synth = window.speechSynthesis;
    }
  }

  speak(text: string) {
    if (!this.synth || !this.voiceEnabled || !text.trim()) return;
    this.stopSpeaking();
    const clean = text.replace(/\*\*/g, '').replace(/[🤖🛡️👨‍👩‍👧‍👦📊🏎️📅💰✨]/g, '');
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 0.95;
    utterance.pitch = 1.05;
    utterance.lang = 'en-IN';
    const voices = this.synth.getVoices();
    const preferred = voices.find(v => v.lang.startsWith('en-IN') || v.name.includes('India'))
      ?? voices.find(v => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => { this.isSpeaking = true; };
    utterance.onend = () => { this.isSpeaking = false; };
    utterance.onerror = () => { this.isSpeaking = false; };
    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  stopSpeaking() {
    this.synth?.cancel();
    this.isSpeaking = false;
  }

  toggleVoice() {
    this.voiceEnabled = !this.voiceEnabled;
    if (!this.voiceEnabled) this.stopSpeaking();
    return this.voiceEnabled;
  }

  openXuv360View() {
    this.router.navigate([XUV700_360_ROUTE]);
  }

  navigateTour(dest: TourDestination) {
    const map: Record<TourDestination, { route: string; query?: Record<string, string> }> = {
      showroom: { route: '/showroom' },
      customizer: { route: '/customizer' },
      interior: { route: '/customizer', query: { view: 'interior' } },
      booking: { route: '/my-account', query: { tab: 'booking' } },
      ownership: { route: '/ownership-cost' }
    };
    const target = map[dest];
    this.router.navigate([target.route], { queryParams: target.query });
  }

  getWelcomeMessage(userName: string, vehicleName: string): SalesResponse {
    return {
      text: `Welcome to Mahindra Virtual Showroom, ${userName}! I'm **${this.executiveName}**, your personal showroom executive.\n\nI'll walk you through our featured vehicle — the **${vehicleName}** — its features, the 360° experience, ownership costs, and help you book a test drive.\n\nWhere would you like to start?`,
      speakText: `Welcome to Mahindra Virtual Showroom, ${userName}. I'm ${this.executiveName}, your personal showroom executive. I can guide you through the ${vehicleName}, explain features, show you the 360 degree view, and help you book a test drive. Where would you like to start?`,
      actions: [
        { label: '🏢 Tour the Showroom', route: '/showroom' },
        { label: '🏎️ XUV700 360° View', route: XUV700_360_ROUTE },
        { label: '💰 Ownership Cost', route: '/ownership-cost' },
        { label: '📅 Book Test Drive', route: '/my-account', queryParams: { tab: 'booking' } }
      ]
    };
  }

  respond(query: string, context: { userName: string; vehicleName: string; basePrice: number; onRoadEstimate: number }): SalesResponse {
    const q = query.toLowerCase();

    if (this.match(q, ['showroom', 'tour', 'walk', 'guide me', 'around'])) {
      return {
        text: `Absolutely! Let me personally walk you through our **Virtual Showroom**.\n\nYou'll see our featured vehicle on a rotating display, explore the premium cabin ambience, and access quick links to customize and book a drive.\n\nShall I take you there now?`,
        speakText: 'Let me walk you through our virtual showroom where the featured vehicle is on display. I will open it for you now.',
        actions: [{ label: 'Enter Showroom →', route: '/showroom' }]
      };
    }

    if (this.match(q, ['360', 'customize', 'color', 'configure', 'visualize', 'interior', 'exterior'])) {
      return {
        text: `Great choice! The official **Mahindra XUV700 360° View** lets you:\n\n• Rotate the SUV and view every angle\n• Explore **Exterior & Interior** cabin views\n• Pick from official Mahindra colours\n• Experience the vehicle exactly as on mahindra.com\n\nI'll open it for you now.`,
        speakText: 'Our official Mahindra 360 degree view lets you explore the XUV700 inside and out. Opening it for you now.',
        actions: [
          { label: 'Open XUV700 360° →', route: XUV700_360_ROUTE }
        ]
      };
    }

    if (this.match(q, ['ownership', '5 year', 'five year', 'running cost', 'total cost', 'maintain', 'service cost', 'fuel cost'])) {
      return {
        text: `Most websites only show ex-showroom price — but I believe in full transparency.\n\nOur **Real-World Ownership Calculator** covers:\n\n• **Monthly EMI** with your down payment\n• **Insurance** (Year 1 + renewals)\n• **Fuel costs** based on your driving\n• **Scheduled service** over 5 years\n• **Total 5-year ownership cost**\n\nLet me show you the complete picture.`,
        speakText: 'I can show you the complete five year ownership cost including EMI, insurance, fuel, and service. Let me open the ownership calculator.',
        actions: [{ label: 'Open Cost Calculator →', route: '/ownership-cost' }]
      };
    }

    if (this.match(q, ['emi', 'finance', 'loan', 'down payment'])) {
      const emi = this.quickEmi(context.onRoadEstimate);
      return {
        text: `For the **${context.vehicleName}**, here's a typical finance scenario at ~₹${(context.onRoadEstimate / 100000).toFixed(2)} Lakh on-road:\n\n• **20% down payment:** ₹${Math.round(context.onRoadEstimate * 0.2).toLocaleString('en-IN')}\n• **Monthly EMI (5 yrs @ 8.5%):** ~₹${emi.toLocaleString('en-IN')}/month\n\nFor fuel, insurance & service over 5 years, use our **Ownership Cost Calculator** — it gives the full picture most dealers skip.`,
        speakText: `On a typical on-road price, your EMI would be around ${emi} rupees per month with twenty percent down payment. I recommend checking our ownership calculator for the complete five year picture.`,
        actions: [{ label: 'Full 5-Year Cost →', route: '/ownership-cost' }]
      };
    }

    if (this.match(q, ['adas', 'safety', 'airbag', 'gncap'])) {
      return {
        text: `Safety is a key reason customers choose the **${context.vehicleName}**. Let me explain:\n\n• **5-Star GNCAP** rated — among India's safest\n• **Level 2 ADAS** on AX5 & above: Adaptive Cruise, Lane Keep, Auto Emergency Braking\n• Up to **6 airbags**, ESP, 360° Surround View\n• **Driver Attention Alert** on premium trims\n\nOn the highway, ADAS reduces fatigue significantly. I'd recommend the **AX7** trim for families.`,
        speakText: `The ${context.vehicleName} is a five star GNCAP rated SUV with Level 2 ADAS including adaptive cruise control and automatic emergency braking. The AX7 trim is ideal for families prioritizing safety.`,
        actions: [{ label: 'See in 360° →', route: XUV700_360_ROUTE }]
      };
    }

    if (this.match(q, ['variant', 'which', 'buy', 'trim', 'recommend'])) {
      return {
        text: `Let me help you pick the right variant — here's my honest recommendation:\n\n• **MX** — Value buyers, essential features, great entry point\n• **AX5** — Sweet spot: ADAS + 360° camera added\n• **AX7** ⭐ — My top pick: full ADAS, Skyroof, ventilated seats, Sony 3D sound\n• **AX7 L Luxury Pack** — Flagship with every premium feature\n\nWhat's your priority — **budget**, **safety**, or **luxury**?`,
        speakText: 'For most buyers I recommend the AX7 trim with full ADAS, Skyroof, and premium comfort. The MX is great for value, and the AX7 L is our flagship.',
        actions: [{ label: 'XUV700 360° View →', route: XUV700_360_ROUTE }, { label: 'Book Test Drive →', route: '/my-account', queryParams: { tab: 'booking' } }]
      };
    }

    if (this.match(q, ['family', 'space', 'seat', '7 seater'])) {
      return {
        text: `The **${context.vehicleName}** is one of our best **family SUVs** — and I say that as someone who's helped hundreds of families choose theirs.\n\n• Flexible **6 or 7 seater** layouts\n• **Skyroof** keeps the cabin airy for kids\n• **Rear AC vents** & ample legroom in row 2\n• **Level 2 ADAS** for safe highway trips\n• Boot: 259L → 694L with seats folded\n\nI'd suggest experiencing the rear space on a **test drive** — shall I book one?`,
        speakText: `The ${context.vehicleName} is excellent for families with flexible seating, a panoramic skyroof, and Level 2 ADAS. Would you like me to book a test drive?`,
        actions: [{ label: 'Book Test Drive →', route: '/my-account', queryParams: { tab: 'booking' } }]
      };
    }

    if (this.match(q, ['test drive', 'book', 'schedule', 'drive'])) {
      return {
        text: `I'd love to get you behind the wheel! Our **Smart Test Drive Booking** lets you:\n\n• Choose your **variant & dealership**\n• Pick a **date & time slot**\n• Get instant **QR confirmation** + email & SMS\n\nIt takes less than a minute. Shall I open the booking page?`,
        speakText: 'I can help you book a test drive in under a minute with instant QR confirmation.',
        actions: [{ label: 'Book Test Drive →', route: '/my-account', queryParams: { tab: 'booking', car: 'xuv700' } }]
      };
    }

    if (this.match(q, ['feature', 'highlight', 'skyroof', 'screen', 'sound', 'adrenox'])) {
      return {
        text: `Let me highlight what makes the **${context.vehicleName}** special:\n\n• **Dual 26 cm Superscreen** — infotainment + digital cluster\n• **Adrenox Connect** — Alexa built-in, connected car tech\n• **Skyroof** — largest in segment\n• **Sony 3D Surround** — 12 speakers on AX7\n• **Level 2 ADAS** — segment-leading safety\n\nWant to **see these in the 360° studio**?`,
        speakText: `The ${context.vehicleName} features dual superscreens, Adrenox connected technology, a panoramic skyroof, Sony 3D sound, and Level 2 ADAS.`,
        actions: [{ label: 'XUV700 360° View →', route: XUV700_360_ROUTE }]
      };
    }

    if (this.match(q, ['hello', 'hi', 'hey', 'namaste'])) {
      return {
        text: `Hello ${context.userName}! Great to have you here. I'm ready to guide you through the **${context.vehicleName}** — just tell me what interests you, or pick a quick tour below.`,
        speakText: `Hello ${context.userName}. How can I help you explore the ${context.vehicleName} today?`,
        actions: [
          { label: '🏢 Showroom Tour', route: '/showroom' },
          { label: '🏎️ XUV700 360° View', route: XUV700_360_ROUTE },
          { label: '💰 Ownership Cost', route: '/ownership-cost' }
        ]
      };
    }

    return {
      text: `That's a thoughtful question! As your showroom executive, I can help with:\n\n• **Feature explanations** — ADAS, Skyroof, Adrenox\n• **Variant recommendations** for your needs\n• **360° walkthrough** — exterior & interior\n• **Real ownership costs** — EMI, fuel, service over 5 years\n• **Test drive booking**\n\nWhat would you like to explore?`,
      speakText: 'I can explain features, recommend variants, show you the 360 degree view, calculate ownership costs, or book a test drive. What would you like to do?',
      actions: [
        { label: 'XUV700 360° View', route: XUV700_360_ROUTE },
        { label: 'Ownership Cost', route: '/ownership-cost' },
        { label: 'Book Test Drive', route: '/my-account', queryParams: { tab: 'booking' } }
      ]
    };
  }

  private match(q: string, keywords: string[]): boolean {
    return keywords.some(k => q.includes(k));
  }

  private quickEmi(onRoad: number): number {
    const p = onRoad * 0.8;
    const r = 0.085 / 12;
    const n = 60;
    return Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  }
}
