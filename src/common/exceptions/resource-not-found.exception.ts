import { NotFoundException } from '@nestjs/common';

/**
 * Custom exception untuk resource yang tidak ditemukan.
 * Menghasilkan HTTP 404 dengan pesan yang konsisten.
 */
export class ResourceNotFoundException extends NotFoundException {
  constructor(resource: string, id: number | string) {
    super(`${resource} dengan ID ${id} tidak ditemukan`);
  }
}
