import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'categoryUppercase',
  standalone: true
})
export class CategoryUppercasePipe implements PipeTransform {

  transform(value: string): string {
    return value ? value.toUpperCase() : '';
  }
}
