import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { dataSourceOptions } from './database/data-source.js';
import { PersonsModule } from './modules/persons/persons.module.js';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        TypeOrmModule.forRoot(dataSourceOptions),

        PersonsModule,
    ],

    controllers: [AppController],

    providers: [AppService],
})
export class AppModule {}