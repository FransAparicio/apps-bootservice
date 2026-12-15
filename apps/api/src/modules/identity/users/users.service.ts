import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import {
    FindOptionsWhere,
    ILike,
    Repository,
} from 'typeorm';

import { hash } from 'bcryptjs';

import { User } from './entities/user.entity.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ChangeUserPasswordDto } from './dto/change-user-password.dto.js';
import { FindUsersQueryDto } from './dto/find-users-query.dto.js';
import { PaginatedUsersDto } from './dto/paginated-users.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';

@Injectable()
export class UsersService {

    constructor(
        @InjectRepository(User)
        private readonly repository: Repository<User>,
    ) {}


    // CREAR CUENTA PARA EMPLEADO
    async createInternal(
        dto: CreateUserDto,
    ): Promise<UserResponseDto> {

        return this.createAccount(dto);
    }


    // REGISTRO DE CLIENTE ONLINE
    async registerCustomer(
        dto: CreateUserDto,
    ): Promise<UserResponseDto> {

        return this.createAccount(dto);
    }


    // LISTAR USUARIOS CON PAGINACION
    async findAll(
        query: FindUsersQueryDto = {},
    ): Promise<PaginatedUsersDto> {

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;

        const [data, total] = await this.repository.findAndCount({

            where: this.buildFilters(query),

            order: {
                createdAt: 'DESC',
            },

            skip: (page - 1) * limit,

            take: limit,
        });

        return {
            data: data.map((user) => this.toResponse(user)),
            total,
            page,
            limit,
        };
    }


    // CONSULTAR USUARIO POR ID
    async findById(id: string): Promise<UserResponseDto> {

        const user = await this.findOneOrFail(id);

        return this.toResponse(user);
    }


    // BUSCAR USUARIO PARA AUTENTICACION
    async findForAuthentication(
        identifier: string,
    ): Promise<User | null> {

        const value = identifier.trim().toLowerCase();

        return this.repository
            .createQueryBuilder('user')
            .addSelect('user.passwordHash')
            .where('LOWER(user.email) = LOWER(:value)', {
                value,
            })
            .orWhere('LOWER(user.username) = LOWER(:value)', {
                value,
            })
            .getOne();
    }


    // ACTUALIZAR DATOS DEL USUARIO
    async update(
        id: string,
        dto: UpdateUserDto,
    ): Promise<UserResponseDto> {

        const user = await this.findOneOrFail(id);

        if (dto.email !== undefined) {

            const email = dto.email.trim().toLowerCase();

            if (email !== user.email) {

                const existingEmail = await this.repository.findOneBy({
                    email,
                });

                if (existingEmail) {
                    throw new ConflictException(
                        'El correo electrónico ya está registrado',
                    );
                }
            }

            user.email = email;
        }

        if (dto.username !== undefined) {

            const username = dto.username
                ? dto.username.trim().toLowerCase()
                : null;

            if (username !== user.username) {

                if (username) {

                    const existingUsername =
                        await this.repository.findOneBy({
                            username,
                        });

                    if (existingUsername) {
                        throw new ConflictException(
                            'El nombre de usuario ya está registrado',
                        );
                    }
                }
            }

            user.username = username;
        }

        const savedUser = await this.saveWithConflictHandling(user);

        return this.toResponse(savedUser);
    }


    // CAMBIAR CONTRASEÑA DEL USUARIO
    async changePassword(
        id: string,
        dto: ChangeUserPasswordDto,
    ): Promise<void> {

        const user = await this.findOneOrFail(id);

        this.assertPasswordLength(dto.password);

        user.passwordHash = await hash(dto.password, 12);

        await this.saveWithConflictHandling(user);
    }


    // ACTIVAR USUARIO
    async activate(id: string): Promise<UserResponseDto> {

        return this.setActive(id, true);
    }


    // DESACTIVAR USUARIO (ELIMINACION LOGICA)
    async deactivate(id: string): Promise<UserResponseDto> {

        return this.setActive(id, false);
    }


    // ACTUALIZAR ULTIMO INICIO DE SESION
    async updateLastLogin(id: string): Promise<void> {

        const user = await this.findOneOrFail(id);

        user.lastLoginAt = new Date();

        await this.repository.save(user);
    }


    // CREAR CUENTA GLOBAL
    private async createAccount(
        dto: CreateUserDto,
    ): Promise<UserResponseDto> {

        const email = dto.email.trim().toLowerCase();

        const username = dto.username?.trim().toLowerCase() || null;

        this.assertPasswordLength(dto.password);


        // VERIFICAR CORREO DUPLICADO
        const existingEmail = await this.repository.findOneBy({
            email,
        });

        if (existingEmail) {
            throw new ConflictException(
                'El correo electrónico ya está registrado',
            );
        }


        // VERIFICAR USERNAME DUPLICADO
        if (username) {

            const existingUsername = await this.repository.findOneBy({
                username,
            });

            if (existingUsername) {
                throw new ConflictException(
                    'El nombre de usuario ya está registrado',
                );
            }
        }


        // GENERAR HASH DE CONTRASEÑA
        const passwordHash = await hash(dto.password, 12);


        // CREAR ENTIDAD
        const user = this.repository.create({

            email,

            username,

            passwordHash,

            isActive: true,

            // El correo todavía debe verificarse
            emailVerifiedAt: null,

            lastLoginAt: null,
        });

        const savedUser = await this.saveWithConflictHandling(user);

        return this.toResponse(savedUser);
    }


    // CAMBIAR ESTADO DEL USUARIO (IDEMPOTENTE)
    private async setActive(
        id: string,
        isActive: boolean,
    ): Promise<UserResponseDto> {

        const user = await this.findOneOrFail(id);

        if (user.isActive !== isActive) {

            user.isActive = isActive;

            await this.repository.save(user);
        }

        return this.toResponse(user);
    }


    // BUSCAR USUARIO O LANZAR 404
    private async findOneOrFail(id: string): Promise<User> {

        const user = await this.repository.findOneBy({ id });

        if (!user) {
            throw new NotFoundException(
                `No se encontró el usuario con id ${id}`,
            );
        }

        return user;
    }


    // CONSTRUIR FILTROS DE BUSQUEDA
    private buildFilters(
        query: FindUsersQueryDto,
    ): FindOptionsWhere<User> | FindOptionsWhere<User>[] {

        const filters: FindOptionsWhere<User> = {};

        if (query.isActive !== undefined) {
            filters.isActive = query.isActive;
        }

        const search = query.search?.trim();

        if (!search) {
            return filters;
        }

        const term = ILike(`%${search}%`);

        return [
            { ...filters, email: term },
            { ...filters, username: term },
        ];
    }


    // VALIDAR LONGITUD DE CONTRASEÑA
    private assertPasswordLength(password: string): void {

        if (Buffer.byteLength(password, 'utf8') > 72) {

            throw new BadRequestException(
                'La contraseña no puede superar los 72 bytes',
            );
        }
    }


    // MANEJAR CORREOS Y USERNAMES DUPLICADOS
    private async saveWithConflictHandling(
        user: User,
    ): Promise<User> {

        try {

            return await this.repository.save(user);

        } catch (error) {

            const databaseError = error as {
                code?: string;
                driverError?: {
                    code?: string;
                    constraint?: string;
                };
            };

            const code =
                databaseError.driverError?.code ??
                databaseError.code;

            const constraint =
                databaseError.driverError?.constraint;

            // PostgreSQL: unique_violation
            if (code === '23505') {

                if (constraint === 'uq_users_email') {
                    throw new ConflictException(
                        'El correo electrónico ya está registrado',
                    );
                }

                if (constraint === 'uq_users_username') {
                    throw new ConflictException(
                        'El nombre de usuario ya está registrado',
                    );
                }

                throw new ConflictException(
                    'El correo o nombre de usuario ya está registrado',
                );
            }

            throw error;
        }
    }


    // ELIMINAR PASSWORD HASH DE LAS RESPUESTAS
    private toResponse(user: User): UserResponseDto {

        const {
            id,
            email,
            username,
            isActive,
            emailVerifiedAt,
            lastLoginAt,
            createdAt,
            updatedAt,
        } = user;

        return {
            id,
            email,
            username,
            isActive,
            emailVerifiedAt,
            lastLoginAt,
            createdAt,
            updatedAt,
        };
    }

}
