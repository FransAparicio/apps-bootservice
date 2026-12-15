import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { vi } from 'vitest';

import { DocumentType } from './enums/document-type.enum.js';
import { PersonType } from './enums/person-type.enum.js';
import { Person } from './entities/person.entity.js';
import { PersonsService } from './persons.service.js';

describe('PersonsService', () => {
    let service: PersonsService;

    const repository = {
        create: vi.fn(),
        save: vi.fn(),
        findOneBy: vi.fn(),
        findAndCount: vi.fn(),
        remove: vi.fn(),
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PersonsService,
                {
                    provide: getRepositoryToken(Person),
                    useValue: repository,
                },
            ],
        }).compile();

        service = module.get<PersonsService>(PersonsService);
    });

    it('crea una persona natural y limpia los espacios', async () => {
        const dto = {
            personType: PersonType.NATURAL,
            firstName: '  Ana  ',
            lastName: 'Pérez',
        };

        repository.create.mockReturnValue({
            ...dto,
            firstName: 'Ana',
            lastName: 'Pérez',
        });
        repository.save.mockImplementation(async (person: Person) => person);

        const person = await service.create(dto);

        expect(repository.create).toHaveBeenCalledWith({
            personType: PersonType.NATURAL,
            firstName: 'Ana',
            lastName: 'Pérez',
        });
        expect(person.firstName).toBe('Ana');
    });

    it('rechaza una persona natural sin apellido', async () => {
        repository.create.mockReturnValue({
            personType: PersonType.NATURAL,
            firstName: 'Ana',
        });

        await expect(
            service.create({
                personType: PersonType.NATURAL,
                firstName: 'Ana',
            }),
        ).rejects.toBeInstanceOf(BadRequestException);

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('rechaza un documento incompleto', async () => {
        repository.create.mockReturnValue({
            personType: PersonType.LEGAL,
            businessName: 'BootService SAS',
            documentType: DocumentType.NIT,
        });

        await expect(
            service.create({
                personType: PersonType.LEGAL,
                businessName: 'BootService SAS',
                documentType: DocumentType.NIT,
            }),
        ).rejects.toBeInstanceOf(BadRequestException);

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('lanza NotFoundException cuando la persona no existe', async () => {
        repository.findOneBy.mockResolvedValue(null);

        await expect(service.findOne('uuid-inexistente')).rejects.toBeInstanceOf(
            NotFoundException,
        );
    });

    it('aplica los filtros y la paginación al listar', async () => {
        repository.findAndCount.mockResolvedValue([[], 0]);

        await expect(
            service.findAll({ search: 'ana', page: 2, limit: 10 }),
        ).resolves.toEqual({ data: [], total: 0, page: 2, limit: 10 });

        expect(repository.findAndCount).toHaveBeenCalledWith(
            expect.objectContaining({
                skip: 10,
                take: 10,
                order: { createdAt: 'DESC' },
            }),
        );
    });

    it('lista sin filtros sin enviar valores undefined a TypeORM', async () => {
        repository.findAndCount.mockResolvedValue([[], 0]);

        await service.findAll({});

        expect(repository.findAndCount).toHaveBeenCalledWith(
            expect.objectContaining({ where: {} }),
        );
    });

    it('actualiza la persona y valida el resultado', async () => {
        const existing: Person = {
            id: 'uuid',
            personType: PersonType.NATURAL,
            firstName: 'Ana',
            lastName: 'Pérez',
            businessName: null,
            documentType: null,
            documentNumber: null,
            email: null,
            phone: null,
            address: null,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        repository.findOneBy.mockResolvedValue(existing);
        repository.save.mockImplementation(async (person: Person) => person);

        const person = await service.update('uuid', { lastName: '  Gómez ' });

        expect(person.lastName).toBe('Gómez');
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({ lastName: 'Gómez' }),
        );
    });

    it('desactiva una persona existente (eliminación lógica)', async () => {
        const existing = { id: 'uuid', isActive: true } as Person;

        repository.findOneBy.mockResolvedValue(existing);
        repository.save.mockImplementation(async (person: Person) => person);

        await service.deactivate('uuid');

        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({ id: 'uuid', isActive: false }),
        );
    });

    it('reactiva una persona desactivada', async () => {
        const existing = { id: 'uuid', isActive: false } as Person;

        repository.findOneBy.mockResolvedValue(existing);
        repository.save.mockImplementation(async (person: Person) => person);

        const person = await service.activate('uuid');

        expect(person.isActive).toBe(true);
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({ id: 'uuid', isActive: true }),
        );
    });

    it('no vuelve a guardar una persona que ya está activa', async () => {
        const existing = { id: 'uuid', isActive: true } as Person;

        repository.findOneBy.mockResolvedValue(existing);

        const person = await service.activate('uuid');

        expect(person.isActive).toBe(true);
        expect(repository.save).not.toHaveBeenCalled();
    });
});
