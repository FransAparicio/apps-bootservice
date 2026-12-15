import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
    IsEmail,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
    MinLength,
} from 'class-validator';

export class UpdateUserDto {

    @ApiPropertyOptional({
        example: 'juan.perez@gmail.com',
        description: 'Nuevo correo electrónico del usuario',
    })
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim().toLowerCase()
            : value
    )
    @IsOptional()
    @IsEmail()
    @MaxLength(254)
    email?: string;


    @ApiPropertyOptional({
        example: 'juanperez',
        description: 'Nuevo nombre de usuario. Enviar null para eliminarlo.',
        nullable: true,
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

}
