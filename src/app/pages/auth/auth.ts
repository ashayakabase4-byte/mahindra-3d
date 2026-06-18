import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { MahindraLogoComponent } from '../../components/mahindra-logo/mahindra-logo';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MahindraLogoComponent],
  templateUrl: './auth.html',
  styleUrl: './auth.css'
})
export class AuthComponent implements OnInit {
  isSignUpMode = true;
  
  username = '';
  email = '';
  password = '';
  selectedAvatar = '🔑';
  avatars = ['🔑', '🏎️', '🏁', '🔋', '⚙️', '🛡️', '🛰️', '🤖'];

  constructor(public userService: UserService, private router: Router) {}

  ngOnInit() {
    if (this.userService.isLoggedIn) {
      this.router.navigate(['/home']);
    }
  }

  selectAvatar(avatar: string) {
    this.selectedAvatar = avatar;
  }

  toggleMode() {
    this.isSignUpMode = !this.isSignUpMode;
  }

  onSubmit() {
    const name = this.username ? this.username : 'Mahindra Guest';
    const email = this.email ? this.email : 'guest@mahindra-rise.com';
    
    this.userService.login(name, email);
    this.userService.selectedAvatar = this.selectedAvatar;

    this.router.navigate(['/home']);
  }
}
