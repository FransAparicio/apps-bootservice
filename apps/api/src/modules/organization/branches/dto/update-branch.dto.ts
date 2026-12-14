import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

import { CreateBranchDto } from './create-branch.dto.js';

export class UpdateBranchDto extends PartialType(CreateBranchDto) {

    @ApiPropertyOptional({
        description: 'Activa o desactiva la sucursal',
    })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
