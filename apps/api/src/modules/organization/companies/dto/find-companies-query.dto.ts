
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

import {
    IsBoolean,
    IsInt,
    IsOptional,
    IsString,
    Max,
    MaxLength,
    Min,
} from 'class-validator';

export class FindCompaniesQueryDto {

    @ApiPropertyOptional({
        example: 1,
        description: 'Número de página',
        default: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;


    @ApiPropertyOptional({
        example: 20,
        description: 'Cantidad de registros por página',
        default: 20,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number = 20;


    @ApiPropertyOptional({
        example: 'BootService',
        description: 'Buscar por código, razón social, nombre comercial o identificación tributaria',
    })
    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString()
    @MaxLength(100)
    search?: string;


    @ApiPropertyOptional({
        example: true,
        description: 'Filtrar por estado de la empresa',
    })
    @IsOptional()
    @Transform(({ value }) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
    })
    @IsBoolean()
    isActive?: boolean;
}