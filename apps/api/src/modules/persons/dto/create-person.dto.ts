import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEmail,
    IsEnum,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

import { DocumentType } from '../enums/document-type.enum.js';
import { PersonType } from '../enums/person-type.enum.js';

export class CreatePersonDto {
    @ApiProperty({ enum: PersonType, example: PersonType.NATURAL })
    @IsEnum(PersonType)
    personType!: PersonType;

    @ApiPropertyOptional({
        description: 'Requerido para personas naturales',
        maxLength: 100,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    firstName?: string;

    @ApiPropertyOptional({
        description: 'Requerido para personas naturales',
        maxLength: 100,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    lastName?: string;

    @ApiPropertyOptional({
        description: 'Requerido para personas jurídicas',
        maxLength: 200,
    })
    @IsOptional()
    @IsString()
    @MaxLength(200)
    businessName?: string;

    @ApiPropertyOptional({ enum: DocumentType })
    @IsOptional()
    @IsEnum(DocumentType)
    documentType?: DocumentType;

    @ApiPropertyOptional({
        description: 'Debe enviarse junto con documentType',
        maxLength: 30,
    })
    @IsOptional()
    @IsString()
    @MaxLength(30)
    documentNumber?: string;

    @ApiPropertyOptional({ maxLength: 254 })
    @IsOptional()
    @IsEmail()
    @MaxLength(254)
    email?: string;

    @ApiPropertyOptional({ maxLength: 30 })
    @IsOptional()
    @IsString()
    @MaxLength(30)
    phone?: string;

    @ApiPropertyOptional({ maxLength: 255 })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    address?: string;
}
