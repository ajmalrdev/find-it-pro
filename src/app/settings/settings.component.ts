import { Component } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent {
  name: string = '';
  email: string = '';
  phone: string = '';
  bio: string = '';
  

  user: any = null;
  activeTabIndex: number = 0;
  private authSub: Subscription | undefined;
  private companySub: Subscription | undefined;


  constructor(
      private firestore: AngularFirestore,
      private afAuth: AngularFireAuth,
      private router: Router,
    ) {}

    ngOnIt(){
      this.getCurrentUser();
      console.log(this.user);
    }
    ngOnDestroy() {
      this.authSub?.unsubscribe();
      this.companySub?.unsubscribe();
    }
    getCurrentUser(): void {
      this.authSub = this.afAuth.authState.subscribe(user => {
        if (user) {
          this.user = user;
          this.firestore.collection('users').doc(user.uid).valueChanges().subscribe((userData: any) => {
            this.name = userData?.name || '';
            this.email = userData?.email || '';
            this.phone = userData?.phone || '';
            this.bio = userData?.bio || '';
          });
        } else {
          this.router.navigate(['/login']);
        }
      });
    }
    updateUserProfile(): void {
      if (!this.user?.uid) return;
    
      const updatedData = {
        name: this.name,
        email: this.email,
        phone: this.phone,
        bio: this.bio,
      };
    
      this.firestore.collection('users').doc(this.user.uid).update(updatedData)
        .then(() => {
          console.log('User profile updated successfully!');
        })
        .catch((error) => {
          console.error('Error updating user profile:', error);
        });
    }
    

  // Method to change the active tab
  changeTab(index: number): void {
    this.activeTabIndex = index;
  }
}
