import { ApiProperty } from '@nestjs/swagger';
import {
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class ChangeUserPasswordDto {

    @ApiProperty({
        example: 'NuevaClave2026',
        description: 'Nueva contraseña del usuario. Mínimo 8 caracteres.',
        minLength: 8,
        maxLength: 72,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(72)
    password!: string;

}
