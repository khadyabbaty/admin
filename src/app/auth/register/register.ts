import { Component } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService, RegisterRequest } from '../auth';

interface RegisterForm {
  username: FormControl<string>;
  password: FormControl<string>;
  email: FormControl<string>;
  adresse: FormControl<string>;
  telephone: FormControl<string>;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.scss']
})
export class Register {
  registerForm: FormGroup<RegisterForm>;
  submitting = false;

  constructor(private authService: AuthService) {
    this.registerForm = new FormGroup<RegisterForm>({
      username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
      adresse: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      telephone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    });
  }

  /** 👉 Ajout du getter attendu par le template */
  get f() {
    return this.registerForm.controls; // permet f.username, f.email, etc. dans le template
  }

  // (facultatif) getters pratiques si tu veux les utiliser directement dans le template
  get username() { return this.registerForm.controls.username; }
  get password() { return this.registerForm.controls.password; }
  get email()    { return this.registerForm.controls.email; }
  get adresse()  { return this.registerForm.controls.adresse; }
  get telephone(){ return this.registerForm.controls.telephone; }

  onSubmit() {
    if (this.registerForm.invalid || this.submitting) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const data: RegisterRequest = { ...this.registerForm.value, profil: 'ADMIN' } as RegisterRequest;

    this.authService.register(data).subscribe({
      next: (res) => {
        alert(res);
        this.registerForm.reset();
      },
      error: (err) => {
        if (err.status === 400) {
          alert(err.error);
        } else {
          alert('Une erreur est survenue lors de l’inscription.');
        }
      },
      complete: () => {
        this.submitting = false;
      }
    });
  }
}
