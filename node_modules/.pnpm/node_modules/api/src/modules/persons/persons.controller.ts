import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Post,
    Put,
    Query,
} from '@nestjs/common';
import {
    ApiCreatedResponse,
    ApiNoContentResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiTags,
} from '@nestjs/swagger';

import { CreatePersonDto } from './dto/create-person.dto.js';
import { FindPersonsQueryDto } from './dto/find-persons-query.dto.js';
import { PaginatedPersonsDto } from './dto/paginated-persons.dto.js';
import { UpdatePersonDto } from './dto/update-person.dto.js';
import { Person } from './entities/person.entity.js';
import { PersonsService } from './persons.service.js';

@ApiTags('Persons')
@Controller('persons')
export class PersonsController {
    constructor(private readonly personsService: PersonsService) {}

    @Post()
    @ApiOperation({ summary: 'Crea una persona natural o jurídica' })
    @ApiCreatedResponse({ type: Person })
    create(@Body() dto: CreatePersonDto): Promise<Person> {
        return this.personsService.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Lista personas con filtros y paginación' })
    @ApiOkResponse({ type: PaginatedPersonsDto })
    findAll(@Query() query: FindPersonsQueryDto): Promise<PaginatedPersonsDto> {
        return this.personsService.findAll(query);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtiene una persona por id' })
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOkResponse({ type: Person })
    findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Person> {
        return this.personsService.findOne(id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Actualiza una persona' })
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOkResponse({ type: Person })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdatePersonDto,
    ): Promise<Person> {
        return this.personsService.update(id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Elimina una persona' })
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiNoContentResponse()
    async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
        await this.personsService.remove(id);
    }
}
