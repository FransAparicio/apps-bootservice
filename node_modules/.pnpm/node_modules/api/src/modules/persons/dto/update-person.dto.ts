import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

import { CreatePersonDto } from './create-person.dto.js';

export class UpdatePersonDto extends PartialType(CreatePersonDto) {
    @ApiPropertyOptional({ description: 'Activa o desactiva el registro' })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
