
import {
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

import { Company } from './entities/company.entity.js';

import { CreateCompanyDto } from './dto/create-company.dto.js';
import { UpdateCompanyDto } from './dto/update-company.dto.js';
import { FindCompaniesQueryDto } from './dto/find-companies-query.dto.js';
import { PaginatedCompaniesDto } from './dto/paginated-companies.dto.js';

const SEARCH_FIELDS = [
    'code',
    'legalName',
    'tradeName',
    'taxId',
    'email',
] as const;

@Injectable()
export class CompaniesService {

    constructor(
        @InjectRepository(Company)
        private readonly repository: Repository<Company>,
    ) {}


    // REGISTRAR EMPRESA
    async create(dto: CreateCompanyDto): Promise<Company> {

        const company = this.repository.create(
            this.normalizeText(dto),
        );

        return this.saveWithConflictHandling(company);
    }


    // LISTAR EMPRESAS CON PAGINACION
    async findAll(
        query: FindCompaniesQueryDto = {},
    ): Promise<PaginatedCompaniesDto> {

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
            data,
            total,
            page,
            limit,
        };
    }


    // MOSTRAR UNA EMPRESA
    async findOne(id: string): Promise<Company> {

        const company = await this.repository.findOneBy({ id });

        if (!company) {
            throw new NotFoundException(
                `No se encontró la empresa con id ${id}`,
            );
        }

        return company;
    }


    // MODIFICAR EMPRESA
    async update(
        id: string,
        dto: UpdateCompanyDto,
    ): Promise<Company> {

        const company = await this.findOne(id);

        Object.assign(
            company,
            this.normalizeText(dto),
        );

        return this.saveWithConflictHandling(company);
    }


    // ACTIVAR EMPRESA
    async activate(id: string): Promise<Company> {

        return this.setActive(id, true);
    }


    // DESACTIVAR EMPRESA
    async deactivate(id: string): Promise<Company> {

        return this.setActive(id, false);
    }


    // CAMBIAR ESTADO DE LA EMPRESA (IDEMPOTENTE)
    private async setActive(
        id: string,
        isActive: boolean,
    ): Promise<Company> {

        const company = await this.findOne(id);

        if (company.isActive === isActive) {
            return company;
        }

        company.isActive = isActive;

        return this.repository.save(company);
    }


    // CONSTRUIR FILTROS DE BUSQUEDA
    private buildFilters(
        query: FindCompaniesQueryDto,
    ): FindOptionsWhere<Company> | FindOptionsWhere<Company>[] {

        const filters: FindOptionsWhere<Company> = {};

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
        data: Partial<CreateCompanyDto>,
    ): Partial<Company> {

        const values: Partial<Company> = {};

        if (data.code !== undefined) {
            values.code = data.code.trim().toUpperCase();
        }

        if (data.legalName !== undefined) {
            values.legalName = data.legalName.trim();
        }

        if (data.tradeName !== undefined) {
            values.tradeName = this.normalizeOptional(data.tradeName);
        }

        if (data.taxId !== undefined) {
            values.taxId = this.normalizeOptional(data.taxId);
        }

        if (data.email !== undefined) {
            const email = this.normalizeOptional(data.email);
            values.email = email?.toLowerCase() ?? email;
        }

        if (data.phone !== undefined) {
            values.phone = this.normalizeOptional(data.phone);
        }

        if (data.address !== undefined) {
            values.address = this.normalizeOptional(data.address);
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


    // MANEJAR CODIGOS E IDENTIFICACIONES DUPLICADAS
    private async saveWithConflictHandling(
        company: Company,
    ): Promise<Company> {

        try {

            return await this.repository.save(company);

        } catch (error) {

            const databaseError = error as {
                code?: string;
                driverError?: {
                    code?: string;
                };
            };

            if (
                databaseError.driverError?.code === '23505' ||
                databaseError.code === '23505'
            ) {
                throw new ConflictException(
                    'El código o la identificación tributaria ya están registrados.',
                );
            }

            throw error;
        }
    }
}