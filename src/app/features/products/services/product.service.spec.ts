
import { firstValueFrom } from 'rxjs';
import { ProductService } from './product.service';
import { Product } from '../models/product';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    localStorage.clear();
    service = new ProductService();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('debe obtener la lista de productos mock', async () => {
    const products = await firstValueFrom(service.getProducts());

    expect(products.length).toBeGreaterThan(0);
  });

  it('debe verificar si un ID existe', async () => {
    const exists = await firstValueFrom(
      service.verifyProductId('cta-ahorro')
    );

    expect(exists).toBe(true);
  });

  it('debe devolver false cuando el ID no existe', async () => {
    const exists = await firstValueFrom(
      service.verifyProductId('no-existe')
    );

    expect(exists).toBe(false);
  });

  it('debe crear un producto nuevo', async () => {
    const product: Product = {
      id: 'nuevo-01',
      name: 'Producto Nuevo',
      description: 'Descripción del producto nuevo',
      logo: 'https://example.com/logo.png',
      date_release: '2026-12-01',
      date_revision: '2027-12-01'
    };

    const result = await firstValueFrom(
      service.createProduct(product)
    );

    expect(result.id).toBe('nuevo-01');

    const products = await firstValueFrom(service.getProducts());

    expect(products.some(item => item.id === 'nuevo-01')).toBe(true);
  });

  it('debe rechazar la creación de un ID duplicado', async () => {
    const product: Product = {
      id: 'cta-ahorro',
      name: 'Producto Duplicado',
      description: 'Descripción del producto duplicado',
      logo: 'https://example.com/logo.png',
      date_release: '2026-12-01',
      date_revision: '2027-12-01'
    };

    await expect(
      firstValueFrom(service.createProduct(product))
    ).rejects.toThrow('El ID ya existe.');
  });

  it('debe actualizar un producto existente', async () => {
    const products = await firstValueFrom(service.getProducts());
    const original = products[0];

    const updatedProduct: Product = {
      ...original,
      name: 'Producto Actualizado'
    };

    const result = await firstValueFrom(
      service.updateProduct(updatedProduct)
    );

    expect(result.name).toBe('Producto Actualizado');

    const updatedProducts = await firstValueFrom(service.getProducts());

    expect(updatedProducts[0].name).toBe('Producto Actualizado');
  });

  it('debe mostrar error al actualizar un producto inexistente', async () => {
    const product: Product = {
      id: 'no-existe',
      name: 'Producto Inexistente',
      description: 'Descripción de producto inexistente',
      logo: 'https://example.com/logo.png',
      date_release: '2026-12-01',
      date_revision: '2027-12-01'
    };

    await expect(
      firstValueFrom(service.updateProduct(product))
    ).rejects.toThrow('Producto no encontrado.');
  });

  it('debe eliminar un producto', async () => {
    await firstValueFrom(service.deleteProduct('cta-ahorro'));

    const exists = await firstValueFrom(
      service.verifyProductId('cta-ahorro')
    );

    expect(exists).toBe(false);
  });

  it('debe mostrar error al eliminar un producto inexistente', async () => {
    await expect(
      firstValueFrom(service.deleteProduct('no-existe'))
    ).rejects.toThrow('Producto no encontrado.');
  });

  it('debe conservar los productos existentes en localStorage', async () => {
    const product: Product = {
      id: 'guardado-01',
      name: 'Producto Guardado',
      description: 'Producto almacenado previamente',
      logo: 'https://example.com/logo.png',
      date_release: '2026-12-01',
      date_revision: '2027-12-01'
    };

    localStorage.setItem(
      'financial-products',
      JSON.stringify([product])
    );

    const newService = new ProductService();
    const products = await firstValueFrom(newService.getProducts());

    expect(products).toHaveLength(1);
    expect(products[0].id).toBe('guardado-01');
  });
});