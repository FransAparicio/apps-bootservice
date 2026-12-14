
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
    Put,
    Query,
} from '@nestjs/common';

import {
    ApiBadRequestResponse,
    ApiConflictResponse,
    ApiCreatedResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiTags,
} from '@nestjs/swagger';

import { CompaniesService } from './companies.service.js';

import { CreateCompanyDto } from './dto/create-company.dto.js';
import { UpdateCompanyDto } from './dto/update-company.dto.js';
import { FindCompaniesQueryDto } from './dto/find-companies-query.dto.js';
import { PaginatedCompaniesDto } from './dto/paginated-companies.dto.js';

import { Company } from './entities/company.entity.js';

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {

    constructor(
        private readonly companiesService: CompaniesService,
    ) {}


    // REGISTRAR
    @Post()
    @ApiOperation({
        summary: 'Registrar una empresa',
    })
    @ApiCreatedResponse({
        description: 'Empresa registrada correctamente',
        type: Company,
    })
    @ApiBadRequestResponse({
        description: 'Datos inválidos',
    })
    @ApiConflictResponse({
        description: 'Código o identificación tributaria duplicada',
    })
    create(
        @Body() dto: CreateCompanyDto,
    ): Promise<Company> {

        return this.companiesService.create(dto);
    }

    // LISTAR
    @Get()
    @ApiOperation({
        summary: 'Listar empresas con búsqueda y paginación',
    })
    @ApiOkResponse({
        type: PaginatedCompaniesDto,
    })
    findAll(
        @Query() query: FindCompaniesQueryDto,
    ): Promise<PaginatedCompaniesDto> {

        return this.companiesService.findAll(query);
    }


    // MOSTRAR
    @Get(':id')
    @ApiOperation({
        summary: 'Obtener una empresa por su identificador',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID de la empresa',
    })
    @ApiOkResponse({
        type: Company,
    })
    @ApiNotFoundResponse({
        description: 'Empresa no encontrada',
    })
    findOne(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<Company> {

        return this.companiesService.findOne(id);
    }


    // MODIFICAR
    @Put(':id')
    @ApiOperation({
        summary: 'Modificar una empresa',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID de la empresa',
    })
    @ApiOkResponse({
        type: Company,
    })
    @ApiNotFoundResponse({
        description: 'Empresa no encontrada',
    })
    @ApiConflictResponse({
        description: 'Código o identificación tributaria duplicada',
    })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateCompanyDto,
    ): Promise<Company> {

        return this.companiesService.update(id, dto);
    }


    // DESACTIVAR
    @Delete(':id')
    @ApiOperation({
        summary: 'Desactivar una empresa',
        description: 'Realiza una eliminación lógica, conservando los datos.',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID de la empresa',
    })
    @ApiOkResponse({
        description: 'Empresa desactivada correctamente',
    })
    @ApiNotFoundResponse({
        description: 'Empresa no encontrada',
    })
    async remove(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<{ message: string; data: Company }> {

        const company = await this.companiesService.remove(id);

        return {
            message: 'Empresa desactivada correctamente',
            data: company,
        };
    }
}