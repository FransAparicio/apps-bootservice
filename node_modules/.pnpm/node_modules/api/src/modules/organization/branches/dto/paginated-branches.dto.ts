import { ApiProperty } from '@nestjs/swagger';

import { Branch } from '../entities/branch.entity.js';

export class PaginatedBranchesDto {

    @ApiProperty({
        type: [Branch],
        description: 'Listado de sucursales',
    })
    data!: Branch[];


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
