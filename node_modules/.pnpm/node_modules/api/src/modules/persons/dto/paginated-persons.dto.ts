import { ApiProperty } from '@nestjs/swagger';

import { Person } from '../entities/person.entity.js';

export class PaginatedPersonsDto {
    @ApiProperty({ type: () => [Person] })
    data!: Person[];

    @ApiProperty({ example: 42 })
    total!: number;

    @ApiProperty({ example: 1 })
    page!: number;

    @ApiProperty({ example: 20 })
    limit!: number;
}
