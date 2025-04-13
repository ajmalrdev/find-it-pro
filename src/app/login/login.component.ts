import { Component } from '@angular/core';
import { AuthService } from '../SERVICE/auth.service';
import { Router } from '@angular/router';
import { User } from '../SERVICE/model';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  public password: any;
  public email: any;
  private readonly userDataKey = "encryptedUserData";

  constructor(
    public authService: AuthService,
    private router: Router,
  ) {}

  async onLogin(email: string, password: string) {
    try {
      const user = (await this.authService.SignIn(email, password))
      if (user) {
        console.log(user)
        const encryptedUserData = btoa(JSON.stringify(user));
        localStorage.setItem(this.userDataKey, encryptedUserData);
        this.router.navigate(['home'])

      } else {
        console.error("Invalid user object:", user);
      }
    } catch (error) {
      console.error("Login failed:", error);
    }
  }
  async ngOnInit(): Promise<void> {
    if (await this.authService.isLoggedIn()) {
      const encryptedUserData = localStorage.getItem("encryptedUserData");
      if (encryptedUserData) {
        const userEnc = atob(encryptedUserData!);
        const userData: User = JSON.parse(userEnc!);
        this.router.navigate(['home']);
      }
    }

  }

}