import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Person } from './entities/person.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([Person])],
    exports: [TypeOrmModule],
})
export class PersonsModule {}
