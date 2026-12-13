import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Person } from './entities/person.entity.js';
import { PersonsController } from './persons.controller.js';
import { PersonsService } from './persons.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([Person])],
    controllers: [PersonsController],
    providers: [PersonsService],
    exports: [PersonsService],
})
export class PersonsModule {}
