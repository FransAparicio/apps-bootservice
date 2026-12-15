import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateBranchDto {

    @ApiProperty({
        format: 'uuid',
        description: 'Empresa a la que pertenece la sucursal',
    })
    @IsUUID()
    companyId!: string;


    @ApiProperty({
        example: 'SUC-01',
        description: 'Código único de la sucursal dentro de la empresa',
        maxLength: 20,
    })
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim().toUpperCase()
            : value
    )
    @IsString()
    @IsNotEmpty()
    @MinLength(1)
    @MaxLength(20)
    code!: string;


    @ApiProperty({
        example: 'Sucursal Central',
        description: 'Nombre de la sucursal',
        maxLength: 150,
    })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    name!: string;


    @ApiPropertyOptional({
        example: 'Av. Arce 1234, La Paz, Bolivia',
        maxLength: 255,
    })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() || null : value
    )
    @IsOptional()
    @IsString()
    @MaxLength(255)
    address?: string | null;


    @ApiPropertyOptional({
        example: '70000000',
        maxLength: 30,
    })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() || null : value
    )
    @IsOptional()
    @IsString()
    @MaxLength(30)
    phone?: string | null;


    @ApiPropertyOptional({
        example: 'sucursal@bootservice.com',
        maxLength: 254,
    })
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim().toLowerCase() || null
            : value
    )
    @IsOptional()
    @IsEmail()
    @MaxLength(254)
    email?: string | null;
}
