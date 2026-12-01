
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserService } from '../services/user.service';

export const userGuard: CanActivateFn = () => {

  const userService = inject(UserService);
  const router = inject(Router);

  const user = userService.getCurrentUser();

  if (user?.role === 'USER') {
    return true;
  }

  router.navigate(['/home']);
  return false;
};
