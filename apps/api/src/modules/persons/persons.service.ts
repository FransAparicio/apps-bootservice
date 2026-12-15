import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';

import { CreatePersonDto } from './dto/create-person.dto.js';
import { FindPersonsQueryDto } from './dto/find-persons-query.dto.js';
import { PaginatedPersonsDto } from './dto/paginated-persons.dto.js';
import { UpdatePersonDto } from './dto/update-person.dto.js';
import { Person } from './entities/person.entity.js';
import { PersonType } from './enums/person-type.enum.js';

const TEXT_FIELDS = [
    'firstName',
    'lastName',
    'businessName',
    'documentNumber',
    'email',
    'phone',
    'address',
] as const;

const SEARCH_FIELDS = [
    'firstName',
    'lastName',
    'businessName',
    'documentNumber',
    'email',
] as const;

@Injectable()
export class PersonsService {
    constructor(
        @InjectRepository(Person)
        private readonly repository: Repository<Person>,
    ) {}

    async create(dto: CreatePersonDto): Promise<Person> {
        const person = this.repository.create(this.normalizeText(dto));

        this.assertPersonRules(person);

        return this.repository.save(person);
    }

    async findAll(
        query: FindPersonsQueryDto = {},
    ): Promise<PaginatedPersonsDto> {

        try {

            const page = query.page ?? 1;
            const limit = query.limit ?? 20;

            const filters = this.buildFilters(query);

            console.log('Parámetros:', query);
            console.log('Filtros:', filters);

            const [data, total] = await this.repository.findAndCount({
                where: filters,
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

        } catch (error) {

            console.error('ERROR AL LISTAR PERSONAS:', error);

            throw error;
        }
    }

    async findOne(id: string): Promise<Person> {
        const person = await this.repository.findOneBy({ id });

        if (!person) {
            throw new NotFoundException(`No se encontró la persona con id ${id}`);
        }

        return person;
    }

    async update(id: string, dto: UpdatePersonDto): Promise<Person> {
        const person = await this.findOne(id);

        Object.assign(person, this.normalizeText(dto));

        this.assertPersonRules(person);

        return this.repository.save(person);
    }

    // ACTIVAR PERSONA
    async activate(id: string): Promise<Person> {

        return this.setActive(id, true);
    }

    // DESACTIVAR PERSONA
    async deactivate(id: string): Promise<Person> {

        return this.setActive(id, false);
    }

    // CAMBIAR ESTADO DE LA PERSONA (IDEMPOTENTE)
    private async setActive(
        id: string,
        isActive: boolean,
    ): Promise<Person> {

        const person = await this.findOne(id);

        if (person.isActive === isActive) {
            return person;
        }

        person.isActive = isActive;

        return this.repository.save(person);
    }

    private buildFilters(
        query: FindPersonsQueryDto,
    ): FindOptionsWhere<Person> | FindOptionsWhere<Person>[] {
        // TypeORM 1.x falla si un filtro del WHERE llega como undefined.
        // Por eso solo agregamos los filtros que el cliente envió.
        const filters: FindOptionsWhere<Person> = {};

        if (query.personType) {
            filters.personType = query.personType;
        }

        if (query.isActive !== undefined) {
            filters.isActive = query.isActive;
        }

        if (!query.search) {
            return filters;
        }

        const search = query.search.trim();

        if (!search) {
            return filters;
        }

        const term = ILike(`%${search}%`);

        return SEARCH_FIELDS.map((field) => ({
            ...filters,
            [field]: term,
        }));
    }

    private normalizeText(data: UpdatePersonDto): Partial<Person> {
        const values: Partial<Person> = Object.assign({}, data);

        for (const field of TEXT_FIELDS) {
            const value = values[field];

            if (typeof value === 'string') {
                values[field] = value.trim() || null;
            }
        }

        return values;
    }

    private assertPersonRules(person: Person): void {
        if (
            person.personType === PersonType.NATURAL &&
            (!person.firstName || !person.lastName)
        ) {
            throw new BadRequestException(
                'Una persona natural requiere firstName y lastName',
            );
        }

        if (person.personType === PersonType.LEGAL && !person.businessName) {
            throw new BadRequestException(
                'Una persona jurídica requiere businessName',
            );
        }

        const hasDocumentType = Boolean(person.documentType);
        const hasDocumentNumber = Boolean(person.documentNumber);

        if (hasDocumentType !== hasDocumentNumber) {
            throw new BadRequestException(
                'documentType y documentNumber deben enviarse juntos',
            );
        }
    }
}
