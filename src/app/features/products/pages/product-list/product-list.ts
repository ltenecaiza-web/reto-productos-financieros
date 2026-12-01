
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';
import { ProductTable } from '../../components/product-table/product-table';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [ProductTable, RouterLink],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {
  private readonly productService = inject(ProductService);

  products = signal<Product[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  // F2: búsqueda
  searchTerm = signal('');

  // F3: paginación
  pageSize = signal(5);
  currentPage = signal(1);

  filteredProducts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    if (!term) {
      return this.products();
    }

    return this.products().filter(product =>
      product.id.toLowerCase().includes(term) ||
      product.name.toLowerCase().includes(term) ||
      product.description.toLowerCase().includes(term)
    );
  });
  private readonly router = inject(Router);

    selectedProduct = signal<Product | null>(null);
    showDeleteModal = signal(false);

    editProduct(product: Product): void {
      this.router.navigate(['/products/edit', product.id]);
    }

    openDeleteModal(product: Product): void {
      this.selectedProduct.set(product);
      this.showDeleteModal.set(true);
    }

    closeDeleteModal(): void {
      this.showDeleteModal.set(false);
      this.selectedProduct.set(null);
    }

    confirmDelete(): void {
      const product = this.selectedProduct();

      if (!product) {
        return;
      }

      this.productService.deleteProduct(product.id).subscribe({
        next: () => {
          this.closeDeleteModal();
          this.loadProducts();
        },
        error: (error) => {
          console.error('Error al eliminar producto:', error);
          this.errorMessage.set('No fue posible eliminar el producto.');
          this.closeDeleteModal();
        }
      });
    }

  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();

    return this.filteredProducts().slice(
      start,
      start + this.pageSize()
    );
  });

  totalPages = computed(() =>
    Math.max(1, Math.ceil(
      this.filteredProducts().length / this.pageSize()
    ))
  );

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products.set(data);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error al consultar productos:', error);
        this.errorMessage.set(
          'No fue posible cargar los productos. Intenta nuevamente.'
        );
        this.loading.set(false);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  onPageSizeChange(value: number): void {
    this.pageSize.set(value);
    this.currentPage.set(1);
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(page => page - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(page => page + 1);
    }
  }
}