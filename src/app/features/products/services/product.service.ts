
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

import { Product } from '../models/product';
import { MOCK_PRODUCTS } from '../models/product-mock';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly storageKey = 'financial-products';

  constructor() {
    this.initializeStorage();
  }

  // Cargar los productos iniciales una sola vez
  private initializeStorage(): void {
    const storedProducts = localStorage.getItem(this.storageKey);

    if (storedProducts === null) {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(MOCK_PRODUCTS)
      );
    }
  }

  // Obtener los productos guardados
  private readProducts(): Product[] {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) as Product[] : [];
  }

  // Guardar los productos
  private saveProducts(products: Product[]): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(products)
    );
  }

  // F1: Consultar productos
  getProducts(): Observable<Product[]> {
    return of(this.readProducts());
  }

  // Verificar si existe un ID
  verifyProductId(id: string): Observable<boolean> {
    const exists = this.readProducts().some(
      product => product.id.toLowerCase() === id.toLowerCase()
    );

    return of(exists);
  }

  // F4: Crear producto
  createProduct(product: Product): Observable<Product> {
    const products = this.readProducts();

    const exists = products.some(
      item => item.id.toLowerCase() === product.id.toLowerCase()
    );

    if (exists) {
      return throwError(() => new Error('El ID ya existe.'));
    }

    this.saveProducts([...products, product]);

    return of(product);
  }

  // F5: Actualizar producto
  updateProduct(product: Product): Observable<Product> {
    const products = this.readProducts();

    const index = products.findIndex(
      item => item.id === product.id
    );

    if (index === -1) {
      return throwError(() => new Error('Producto no encontrado.'));
    }

    products[index] = product;
    this.saveProducts(products);

    return of(product);
  }

  // F6: Eliminar producto
  deleteProduct(id: string): Observable<unknown> {
    const products = this.readProducts();

    const filteredProducts = products.filter(
      product => product.id !== id
    );

    if (filteredProducts.length === products.length) {
      return throwError(() => new Error('Producto no encontrado.'));
    }

    this.saveProducts(filteredProducts);

    return of({ message: 'Producto eliminado correctamente.' });
  }
}