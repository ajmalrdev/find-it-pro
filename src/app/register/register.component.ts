import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs/operators';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  company = {
    id: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    services: [''],
    category: '',
    location: '',
    logoUrl: '',
    description: '',
    details: ''
  };

  selectedFile: File | null = null;
  previewUrl: string | ArrayBuffer | null = null;
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private firestore: AngularFirestore,
    private storage: AngularFireStorage,
    private snackBar: MatSnackBar
  ) {}

  // ✅ Add new service input field
  addService() {
    this.company.services.push('');
  }

  // ✅ Remove service input field
  removeService(index: number) {
    if (this.company.services.length > 1) {
      this.company.services.splice(index, 1);
    }
  }

  // ✅ Handle file selection & show preview
  onFileSelected(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];

      // Show Image Preview
      const reader = new FileReader();
      reader.onload = (e) => (this.previewUrl = reader.result);
      reader.readAsDataURL(this.selectedFile!);
    }
  }

  // ✅ Form Submission
  async onSubmit() {
    if (
      !this.company.name ||
      !this.company.email ||
      !this.company.phone ||
      !this.company.address ||
      !this.company.category ||
      !this.company.location ||
      !this.company.description ||
      !this.company.details
    ) {
      this.snackBar.open('Please fill out all required fields.', 'Close', { duration: 3000 });
      return;
    }

    if (!this.selectedFile) {
      this.snackBar.open('Please upload a company logo.', 'Close', { duration: 3000 });
      return;
    }

    // ✅ Filter out empty service fields
    this.company.services = this.company.services.filter(service => service.trim() !== '');
    if (this.company.services.length === 0) {
      this.snackBar.open('Please add at least one valid service.', 'Close', { duration: 3000 });
      return;
    }

    console.log('Uploading company:', this.company); // Debugging log

    this.isLoading = true;

    try {
      const filePath = `company-logos/${Date.now()}_${this.selectedFile.name}`;
      const fileRef = this.storage.ref(filePath);
      const uploadTask = this.storage.upload(filePath, this.selectedFile);

      // ✅ Upload the file and get its download URL
      await lastValueFrom(uploadTask.snapshotChanges());

      const logoUrl = await lastValueFrom(fileRef.getDownloadURL());
      this.company.logoUrl = logoUrl;

      // ✅ Add to Firestore with a dynamically generated ID
      const docRef = await this.firestore.collection('companies').add({
        ...this.company, // Spread operator to ensure object structure is correct
        services: [...this.company.services] // Ensures services array is properly stored
      });

      // ✅ Update Firestore with document ID
      await docRef.update({ id: docRef.id });

      console.log('Successfully uploaded to Firestore:', this.company); // Debugging log

      this.isLoading = false;
      this.snackBar.open('Company registered successfully!', 'Close', { duration: 3000 });

      // ✅ Navigate to Home after successful registration
      this.router.navigate(['/home']);
    } catch (error: any) {
      this.isLoading = false;
      console.error('Error uploading:', error); // Debugging log
      this.snackBar.open(`Error: ${error.message}`, 'Close', { duration: 5000 });
    }
  }
}
