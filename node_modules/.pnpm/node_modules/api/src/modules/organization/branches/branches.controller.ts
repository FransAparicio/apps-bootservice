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

import { BranchesService } from './branches.service.js';

import { CreateBranchDto } from './dto/create-branch.dto.js';
import { UpdateBranchDto } from './dto/update-branch.dto.js';
import { FindBranchesQueryDto } from './dto/find-branches-query.dto.js';
import { PaginatedBranchesDto } from './dto/paginated-branches.dto.js';

import { Branch } from './entities/branch.entity.js';

@ApiTags('Branches')
@Controller('branches')
export class BranchesController {

    constructor(
        private readonly branchesService: BranchesService,
    ) {}


    // REGISTRAR
    @Post()
    @ApiOperation({
        summary: 'Registrar una sucursal',
    })
    @ApiCreatedResponse({
        description: 'Sucursal registrada correctamente',
        type: Branch,
    })
    @ApiBadRequestResponse({
        description: 'Datos inválidos',
    })
    @ApiNotFoundResponse({
        description: 'Empresa no encontrada',
    })
    @ApiConflictResponse({
        description: 'Código de sucursal duplicado dentro de la empresa',
    })
    create(
        @Body() dto: CreateBranchDto,
    ): Promise<Branch> {

        return this.branchesService.create(dto);
    }


    // LISTAR
    @Get()
    @ApiOperation({
        summary: 'Listar sucursales con búsqueda y paginación',
    })
    @ApiOkResponse({
        type: PaginatedBranchesDto,
    })
    findAll(
        @Query() query: FindBranchesQueryDto,
    ): Promise<PaginatedBranchesDto> {

        return this.branchesService.findAll(query);
    }


    // MOSTRAR
    @Get(':id')
    @ApiOperation({
        summary: 'Obtener una sucursal por su identificador',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID de la sucursal',
    })
    @ApiOkResponse({
        type: Branch,
    })
    @ApiNotFoundResponse({
        description: 'Sucursal no encontrada',
    })
    findOne(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<Branch> {

        return this.branchesService.findOne(id);
    }


    // MODIFICAR
    @Put(':id')
    @ApiOperation({
        summary: 'Modificar una sucursal',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID de la sucursal',
    })
    @ApiOkResponse({
        type: Branch,
    })
    @ApiNotFoundResponse({
        description: 'Sucursal o empresa no encontrada',
    })
    @ApiConflictResponse({
        description: 'Código de sucursal duplicado dentro de la empresa',
    })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateBranchDto,
    ): Promise<Branch> {

        return this.branchesService.update(id, dto);
    }


    // ACTIVAR
    @Patch(':id/activate')
    @ApiOperation({
        summary: 'Activar una sucursal desactivada',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID de la sucursal',
    })
    @ApiOkResponse({
        type: Branch,
    })
    @ApiNotFoundResponse({
        description: 'Sucursal no encontrada',
    })
    activate(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<Branch> {

        return this.branchesService.activate(id);
    }


    // DESACTIVAR
    @Patch(':id/deactivate')
    @ApiOperation({
        summary: 'Desactivar una sucursal',
        description: 'Realiza una eliminación lógica, conservando los datos.',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID de la sucursal',
    })
    @ApiOkResponse({
        type: Branch,
    })
    @ApiNotFoundResponse({
        description: 'Sucursal no encontrada',
    })
    deactivate(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<Branch> {

        return this.branchesService.deactivate(id);
    }
}
