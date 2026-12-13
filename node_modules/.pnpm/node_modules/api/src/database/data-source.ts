import 'reflect-metadata';
import 'dotenv/config';

import { DataSource } from 'typeorm';
import type { DataSourceOptions } from 'typeorm';
import { join } from 'node:path';

export const dataSourceOptions: DataSourceOptions = {
    type: 'postgres',

    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,

    entities: [
        join(import.meta.dirname, '../modules/**/*.entity{.ts,.js}'),
    ],

    migrations: [
        join(import.meta.dirname, 'migrations/*{.ts,.js}'),
    ],

    synchronize: false,

    logging: process.env.NODE_ENV === 'development',

    migrationsTableName: 'migrations',
};

export default new DataSource(dataSourceOptions);