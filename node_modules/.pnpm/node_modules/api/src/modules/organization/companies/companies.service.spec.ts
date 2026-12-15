import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { vi } from 'vitest';

import { Company } from './entities/company.entity.js';
import { CompaniesService } from './companies.service.js';

describe('CompaniesService', () => {
    let service: CompaniesService;

    const repository = {
        create: vi.fn(),
        save: vi.fn(),
        findOneBy: vi.fn(),
        findAndCount: vi.fn(),
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CompaniesService,
                {
                    provide: getRepositoryToken(Company),
                    useValue: repository,
                },
            ],
        }).compile();

        service = module.get<CompaniesService>(CompaniesService);
    });

    it('desactiva una empresa existente (eliminación lógica)', async () => {
        const existing = {
            id: 'company-uuid',
            isActive: true,
        } as Company;

        repository.findOneBy.mockResolvedValue(existing);
        repository.save.mockImplementation(async (company: Company) => company);

        await service.deactivate('company-uuid');

        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({
                id: 'company-uuid',
                isActive: false,
            }),
        );
    });

    it('reactiva una empresa desactivada', async () => {
        const existing = {
            id: 'company-uuid',
            isActive: false,
        } as Company;

        repository.findOneBy.mockResolvedValue(existing);
        repository.save.mockImplementation(async (company: Company) => company);

        const company = await service.activate('company-uuid');

        expect(company.isActive).toBe(true);
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({
                id: 'company-uuid',
                isActive: true,
            }),
        );
    });

    it('no vuelve a guardar una empresa que ya está activa', async () => {
        const existing = {
            id: 'company-uuid',
            isActive: true,
        } as Company;

        repository.findOneBy.mockResolvedValue(existing);

        const company = await service.activate('company-uuid');

        expect(company.isActive).toBe(true);
        expect(repository.save).not.toHaveBeenCalled();
    });

    it('lanza NotFoundException cuando la empresa no existe', async () => {
        repository.findOneBy.mockResolvedValue(null);

        await expect(
            service.activate('company-uuid'),
        ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('traduce el código duplicado a ConflictException', async () => {
        repository.create.mockImplementation((data: Partial<Company>) => data);
        repository.save.mockRejectedValue({
            driverError: { code: '23505' },
        });

        await expect(
            service.create({
                code: 'BOOT',
                legalName: 'BootService S.R.L.',
            }),
        ).rejects.toBeInstanceOf(ConflictException);
    });

    it('aplica filtros de estado y paginación al listar', async () => {
        repository.findAndCount.mockResolvedValue([[], 0]);

        await expect(
            service.findAll({
                isActive: true,
                search: 'boot',
                page: 2,
                limit: 10,
            }),
        ).resolves.toEqual({ data: [], total: 0, page: 2, limit: 10 });

        const [options] = repository.findAndCount.mock.calls[0] as [
            {
                where: unknown;
                skip: number;
                take: number;
            },
        ];

        expect(options.skip).toBe(10);
        expect(options.take).toBe(10);
        expect(options.where).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ isActive: true }),
            ]),
        );
    });
});
