import {
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { vi } from 'vitest';

import { User } from './entities/user.entity.js';
import { UsersService } from './users.service.js';

vi.mock('bcryptjs', () => ({
    hash: vi.fn(async (value: string) => `hashed:${value}`),
}));

describe('UsersService', () => {
    let service: UsersService;

    const repository = {
        create: vi.fn(),
        save: vi.fn(),
        findOneBy: vi.fn(),
        findAndCount: vi.fn(),
        createQueryBuilder: vi.fn(),
    };

    const createUser = (overrides: Partial<User> = {}): User => ({
        id: 'user-uuid',
        email: 'juan@bootservice.com',
        username: 'juanperez',
        passwordHash: 'hashed:secret',
        isActive: true,
        emailVerifiedAt: null,
        lastLoginAt: null,
        createdAt: new Date('2026-01-01T00:00:00Z'),
        updatedAt: new Date('2026-01-01T00:00:00Z'),
        ...overrides,
    } as User);

    beforeEach(async () => {
        vi.resetAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: getRepositoryToken(User),
                    useValue: repository,
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
    });

    it('crea un usuario, normaliza el correo y oculta el hash', async () => {
        repository.findOneBy.mockResolvedValue(null);
        repository.create.mockImplementation((data: Partial<User>) => data);
        repository.save.mockImplementation(async (user: User) => user);

        const user = await service.createInternal({
            email: ' Juan@BootService.com ',
            username: ' JuanPerez ',
            password: 'secret123',
        });

        expect(hash).toHaveBeenCalledWith('secret123', 12);
        expect(repository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                email: 'juan@bootservice.com',
                username: 'juanperez',
                passwordHash: 'hashed:secret123',
                isActive: true,
                emailVerifiedAt: null,
                lastLoginAt: null,
            }),
        );
        expect(user.email).toBe('juan@bootservice.com');
        expect(user).not.toHaveProperty('passwordHash');
    });

    it('rechaza un correo duplicado', async () => {
        repository.findOneBy.mockResolvedValue(createUser());

        await expect(
            service.createInternal({
                email: 'juan@bootservice.com',
                password: 'secret123',
            }),
        ).rejects.toBeInstanceOf(ConflictException);

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('rechaza contraseñas mayores a 72 bytes', async () => {
        await expect(
            service.createInternal({
                email: 'nuevo@bootservice.com',
                password: 'á'.repeat(37),
            }),
        ).rejects.toBeInstanceOf(BadRequestException);

        expect(hash).not.toHaveBeenCalled();
        expect(repository.save).not.toHaveBeenCalled();
    });

    it('lista usuarios con filtros de estado y búsqueda', async () => {
        repository.findAndCount.mockResolvedValue([[createUser()], 1]);

        const result = await service.findAll({
            isActive: true,
            search: 'juan',
            page: 2,
            limit: 10,
        });

        expect(result.data[0]).not.toHaveProperty('passwordHash');
        expect(result.total).toBe(1);
        expect(result.page).toBe(2);
        expect(result.limit).toBe(10);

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

    it('lista sin filtros sin enviar valores undefined a TypeORM', async () => {
        repository.findAndCount.mockResolvedValue([[], 0]);

        await service.findAll({});

        expect(repository.findAndCount).toHaveBeenCalledWith(
            expect.objectContaining({ where: {} }),
        );
    });

    it('lanza NotFoundException cuando el usuario no existe', async () => {
        repository.findOneBy.mockResolvedValue(null);

        await expect(service.findById('user-uuid')).rejects.toBeInstanceOf(
            NotFoundException,
        );
    });

    it('actualiza correo y username del usuario', async () => {
        repository.findOneBy
            .mockResolvedValueOnce(createUser())
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(null);
        repository.save.mockImplementation(async (user: User) => user);

        const user = await service.update('user-uuid', {
            email: 'nuevo@bootservice.com',
            username: 'nuevoUsuario',
        });

        expect(user.email).toBe('nuevo@bootservice.com');
        expect(user.username).toBe('nuevousuario');
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({
                email: 'nuevo@bootservice.com',
                username: 'nuevousuario',
            }),
        );
    });

    it('permite eliminar el username enviando null', async () => {
        repository.findOneBy.mockResolvedValue(createUser());
        repository.save.mockImplementation(async (user: User) => user);

        const user = await service.update('user-uuid', { username: null });

        expect(user.username).toBeNull();
    });

    it('rechaza un correo que ya pertenece a otro usuario', async () => {
        repository.findOneBy
            .mockResolvedValueOnce(createUser())
            .mockResolvedValueOnce(createUser({ id: 'otro-uuid' }));

        await expect(
            service.update('user-uuid', { email: 'otro@bootservice.com' }),
        ).rejects.toBeInstanceOf(ConflictException);

        expect(repository.save).not.toHaveBeenCalled();
    });

    it('cambia la contraseña generando un nuevo hash', async () => {
        repository.findOneBy.mockResolvedValue(createUser());
        repository.save.mockImplementation(async (user: User) => user);

        await service.changePassword('user-uuid', {
            password: 'nuevaClave123',
        });

        expect(hash).toHaveBeenCalledWith('nuevaClave123', 12);
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({
                passwordHash: 'hashed:nuevaClave123',
            }),
        );
    });

    it('desactiva un usuario (eliminación lógica)', async () => {
        repository.findOneBy.mockResolvedValue(createUser());
        repository.save.mockImplementation(async (user: User) => user);

        const user = await service.deactivate('user-uuid');

        expect(user.isActive).toBe(false);
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({ id: 'user-uuid', isActive: false }),
        );
    });

    it('reactiva un usuario desactivado', async () => {
        const inactiveUser = createUser({ isActive: false });

        repository.findOneBy.mockResolvedValue(inactiveUser);
        repository.save.mockImplementation(async (user: User) => user);

        const user = await service.activate('user-uuid');

        expect(user.isActive).toBe(true);
        expect(repository.save).toHaveBeenCalledWith(
            expect.objectContaining({ id: 'user-uuid', isActive: true }),
        );
    });

    it('no vuelve a guardar un usuario que ya está activo', async () => {
        repository.findOneBy.mockResolvedValue(createUser());

        const user = await service.activate('user-uuid');

        expect(user.isActive).toBe(true);
        expect(repository.save).not.toHaveBeenCalled();
    });
});
