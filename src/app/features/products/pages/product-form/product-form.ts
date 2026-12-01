import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {AbstractControl, AsyncValidatorFn, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { map, of } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  today = this.getToday();
  errorMessage = '';
  successMessage = '';
  saving = false;

  editing = false;
  private productId = '';
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      return;
    }

    this.editing = true;
    this.productId = id;

    this.productService.getProducts().subscribe({
      next: (products) => {
        const product = products.find(item => item.id === id);
        if (!product) {
          this.router.navigate(['/products']);
          return;
        }
        this.productForm.patchValue(product);
        this.form.id.disable();
      },
      error: () => {
        this.router.navigate(['/products']);
      }
    });
  }

  productForm = this.fb.group({
    id: this.fb.control('', {
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(10)
      ],
      asyncValidators: [this.idExistsValidator()],
      updateOn: 'blur'
    }),
    name: ['', [
      Validators.required,
      Validators.minLength(5),
      Validators.maxLength(100)
    ]],
    description: ['', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(200)
    ]],
    logo: ['', Validators.required],
    date_release: [this.today, Validators.required],
    date_revision: [
      this.addOneYear(this.today),
      Validators.required
    ]
    
  }, {
    validators: [this.validateDates]
  });

  private getToday(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  private addOneYear(dateValue: string): string {
    const date = new Date(`${dateValue}T12:00:00`);
    date.setFullYear(date.getFullYear() + 1);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  private idExistsValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      const id = String(control.value ?? '').trim();

      if (!id || id.length < 3 || id.length > 10) {
        return of(null);
      }

      return this.productService.verifyProductId(id).pipe(
        map(exists => exists ? { idExists: true } : null)
      );
    };
  }

  validateDates(control: AbstractControl): ValidationErrors | null {
    const release = control.get('date_release')?.value as string | null;
    const revision = control.get('date_revision')?.value as string | null;

    if (!release || !revision) {
      return null;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const releaseDate = new Date(`${release}T00:00:00`);
    const expectedRevision = new Date(`${release}T12:00:00`);
    expectedRevision.setFullYear(expectedRevision.getFullYear() + 1);

    const year = expectedRevision.getFullYear();
    const month = String(expectedRevision.getMonth() + 1).padStart(2, '0');
    const day = String(expectedRevision.getDate()).padStart(2, '0');
    const expectedValue = `${year}-${month}-${day}`;

    if (releaseDate < today) {
      return { releaseDateInvalid: true };
    }

    if (revision !== expectedValue) {
      return { revisionDateInvalid: true };
    }

    return null;
  }

  onReleaseChange(): void {
    const release = this.productForm.controls.date_release.value;

    if (release) {
      this.productForm.controls.date_revision.setValue(
        this.addOneYear(release)
      );
    }
  }

  resetForm(): void {
    this.productForm.reset({
      id: '',
      name: '',
      description: '',
      logo: '',
      date_release: this.today,
      date_revision: this.addOneYear(this.today)
    });

    this.errorMessage = '';
    this.successMessage = '';
     if (this.editing) {
        const currentId = this.productId;

        this.productForm.reset({
          id: currentId,
          name: '',
          description: '',
          logo: '',
          date_release: this.today,
          date_revision: this.addOneYear(this.today)
        });

        // Mantener el ID deshabilitado durante la edición
        this.form.id.disable();

      } else {
        this.productForm.reset({
          id: '',
          name: '',
          description: '',
          logo: '',
          date_release: this.today,
          date_revision: this.addOneYear(this.today)
        });
      }
  }
  submitForm(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.saving = true;

    const product = this.productForm.getRawValue() as Product;

    const request = this.editing
      ? this.productService.updateProduct({
          ...product,
          id: this.productId
        })
      : this.productService.createProduct(product);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/products']);
      },
      error: (error) => {
        this.saving = false;
        this.errorMessage =
          error.message || 'No fue posible guardar el producto.';
      }
    });
  }
  get form() {
    return this.productForm.controls;
  }
}