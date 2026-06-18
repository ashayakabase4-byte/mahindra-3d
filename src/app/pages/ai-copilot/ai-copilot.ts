import { Component, OnInit, AfterViewChecked, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CarDataService } from '../../services/car-data.service';
import { UserService } from '../../services/user.service';
import { SalesAvatarService, SalesAction, SalesResponse } from '../../services/sales-avatar.service';
import { OwnershipCostService } from '../../services/ownership-cost.service';
import { MahindraLogoComponent } from '../../components/mahindra-logo/mahindra-logo';
import { AnimatedSalesExecutiveComponent } from '../../components/animated-sales-executive/animated-sales-executive.component';
import { SHOWCASE_VEHICLE_NAME, VIRTUAL_SHOWROOM_TITLE, VIKRAM_SINGH_MODEL_URL } from '../../constants/showcase';
import { XUV700_HERO_IMAGE, OFFICIAL_XUV700_COLORS } from '../../constants/xuv700-official';

interface Message {
  sender: 'user' | 'executive';
  text: string;
  timestamp: Date;
  actions?: SalesAction[];
}

@Component({
  selector: 'app-ai-copilot',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MahindraLogoComponent, AnimatedSalesExecutiveComponent],
  templateUrl: './ai-copilot.html',
  styleUrl: './ai-copilot.css'
})
export class AiCopilotComponent implements OnInit, AfterViewChecked {
  @ViewChild('chatScroll') chatScroll?: ElementRef;

  showroomTitle = VIRTUAL_SHOWROOM_TITLE;
  vehicleName = SHOWCASE_VEHICLE_NAME;
  userMessage = '';
  messages: Message[] = [];
  isTyping = false;
  chatOpen = false;
  private shouldScroll = false;
  private carImageOverride: string | null = null;
  private carImageFailed = false;

  readonly vikramModelUrl = VIKRAM_SINGH_MODEL_URL;
  readonly heroCarImage = XUV700_HERO_IMAGE;

  constructor(
    private carDataService: CarDataService,
    public userService: UserService,
    public salesAvatar: SalesAvatarService,
    private ownership: OwnershipCostService,
    private router: Router
  ) {}

  onCarImageError() {
    if (this.carImageFailed) return;
    this.carImageFailed = true;
    const blue = OFFICIAL_XUV700_COLORS.find(c => c.imageKey === 'Electric_Blue');
    if (blue) this.carImageOverride = blue.fallbackUrl;
  }

  get displayCarImage(): string {
    return this.carImageOverride ?? this.heroCarImage;
  }

  get executiveLine(): string {
    const last = [...this.messages].reverse().find(m => m.sender === 'executive');
    if (last) return last.text.replace(/\*\*/g, '');
    return `Welcome to ${this.showroomTitle}. I'm ${this.salesAvatar.executiveName}, your virtual showroom executive. Let me guide you through the ${this.vehicleName}.`;
  }

  ngOnInit() {
    const v = this.carDataService.getShowcaseVehicle();
    this.vehicleName = v.name;
    const welcome = this.salesAvatar.getWelcomeMessage(this.userService.username, v.name);
    this.pushExecutiveMessage(welcome);
    setTimeout(() => this.salesAvatar.speak(welcome.speakText), 800);
  }

  ngAfterViewChecked() {
    if (this.shouldScroll && this.chatScroll) {
      const el = this.chatScroll.nativeElement;
      el.scrollTop = el.scrollHeight;
      this.shouldScroll = false;
    }
  }

  sendMessage(text: string) {
    if (!text.trim() || this.isTyping) return;
    this.chatOpen = true;
    this.messages.push({ sender: 'user', text, timestamp: new Date() });
    this.userMessage = '';
    this.isTyping = true;
    this.shouldScroll = true;
    this.userService.addXP(10);

    setTimeout(() => {
      const v = this.carDataService.getShowcaseVehicle();
      const onRoad = this.ownership.defaultOnRoadFromExShowroom(v.basePrice);
      const res = this.salesAvatar.respond(text, {
        userName: this.userService.username,
        vehicleName: v.name,
        basePrice: v.basePrice,
        onRoadEstimate: onRoad
      });
      this.pushExecutiveMessage(res);
      this.salesAvatar.speak(res.speakText);
      this.isTyping = false;
      this.shouldScroll = true;
    }, 900);
  }

  toggleVoice() { this.salesAvatar.toggleVoice(); }
  toggleChat() { this.chatOpen = !this.chatOpen; }

  runAction(action: SalesAction) {
    if (action.message) {
      this.messages.push({ sender: 'executive', text: action.message, timestamp: new Date() });
      this.salesAvatar.speak(action.message);
    }
    if (action.externalUrl) {
      window.open(action.externalUrl, '_blank', 'noopener,noreferrer');
    } else if (action.route) {
      this.router.navigate([action.route], { queryParams: action.queryParams });
    }
    this.chatOpen = true;
    this.shouldScroll = true;
  }

  private pushExecutiveMessage(res: SalesResponse) {
    this.messages.push({
      sender: 'executive',
      text: res.text,
      timestamp: new Date(),
      actions: res.actions
    });
  }
}
