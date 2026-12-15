import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { vi } from 'vitest';

import { Company } from '../companies/entities/company.entity.js';
import { Branch } from './entities/branch.entity.js';
import { BranchesService } from './branches.service.js';

describe('BranchesService', () => {
    let service: BranchesService;

    const repository = {
        create: vi.fn(),
        save: vi.fn(),
        findOne: vi.fn(),
        findAndCount: vi.fn(),
    };

    const companies = {
        findOneBy: vi.fn(),
    };

    const company = { id: 'company-uuid' } as Company;

    beforeEach(async () => {
        vi.resetAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BranchesService,
                {
                    provide: getRepositoryToken(Branch),
                    useValue: repository,
                },
                {
                    provide: getRepositoryToken(Company),
                    useValue: companies,
                },
            ],
        }).compile();

        service = module.get<BranchesService>(BranchesService);
    });

    it('crea una sucursal y normaliza código, nombre y email', async () => {
        const dto = {
            companyId: 'company-uuid',
            code: ' suc-01 ',
            name: '  Sucursal Central  ',
            email: ' SUCURSAL@BOOTSERVICE.COM ',
        };

        companies.findOneBy.mockResolvedValue(company);
        repository.create.mockImplementation((data: Partial<Branch>) => data);
        repository.save.mockImplementation(async (branch: Branch) => branch);

        const branch = await service.create(dto);

        expect(companies.findOneBy).toHaveBeenCalledWith({ id: 'company-uuid' });
        expect(repository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                companyId: 'company-uuid',
                code: 'SUC-01',
                name: 'Sucursal Central',
                email: 'sucursal@bootservice.com',
                company,
            }),
        );
        expect(branch.code).toBe('SUC-01');
        expect(branch.name).toBe('Sucursal Central');
    });

    it('lanza NotFoundException cuando la empresa no existe', async () => {
        companies.findOneBy.mockResolvedValue(null);

        await expect(
            service.create({
                companyId: 'company-uuid',
                code: 'SUC-01',
                name: 'Sucursal Central',
            }),
        ).rejects.toBeInstanceOf(NotFoundException);

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('traduce el código duplicado a ConflictException', async () => {
        companies.findOneBy.mockResolvedValue(company);
        repository.create.mockImplementation((data: Partial<Branch>) => data);
        repository.save.mockRejectedValue({
            driverError: { code: '23505' },
        });

        await expect(
            service.create({
                companyId: 'company-uuid',
                code: 'SUC-01',
                name: 'Sucursal Central',
            }),
        ).rejects.toBeInstanceOf(ConflictException);
    });

    it('lanza NotFoundException cuando la sucursal no existe', async () => {
        repository.findOne.mockResolvedValue(null);

        await expect(service.findOne('branch-uuid')).rejects.toBeInstanceOf(
            NotFoundException,
        );
    });

    it('aplica filtros de empresa, estado y paginación al listar', async () => {
        repository.findAndCount.mockResolvedValue([[], 0]);

        await expect(
            service.findAll({
                companyId: 'company-uuid',
                isActive: true,
                search: 'suc',
                page: 2,
                limit: 10,
            }),
        ).resolves.toEqual({ data: [], total: 0, page: 2, limit: 10 });

        const [options] = repository.findAndCount.mock.calls[0] as [
            {
                where: unknown;
                skip: number;
                take: number;
                relations: unknown;
            },
        ];

        expect(options.skip).toBe(10);
        expect(options.take).toBe(10);
        expect(options.relations).toEqual({ company: true });
        expect(options.where).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    companyId: 'company-uuid',
                    isActive: true,
                }),
            ]),
        );
    });

    it('lista sin filtros sin enviar valores undefined a TypeORM', async () => {
        repository.findAndCount.mockResolvedValue([[], 0]);

        await service.findAll({});

        expect(repository.findAndCount).toHaveBeenCalledWith(
            expect.objectContaining({ where: {} }),
        );
    });

    it('actualiza la sucursal y normaliza los datos', async () => {
        const existing = {
            id: 'branch-uuid',
            companyId: 'company-uuid',
            code: 'SUC-01',
            name: 'Sucursal Central',
            address: null,
            phone: null,
            email: null,
            isActive: true,
        } as Branch;

        repository.findOne.mockResolvedValue(existing);
        repository.save.mockImplementation(async (branch: Branch) => branch);

        const branch = await service.update('branch-uuid', {
            name: '  Sucursal Norte  ',
        });

        expect(branch.name).toBe('Sucursal Norte');
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({ name: 'Sucursal Norte' }),
        );
    });

    it('valida la nueva empresa al mover una sucursal', async () => {
        const existing = {
            id: 'branch-uuid',
            companyId: 'company-uuid',
            code: 'SUC-01',
            name: 'Sucursal Central',
            isActive: true,
        } as Branch;

        repository.findOne.mockResolvedValue(existing);
        companies.findOneBy.mockResolvedValue(null);

        await expect(
            service.update('branch-uuid', { companyId: 'otra-company' }),
        ).rejects.toBeInstanceOf(NotFoundException);

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('desactiva una sucursal existente (eliminación lógica)', async () => {
        const existing = {
            id: 'branch-uuid',
            isActive: true,
        } as Branch;

        repository.findOne.mockResolvedValue(existing);
        repository.save.mockImplementation(async (branch: Branch) => branch);

        await service.deactivate('branch-uuid');

        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({ id: 'branch-uuid', isActive: false }),
        );
    });

    it('reactiva una sucursal desactivada', async () => {
        const existing = {
            id: 'branch-uuid',
            isActive: false,
        } as Branch;

        repository.findOne.mockResolvedValue(existing);
        repository.save.mockImplementation(async (branch: Branch) => branch);

        const branch = await service.activate('branch-uuid');

        expect(branch.isActive).toBe(true);
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({ id: 'branch-uuid', isActive: true }),
        );
    });

    it('no vuelve a guardar una sucursal que ya está activa', async () => {
        const existing = {
            id: 'branch-uuid',
            isActive: true,
        } as Branch;

        repository.findOne.mockResolvedValue(existing);

        const branch = await service.activate('branch-uuid');

        expect(branch.isActive).toBe(true);
        expect(repository.save).not.toHaveBeenCalled();
    });
});
