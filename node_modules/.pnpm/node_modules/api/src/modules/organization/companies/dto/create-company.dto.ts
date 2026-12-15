
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateCompanyDto {

    @ApiProperty({
        example: 'BOOT',
        description: 'Código único de la empresa',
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
        example: 'BootService S.R.L.',
        description: 'Razón social de la empresa',
        maxLength: 150,
    })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    legalName!: string;


    @ApiPropertyOptional({
        example: 'BootService',
        maxLength: 150,
    })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() || null : value
    )
    @IsOptional()
    @IsString()
    @MaxLength(150)
    tradeName?: string | null;


    @ApiPropertyOptional({
        example: '1234567890',
        maxLength: 30,
    })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() || null : value
    )
    @IsOptional()
    @IsString()
    @MaxLength(30)
    taxId?: string | null;


    @ApiPropertyOptional({
        example: 'contacto@bootservice.com',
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
        example: 'La Paz, Bolivia',
        maxLength: 255,
    })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() || null : value
    )
    @IsOptional()
    @IsString()
    @MaxLength(255)
    address?: string | null;
}