
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { ProductForm } from './product-form';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';

describe('ProductForm', () => {
  let component: ProductForm;
  let fixture: ComponentFixture<ProductForm>;
  let productService: {
    getProducts: ReturnType<typeof vi.fn>;
    verifyProductId: ReturnType<typeof vi.fn>;
    createProduct: ReturnType<typeof vi.fn>;
    updateProduct: ReturnType<typeof vi.fn>;
  };
  let router: {navigate: ReturnType<typeof vi.fn> };

  const getDateValues = () => {
    const today = new Date();
    const release = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');

    const revisionDate = new Date(`${release}T12:00:00`);
    revisionDate.setFullYear(revisionDate.getFullYear() + 1);

    const revision = [
      revisionDate.getFullYear(),
      String(revisionDate.getMonth() + 1).padStart(2, '0'),
      String(revisionDate.getDate()).padStart(2, '0')
    ].join('-');

    return { release, revision };
  };

  const createProduct = (): Product => {
    const dates = getDateValues();

    return {
      id: 'prod001',
      name: 'Producto financiero',
      description: 'Descripción de producto financiero',
      logo: 'https://example.com/logo.png',
      date_release: dates.release,
      date_revision: dates.revision
    };
  };

  const setup = async (
    routeId: string | null = null,
    products: Product[] = [createProduct()],
    getProductsError = false
  ) => {
    productService = {
      getProducts: vi.fn().mockReturnValue(
        getProductsError
          ? throwError(() => new Error('Error al consultar'))
          : of(products)
      ),
      verifyProductId: vi.fn().mockReturnValue(of(false)),
      createProduct: vi.fn().mockReturnValue(of(createProduct())),
      updateProduct: vi.fn().mockReturnValue(of(createProduct()))
    };

    await TestBed.configureTestingModule({
      imports: [ProductForm],
      providers: [
        {
          provide: Router,
          useValue: {
            navigate: vi.fn().mockResolvedValue(true)
          }
        },
        { provide: ProductService, useValue: productService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap(
                routeId ? { id: routeId } : {}
              )
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductForm);
    component = fixture.componentInstance;
    router = TestBed.inject(Router) as unknown as typeof router;

    fixture.detectChanges();
    await fixture.whenStable();
  };

  const fillValidForm = async () => {
    const dates = getDateValues();

    component.productForm.patchValue({
      id: 'nuevo01',
      name: 'Producto financiero',
      description: 'Descripción de producto financiero',
      logo: 'https://example.com/logo.png',
      date_release: dates.release,
      date_revision: dates.revision
    });

    component.form.id.updateValueAndValidity();
    await fixture.whenStable();
  };

  it('should create', async () => {
    await setup();
    expect(component).toBeTruthy();
  });

  it('should initialize today and revision dates', async () => {
    await setup();

    expect(component.today).toBeTruthy();
    expect(component.form.date_release.value).toBe(component.today);
    expect(component.form.date_revision.value).toBeTruthy();
  });

  it('should not activate edit mode when there is no route ID', async () => {
    await setup();

    expect(component.editing).toBe(false);
    expect(productService.getProducts).not.toHaveBeenCalled();
  });

  it('should load a product when editing', async () => {
    const product = createProduct();
    await setup(product.id, [product]);

    expect(component.editing).toBe(true);
    expect(component.form.id.value).toBe(product.id);
    expect(component.form.id.disabled).toBe(true);
    expect(component.form.name.value).toBe(product.name);
  });

  it('should navigate to products when the product does not exist', async () => {
    await setup('inexistente', []);

    expect(router.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should navigate to products when loading fails', async () => {
    await setup('prod001', [], true);

    expect(router.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should validate required fields', async () => {
    await setup();

    expect(component.form.id.hasError('required')).toBe(true);
    expect(component.form.name.hasError('required')).toBe(true);
    expect(component.form.description.hasError('required')).toBe(true);
    expect(component.form.logo.hasError('required')).toBe(true);
  });

  it('should validate ID minimum and maximum length', async () => {
    await setup();

    component.form.id.setValue('ab');
    expect(component.form.id.hasError('minlength')).toBe(true);

    component.form.id.setValue('12345678901');
    expect(component.form.id.hasError('maxlength')).toBe(true);
  });

  it('should validate name length', async () => {
    await setup();

    component.form.name.setValue('Abc');
    expect(component.form.name.hasError('minlength')).toBe(true);

    component.form.name.setValue('A'.repeat(101));
    expect(component.form.name.hasError('maxlength')).toBe(true);
  });

  it('should validate description length', async () => {
    await setup();

    component.form.description.setValue('Corta');
    expect(component.form.description.hasError('minlength')).toBe(true);

    component.form.description.setValue('A'.repeat(201));
    expect(component.form.description.hasError('maxlength')).toBe(true);
  });

  it('should detect an existing ID', async () => {
    await setup();

    productService.verifyProductId.mockReturnValue(of(true));

    component.form.id.setValue('prod001');
    component.form.id.updateValueAndValidity();

    await fixture.whenStable();

    expect(component.form.id.hasError('idExists')).toBe(true);
  });

  it('should accept an ID that does not exist', async () => {
    await setup();

    productService.verifyProductId.mockReturnValue(of(false));

    component.form.id.setValue('nuevo01');
    component.form.id.updateValueAndValidity();

    await fixture.whenStable();

    expect(component.form.id.hasError('idExists')).toBe(false);
  });

  it('should not verify an ID with invalid length', async () => {
    await setup();

    component.form.id.setValue('ab');
    component.form.id.updateValueAndValidity();

    await fixture.whenStable();

    expect(productService.verifyProductId).not.toHaveBeenCalled();
  });

  it('should detect a release date before today', async () => {
    await setup();

    component.form.date_release.setValue('2020-01-01');
    component.form.date_revision.setValue('2021-01-01');

    expect(component.productForm.hasError('releaseDateInvalid')).toBe(true);
  });

  it('should detect an incorrect revision date', async () => {
    await setup();

    const dates = getDateValues();

    component.form.date_release.setValue(dates.release);
    component.form.date_revision.setValue('2030-01-01');

    expect(component.productForm.hasError('revisionDateInvalid')).toBe(true);
  });

  it('should accept valid release and revision dates', async () => {
    await setup();

    const dates = getDateValues();

    component.form.date_release.setValue(dates.release);
    component.form.date_revision.setValue(dates.revision);

    expect(component.productForm.errors).toBeNull();
  });

  it('should not validate dates when one date is empty', async () => {
    await setup();

    component.form.date_release.setValue('');
    component.form.date_revision.setValue('');

    expect(component.productForm.errors).toBeNull();
  });

  it('should update revision date when release date changes', async () => {
    await setup();

    const dates = getDateValues();

    component.form.date_release.setValue(dates.release);
    component.onReleaseChange();

    expect(component.form.date_revision.value).toBe(dates.revision);
  });

  it('should reset the form in create mode', async () => {
    await setup();

    component.form.name.setValue('Producto financiero');
    component.errorMessage = 'Error';
    component.successMessage = 'Correcto';

    component.resetForm();

    expect(component.form.name.value).toBe('');
    expect(component.form.id.value).toBe('');
    expect(component.errorMessage).toBe('');
    expect(component.successMessage).toBe('');
  });

  it('should reset the form and preserve disabled ID in edit mode', async () => {
    const product = createProduct();
    await setup(product.id, [product]);

    component.resetForm();

    expect(component.form.id.value).toBe(product.id);
    expect(component.form.id.disabled).toBe(true);
    expect(component.form.name.value).toBe('');
  });

  it('should not submit an invalid form', async () => {
    await setup();

    component.submitForm();

    expect(productService.createProduct).not.toHaveBeenCalled();
    expect(component.saving).toBe(false);
  });

  it('should create a product successfully', async () => {
    await setup();
    await fillValidForm();

    component.submitForm();

    expect(productService.createProduct).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/products']);
    expect(component.saving).toBe(false);
  });

  it('should show an error when product creation fails', async () => {
    await setup();
    await fillValidForm();

    productService.createProduct.mockReturnValue(
      throwError(() => new Error('No se pudo crear'))
    );

    component.submitForm();

    expect(component.errorMessage).toBe('No se pudo crear');
    expect(component.saving).toBe(false);
  });

  it('should use a default message when creation fails without an error message', async () => {
    await setup();
    await fillValidForm();

    productService.createProduct.mockReturnValue(
      throwError(() => ({}))
    );

    component.submitForm();

    expect(component.errorMessage).toBe(
      'No fue posible guardar el producto.'
    );
    expect(component.saving).toBe(false);
  });

  it('should update a product successfully', async () => {
    const product = createProduct();
    await setup(product.id, [product]);

    component.form.name.setValue('Producto actualizado');
    component.form.description.setValue('Descripción actualizada del producto');
    component.form.logo.setValue('https://example.com/logo.png');

    component.submitForm();

    expect(productService.updateProduct).toHaveBeenCalledWith(
      expect.objectContaining({
        id: product.id,
        name: 'Producto actualizado'
      })
    );
    expect(router.navigate).toHaveBeenCalledWith(['/products']);
    expect(component.saving).toBe(false);
  });

  it('should show an error when product update fails', async () => {
    const product = createProduct();
    await setup(product.id, [product]);

    component.form.name.setValue('Producto actualizado');
    component.form.description.setValue('Descripción actualizada del producto');
    component.form.logo.setValue('https://example.com/logo.png');

    productService.updateProduct.mockReturnValue(
      throwError(() => new Error('No se pudo actualizar'))
    );

    component.submitForm();

    expect(component.errorMessage).toBe('No se pudo actualizar');
    expect(component.saving).toBe(false);
  });
});