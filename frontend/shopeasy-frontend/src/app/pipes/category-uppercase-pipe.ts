import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'categoryUppercase',
})
export class CategoryUppercasePipe implements PipeTransform {
  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }
}
