import { Component, OnInit, OnDestroy } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit, OnDestroy {
  name = '';
  email = '';
  user: any = null;
  company: any = null;

  private authSub: Subscription | undefined;
  private companySub: Subscription | undefined;

  constructor(
    private firestore: AngularFirestore,
    private afAuth: AngularFireAuth,
    private router: Router
  ) {}

  ngOnInit() {
    this.getCurrentUser();
    console.log(this.user)
  }

  ngOnDestroy() {
    this.authSub?.unsubscribe();
    this.companySub?.unsubscribe();
  }

  getCurrentUser() {
    this.authSub = this.afAuth.authState.subscribe(user => {
      if (user) {
        this.user = user;
        this.firestore.collection('users').doc(user.uid).valueChanges().subscribe((userData: any) => {
          this.name = userData?.name || '';
          this.email = userData?.email || '';
        });

        this.getCompanyByUserUID(user.uid);
      } else {
        this.router.navigate(['/login']);
      }
    });
  }

  getCompanyByUserUID(uid: string) {
    this.companySub = this.firestore.collection('companies', ref => ref.where('uid', '==', uid))
      .valueChanges({ idField: 'id' })
      .subscribe(companyData => {
        if (companyData.length > 0) {
          this.company = companyData[0];
        } else {
          console.warn('No company found for this user.');
        }
      });
  }

  updateCompany(updatedData: any) {
    if (this.company && this.company.id) {
      this.firestore.collection('companies').doc(this.company.id).update(updatedData)
        .then(() => {
          console.log('Company updated successfully!');
        })
        .catch((error) => {
          console.error('Error updating company:', error);
        });
    } else {
      console.error('No company to update.');
    }
  }

  logout() {
    this.afAuth.signOut().then(() => {
      this.user = null;
      this.router.navigate(['/login']);
    });
  }
}
