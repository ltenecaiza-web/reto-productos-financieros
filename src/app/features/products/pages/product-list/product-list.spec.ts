import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ProductList } from './product-list';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';

describe('ProductList', () => {
  let serviceMock: {
    getProducts: ReturnType<typeof vi.fn>;
    deleteProduct: ReturnType<typeof vi.fn>;
  };

  const mockProducts: Product[] = Array.from(
    { length: 12 },
    (_, index) => ({
      id: `prod-${index + 1}`,
      name: `Producto ${index + 1}`,
      description: `Descripción del producto ${index + 1}`,
      logo: 'https://example.com/logo.png',
      date_release: '2026-12-01',
      date_revision: '2027-12-01'
    })
  );

  beforeEach(async () => {
    serviceMock = {
      getProducts: vi.fn().mockReturnValue(of(mockProducts)),
      deleteProduct: vi.fn().mockReturnValue(
        of({ message: 'Producto eliminado' })
      )
    };

    await TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: serviceMock
        }
      ]
    }).compileComponents();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(ProductList);
    fixture.detectChanges();

    return {
      fixture,
      component: fixture.componentInstance
    };
  }

  it('debe crear el componente', () => {
    const { component } = createComponent();

    expect(component).toBeTruthy();
  });

  it('debe cargar los productos al iniciar', () => {
    const { component } = createComponent();

    expect(component.products().length).toBe(12);
    expect(component.loading()).toBe(false);
    expect(component.errorMessage()).toBe('');
  });

  it('debe mostrar un error cuando falla la carga', () => {
    serviceMock.getProducts.mockReturnValue(
      throwError(() => new Error('Error de conexión'))
    );

    const { component } = createComponent();
    expect(component.loading()).toBe(false);
    expect(component.errorMessage()).toBe(
      'No fue posible cargar los productos. Intenta nuevamente.'
    );
  });

  it('debe filtrar productos por nombre', () => {
    const { component } = createComponent();
    component.onSearchChange('Producto 1');
    expect(component.filteredProducts().length).toBe(4);
  });

  it('debe filtrar productos por ID', () => {
    const { component } = createComponent();
    component.onSearchChange('prod-2');
    expect(component.filteredProducts().length).toBe(1);
  });

  it('debe filtrar productos por descripción', () => {
    const { component } = createComponent();
    component.onSearchChange('descripción del producto 3');
    expect(component.filteredProducts().length).toBe(1);
    expect(component.filteredProducts()[0].id).toBe('prod-3');
  });

  it('debe ignorar mayúsculas y espacios en la búsqueda', () => {
    const { component } = createComponent();
    component.onSearchChange('  PRODUCTO 2  ');
    expect(component.filteredProducts().length).toBe(1);
  });

  it('debe mostrar los productos según el tamaño de página', () => {
    const { component } = createComponent();
    expect(component.paginatedProducts().length).toBe(5);
    component.onPageSizeChange(10);
    expect(component.paginatedProducts().length).toBe(10);
    expect(component.pageSize()).toBe(10);
    expect(component.currentPage()).toBe(1);
  });

  it('debe calcular correctamente el total de páginas', () => {
    const { component } = createComponent();
    expect(component.totalPages()).toBe(3);
    component.onPageSizeChange(10);
    expect(component.totalPages()).toBe(2);
  });

  it('debe avanzar a la siguiente página', () => {
    const { component } = createComponent();

    component.nextPage();

    expect(component.currentPage()).toBe(2);
  });

  it('no debe avanzar más allá de la última página', () => {
    const { component } = createComponent();

    component.currentPage.set(3);
    component.nextPage();

    expect(component.currentPage()).toBe(3);
  });

  it('debe regresar a la página anterior', () => {
    const { component } = createComponent();

    component.currentPage.set(2);
    component.previousPage();

    expect(component.currentPage()).toBe(1);
  });

  it('no debe retroceder antes de la primera página', () => {
    const { component } = createComponent();

    component.previousPage();

    expect(component.currentPage()).toBe(1);
  });

  it('debe reiniciar la página al cambiar la búsqueda', () => {
    const { component } = createComponent();

    component.currentPage.set(2);
    component.onSearchChange('Producto 1');

    expect(component.currentPage()).toBe(1);
  });

  it('debe navegar a la edición del producto', async () => {
    const { component } = createComponent();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate');

    component.editProduct(mockProducts[0]);

    expect(navigateSpy).toHaveBeenCalledWith([
      '/products/edit',
      'prod-1'
    ]);
  });

  it('debe abrir el modal de eliminación', () => {
    const { component } = createComponent();

    component.openDeleteModal(mockProducts[0]);

    expect(component.showDeleteModal()).toBe(true);
    expect(component.selectedProduct()?.id).toBe('prod-1');
  });

  it('debe cerrar el modal y limpiar el producto seleccionado', () => {
    const { component } = createComponent();

    component.openDeleteModal(mockProducts[0]);
    component.closeDeleteModal();

    expect(component.showDeleteModal()).toBe(false);
    expect(component.selectedProduct()).toBeNull();
  });

  it('debe eliminar un producto correctamente', () => {
    const { component } = createComponent();

    component.openDeleteModal(mockProducts[0]);
    component.confirmDelete();

    expect(serviceMock.deleteProduct).toHaveBeenCalledWith('prod-1');
    expect(component.showDeleteModal()).toBe(false);
    expect(component.selectedProduct()).toBeNull();
    expect(serviceMock.getProducts).toHaveBeenCalledTimes(2);
  });

  it('no debe eliminar cuando no hay producto seleccionado', () => {
    const { component } = createComponent();

    component.confirmDelete();

    expect(serviceMock.deleteProduct).not.toHaveBeenCalled();
  });

  it('debe mostrar un error cuando falla la eliminación', () => {
    serviceMock.deleteProduct.mockReturnValue(
      throwError(() => new Error('Error al eliminar'))
    );

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { component } = createComponent();

    component.openDeleteModal(mockProducts[0]);
    component.confirmDelete();

    expect(component.errorMessage()).toBe(
      'No fue posible eliminar el producto.'
    );
    expect(component.showDeleteModal()).toBe(false);
    expect(component.selectedProduct()).toBeNull();

    consoleSpy.mockRestore();
  });
});