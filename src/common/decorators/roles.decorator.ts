import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Menandai route dengan role yang diizinkan, contoh: @Roles('admin')
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
