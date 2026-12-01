export interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;
  role: 'ADMIN' | 'USER';
}

export interface Product {
  id?: number;
  productName: string;
  category: string;
  price: number;
  quantity: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
