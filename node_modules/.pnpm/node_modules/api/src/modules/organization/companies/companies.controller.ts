
import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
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


    // ACTIVAR
    @Patch(':id/activate')
    @ApiOperation({
        summary: 'Activar una empresa desactivada',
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
    activate(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<Company> {

        return this.companiesService.activate(id);
    }


    // DESACTIVAR
    @Patch(':id/deactivate')
    @ApiOperation({
        summary: 'Desactivar una empresa',
        description: 'Realiza una eliminación lógica, conservando los datos.',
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
    deactivate(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<Company> {

        return this.companiesService.deactivate(id);
    }
}