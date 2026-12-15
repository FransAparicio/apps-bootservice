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

import { Company } from '../companies/entities/company.entity.js';
import { Branch } from './entities/branch.entity.js';

import { CreateBranchDto } from './dto/create-branch.dto.js';
import { UpdateBranchDto } from './dto/update-branch.dto.js';
import { FindBranchesQueryDto } from './dto/find-branches-query.dto.js';
import { PaginatedBranchesDto } from './dto/paginated-branches.dto.js';

const SEARCH_FIELDS = [
    'code',
    'name',
    'address',
    'email',
] as const;

@Injectable()
export class BranchesService {

    constructor(
        @InjectRepository(Branch)
        private readonly repository: Repository<Branch>,

        @InjectRepository(Company)
        private readonly companies: Repository<Company>,
    ) {}


    // REGISTRAR SUCURSAL
    async create(dto: CreateBranchDto): Promise<Branch> {

        const company = await this.findCompany(dto.companyId);

        const branch = this.repository.create({
            ...this.normalizeText(dto),
            company,
        });

        return this.saveWithConflictHandling(branch);
    }


    // LISTAR SUCURSALES CON PAGINACION
    async findAll(
        query: FindBranchesQueryDto = {},
    ): Promise<PaginatedBranchesDto> {

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;

        const [data, total] = await this.repository.findAndCount({

            where: this.buildFilters(query),

            relations: {
                company: true,
            },

            order: {
                createdAt: 'DESC',
            },

            skip: (page - 1) * limit,

            take: limit,
        });

        return {
            data,
            total,
            page,
            limit,
        };
    }


    // MOSTRAR UNA SUCURSAL
    async findOne(id: string): Promise<Branch> {

        const branch = await this.repository.findOne({
            where: { id },
            relations: {
                company: true,
            },
        });

        if (!branch) {
            throw new NotFoundException(
                `No se encontró la sucursal con id ${id}`,
            );
        }

        return branch;
    }


    // MODIFICAR SUCURSAL
    async update(
        id: string,
        dto: UpdateBranchDto,
    ): Promise<Branch> {

        const branch = await this.findOne(id);

        if (
            dto.companyId !== undefined &&
            dto.companyId !== branch.companyId
        ) {
            branch.company = await this.findCompany(dto.companyId);
        }

        Object.assign(
            branch,
            this.normalizeText(dto),
        );

        return this.saveWithConflictHandling(branch);
    }


    // ACTIVAR SUCURSAL
    async activate(id: string): Promise<Branch> {

        return this.setActive(id, true);
    }


    // DESACTIVAR SUCURSAL
    async deactivate(id: string): Promise<Branch> {

        return this.setActive(id, false);
    }


    // CAMBIAR ESTADO DE LA SUCURSAL (IDEMPOTENTE)
    private async setActive(
        id: string,
        isActive: boolean,
    ): Promise<Branch> {

        const branch = await this.findOne(id);

        if (branch.isActive === isActive) {
            return branch;
        }

        branch.isActive = isActive;

        return this.repository.save(branch);
    }


    // BUSCAR LA EMPRESA PROPIETARIA
    private async findCompany(companyId: string): Promise<Company> {

        const company = await this.companies.findOneBy({ id: companyId });

        if (!company) {
            throw new NotFoundException(
                `No se encontró la empresa con id ${companyId}`,
            );
        }

        return company;
    }


    // CONSTRUIR FILTROS DE BUSQUEDA
    private buildFilters(
        query: FindBranchesQueryDto,
    ): FindOptionsWhere<Branch> | FindOptionsWhere<Branch>[] {

        const filters: FindOptionsWhere<Branch> = {};

        if (query.companyId) {
            filters.companyId = query.companyId;
        }

        if (query.isActive !== undefined) {
            filters.isActive = query.isActive;
        }

        const search = query.search?.trim();

        if (!search) {
            return filters;
        }

        const term = ILike(`%${search}%`);

        return SEARCH_FIELDS.map((field) => ({
            ...filters,
            [field]: term,
        }));
    }


    // NORMALIZAR DATOS
    private normalizeText(
        data: Partial<CreateBranchDto>,
    ): Partial<Branch> {

        const values: Partial<Branch> = {};

        if (data.companyId !== undefined) {
            values.companyId = data.companyId;
        }

        if (data.code !== undefined) {
            values.code = data.code.trim().toUpperCase();
        }

        if (data.name !== undefined) {
            values.name = data.name.trim();
        }

        if (data.address !== undefined) {
            values.address = this.normalizeOptional(data.address);
        }

        if (data.phone !== undefined) {
            values.phone = this.normalizeOptional(data.phone);
        }

        if (data.email !== undefined) {
            const email = this.normalizeOptional(data.email);
            values.email = email?.toLowerCase() ?? email;
        }

        return values;
    }


    // NORMALIZAR CAMPOS OPCIONALES
    private normalizeOptional(
        value: string | null,
    ): string | null {

        return typeof value === 'string'
            ? value.trim() || null
            : value;
    }


    // MANEJAR CODIGOS DUPLICADOS Y EMPRESAS INEXISTENTES
    private async saveWithConflictHandling(
        branch: Branch,
    ): Promise<Branch> {

        try {

            return await this.repository.save(branch);

        } catch (error) {

            const databaseError = error as {
                code?: string;
                driverError?: {
                    code?: string;
                };
            };

            const code =
                databaseError.driverError?.code ??
                databaseError.code;

            if (code === '23505') {
                throw new ConflictException(
                    'El código de sucursal ya existe para esta empresa.',
                );
            }

            if (code === '23503') {
                throw new BadRequestException(
                    'La empresa indicada no existe.',
                );
            }

            throw error;
        }
    }
}
