import { describe, expect, it, beforeEach } from 'vitest';

import { PaginationService } from './pagination.service.js';

describe('PaginationService', () => {
  let service: PaginationService;

  beforeEach(() => {
    service = new PaginationService();
  });

  describe('createOptions', () => {
    it('deve utilizar os valores padrão', () => {
      expect(service.createOptions()).toEqual({
        page: 1,
        limit: 10,
        skip: 0,
        take: 10,
      });
    });

    it('deve calcular skip e take corretamente', () => {
      expect(service.createOptions({ page: 3, limit: 20 })).toEqual({
        page: 3,
        limit: 20,
        skip: 40,
        take: 20,
      });
    });

    it('deve corrigir valores inválidos', () => {
      expect(service.createOptions({ page: -1, limit: 0 })).toEqual({
        page: 1,
        limit: 10,
        skip: 0,
        take: 10,
      });
    });

    it('deve limitar o máximo de registros por página a 100', () => {
      expect(service.createOptions({ page: 1, limit: 500 }).limit).toBe(100);
    });
  });

  describe('createMetadata', () => {
    it('deve calcular os metadados corretamente', () => {
      expect(service.createMetadata(2, 10, 45)).toEqual({
        page: 2,
        limit: 10,
        total: 45,
        totalPages: 5,
        hasNextPage: true,
        hasPreviousPage: true,
      });
    });

    it('deve identificar a primeira página', () => {
      expect(service.createMetadata(1, 10, 45)).toEqual({
        page: 1,
        limit: 10,
        total: 45,
        totalPages: 5,
        hasNextPage: true,
        hasPreviousPage: false,
      });
    });

    it('deve identificar a última página', () => {
      expect(service.createMetadata(5, 10, 45)).toEqual({
        page: 5,
        limit: 10,
        total: 45,
        totalPages: 5,
        hasNextPage: false,
        hasPreviousPage: true,
      });
    });
  });

  describe('createResult', () => {
    it('deve montar o resultado paginado', () => {
      const options = service.createOptions({
        page: 1,
        limit: 10,
      });

      expect(service.createResult([{ id: 1 }, { id: 2 }], 25, options)).toEqual(
        {
          items: [{ id: 1 }, { id: 2 }],
          pagination: {
            page: 1,
            limit: 10,
            total: 25,
            totalPages: 3,
            hasNextPage: true,
            hasPreviousPage: false,
          },
        },
      );
    });
  });
});
