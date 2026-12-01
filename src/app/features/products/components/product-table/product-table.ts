
import { Component,EventEmitter, Input, Output} from '@angular/core';
import { SlicePipe } from '@angular/common';
import { Product } from '../../models/product';

@Component({
  selector: 'app-product-table',
  standalone: true,
  imports: [SlicePipe],
  templateUrl: './product-table.html',
  styleUrl: './product-table.css'
})
export class ProductTable {
  @Input() products: Product[] = [];
  @Output() edit = new EventEmitter<Product>();
  @Output() delete = new EventEmitter<Product>();
}