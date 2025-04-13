import { Component, OnInit } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { NavigationExtras, Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  user: any = null;
  companies: any[] = [];
  filteredCompanies: any[] = []; 
  selectedCategory: string = 'All'; 

  isFilterMenuOpen: boolean = false; 
  isUserMenuOpen: boolean = false; 
  isMobileMenuOpen: boolean = false;

  constructor(
    private firestore: AngularFirestore,
    private afAuth: AngularFireAuth,
    private router: Router
  ) {}

  ngOnInit() {
    this.getCurrentUser();
    this.fetchCompanies();
  }

  // ✅ Get authenticated user & fetch user details
  getCurrentUser() {
    this.afAuth.authState.subscribe((user) => {
      if (user) {
        this.firestore.collection('users').doc(user.uid).valueChanges().subscribe(userData => {
          this.user = userData;
        });
      }
    });
  }

  // ✅ Fetch companies and calculate their average rating
  fetchCompanies() {
    this.firestore.collection('companies').snapshotChanges().subscribe(data => {
      this.companies = data.map(e => {
        const company = e.payload.doc.data() as any;
        company.id = e.payload.doc.id;
        this.calculateAverageRating(company.id, company);
        return company;
      });

      // Apply default filter after loading data
      this.filterCompanies();
    });
  }

  // ✅ Calculate average star rating for each company
  calculateAverageRating(companyId: string, company: any) {
    this.firestore.collection(`companies/${companyId}/reviews`).valueChanges().subscribe(reviews => {
      if (reviews.length > 0) {
        const totalStars = reviews.reduce((sum: number, review: any) => sum + (review.rating || 0), 0);
        company.averageRating = parseFloat((totalStars / reviews.length).toFixed(1)); // Round to 1 decimal place
      } else {
        company.averageRating = 0;
      }

      // ✅ Update Firestore with new average rating
      this.firestore.collection('companies').doc(companyId).update({ averageRating: company.averageRating });
    });
  }

  // ✅ Logout user & close menus
  logout() {
    this.afAuth.signOut().then(() => {
      this.user = null;
      this.isUserMenuOpen = false;
      this.router.navigate(['login']);  
    });
  }

  // ✅ Filter companies based on selected category
  filterCompanies() {
    this.filteredCompanies = this.selectedCategory === 'All'
      ? this.companies
      : this.companies.filter(company => company.category === this.selectedCategory);
  }

  // ✅ Set selected category & filter companies
  selectCategory(category: string) {
    this.selectedCategory = category;
    this.filterCompanies();
  }

  // ✅ Toggle filter menu (mobile)
  toggleFilterMenu() {
    this.isFilterMenuOpen = !this.isFilterMenuOpen;
  }

  // ✅ Toggle user dropdown menu
  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  // ✅ Toggle mobile navigation menu
  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  viewCompanies(object: any) {
    const extras: NavigationExtras = {
      state: object
    };
    this.router.navigate(['/view-details'], extras);
  }



}
