import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Company } from '../companies/entities/company.entity.js';
import { Branch } from './entities/branch.entity.js';
import { BranchesController } from './branches.controller.js';
import { BranchesService } from './branches.service.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([Branch, Company]),
    ],

    controllers: [
        BranchesController,
    ],

    providers: [
        BranchesService,
    ],

    exports: [
        BranchesService,
    ],
})

export class BranchesModule {}
