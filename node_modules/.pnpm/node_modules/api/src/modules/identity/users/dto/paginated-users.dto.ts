import { ApiProperty } from '@nestjs/swagger';

import { UserResponseDto } from './user-response.dto.js';

export class PaginatedUsersDto {

    @ApiProperty({
        type: [UserResponseDto],
        description: 'Listado de usuarios',
    })
    data!: UserResponseDto[];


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
