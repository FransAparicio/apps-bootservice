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

import { UsersService } from './users.service.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ChangeUserPasswordDto } from './dto/change-user-password.dto.js';
import { FindUsersQueryDto } from './dto/find-users-query.dto.js';
import { PaginatedUsersDto } from './dto/paginated-users.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';

@ApiTags('Users')
@Controller('users')
export class UsersController {

    constructor(
        private readonly usersService: UsersService,
    ) {}


    // REGISTRAR
    @Post()
    @ApiOperation({
        summary: 'Registrar un usuario',
    })
    @ApiCreatedResponse({
        description: 'Usuario registrado correctamente',
        type: UserResponseDto,
    })
    @ApiBadRequestResponse({
        description: 'Datos inválidos',
    })
    @ApiConflictResponse({
        description: 'Correo electrónico o nombre de usuario duplicado',
    })
    create(
        @Body() dto: CreateUserDto,
    ): Promise<UserResponseDto> {

        return this.usersService.createInternal(dto);
    }


    // LISTAR
    @Get()
    @ApiOperation({
        summary: 'Listar usuarios con búsqueda y paginación',
    })
    @ApiOkResponse({
        type: PaginatedUsersDto,
    })
    findAll(
        @Query() query: FindUsersQueryDto,
    ): Promise<PaginatedUsersDto> {

        return this.usersService.findAll(query);
    }


    // MOSTRAR
    @Get(':id')
    @ApiOperation({
        summary: 'Obtener un usuario por su identificador',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID del usuario',
    })
    @ApiOkResponse({
        type: UserResponseDto,
    })
    @ApiNotFoundResponse({
        description: 'Usuario no encontrado',
    })
    findOne(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<UserResponseDto> {

        return this.usersService.findById(id);
    }


    // MODIFICAR
    @Put(':id')
    @ApiOperation({
        summary: 'Modificar los datos de un usuario',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID del usuario',
    })
    @ApiOkResponse({
        type: UserResponseDto,
    })
    @ApiNotFoundResponse({
        description: 'Usuario no encontrado',
    })
    @ApiConflictResponse({
        description: 'Correo electrónico o nombre de usuario duplicado',
    })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateUserDto,
    ): Promise<UserResponseDto> {

        return this.usersService.update(id, dto);
    }


    // CAMBIAR CONTRASEÑA
    @Patch(':id/password')
    @ApiOperation({
        summary: 'Cambiar la contraseña de un usuario',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID del usuario',
    })
    @ApiOkResponse({
        description: 'Contraseña actualizada correctamente',
    })
    @ApiNotFoundResponse({
        description: 'Usuario no encontrado',
    })
    async changePassword(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: ChangeUserPasswordDto,
    ): Promise<{ message: string }> {

        await this.usersService.changePassword(id, dto);

        return {
            message: 'Contraseña actualizada correctamente',
        };
    }


    // ACTIVAR
    @Patch(':id/activate')
    @ApiOperation({
        summary: 'Activar un usuario desactivado',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID del usuario',
    })
    @ApiOkResponse({
        type: UserResponseDto,
    })
    @ApiNotFoundResponse({
        description: 'Usuario no encontrado',
    })
    activate(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<UserResponseDto> {

        return this.usersService.activate(id);
    }


    // DESACTIVAR
    @Patch(':id/deactivate')
    @ApiOperation({
        summary: 'Desactivar un usuario',
        description: 'Realiza una eliminación lógica, conservando los datos.',
    })
    @ApiParam({
        name: 'id',
        description: 'UUID del usuario',
    })
    @ApiOkResponse({
        type: UserResponseDto,
    })
    @ApiNotFoundResponse({
        description: 'Usuario no encontrado',
    })
    deactivate(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<UserResponseDto> {

        return this.usersService.deactivate(id);
    }

}
