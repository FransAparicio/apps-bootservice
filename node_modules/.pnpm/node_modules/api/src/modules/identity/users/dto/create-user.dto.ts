
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateUserDto {

    @ApiProperty({
        example: 'juan.perez@gmail.com',
        description: 'Correo electrónico único del usuario',
    })
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim().toLowerCase()
            : value
    )
    @IsEmail()
    @MaxLength(254)
    email!: string;


    @ApiPropertyOptional({
        example: 'juanperez',
        description: 'Nombre de usuario opcional',
    })
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim().toLowerCase()
            : value
    )
    @IsOptional()
    @IsString()
    @MinLength(3)
    @MaxLength(50)
    @Matches(/^[a-z0-9._-]+$/)
    username?: string | null;


    @ApiProperty({
        example: 'BootService2026',
        description: 'Contraseña de acceso. Mínimo 8 caracteres.',
        minLength: 8,
        maxLength: 72,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(72)
    password!: string;

}