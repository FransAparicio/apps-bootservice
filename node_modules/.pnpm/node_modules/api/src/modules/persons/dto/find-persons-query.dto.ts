import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
    IsBoolean,
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    Max,
    MaxLength,
    Min,
} from 'class-validator';

import { PersonType } from '../enums/person-type.enum.js';

export class FindPersonsQueryDto {
    @ApiPropertyOptional({
        description:
            'Busca por nombre, apellido, razón social, documento o email',
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    search?: string;

    @ApiPropertyOptional({ enum: PersonType })
    @IsOptional()
    @IsEnum(PersonType)
    personType?: PersonType;

    @ApiPropertyOptional({ description: 'Filtra por estado activo/inactivo' })
    @IsOptional()
    @Transform(({ value }) => {
        if (value === 'true') {
            return true;
        }

        if (value === 'false') {
            return false;
        }

        return value;
    })
    @IsBoolean()
    isActive?: boolean;

    @ApiPropertyOptional({ default: 1, minimum: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number;

    @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number;
}
