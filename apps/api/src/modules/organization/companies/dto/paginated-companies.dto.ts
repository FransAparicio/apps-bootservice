
import { ApiProperty } from '@nestjs/swagger';

import { Company } from '../entities/company.entity.js';

export class PaginatedCompaniesDto {

    @ApiProperty({
        type: [Company],
        description: 'Listado de empresas',
    })
    data!: Company[];


    @ApiProperty({
        example: 100,
        description: 'Total de registros encontrados',
    })
    total!: number;


    @ApiProperty({
        example: 1,
        description: 'Página actual',
    })
    page!: number;


    @ApiProperty({
        example: 20,
        description: 'Cantidad de registros por página',
    })
    limit!: number;
}
