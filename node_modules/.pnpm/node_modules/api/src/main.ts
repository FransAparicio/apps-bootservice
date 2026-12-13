import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module.js';

async function bootstrap() {

    const app = await NestFactory.create(AppModule);

    const configService = app.get(ConfigService);

    const port = Number(
        configService.get('APP_PORT', '3000')
    );

    // Prefijo global de la API
    app.setGlobalPrefix('api/v1');

    // Configuración CORS
    app.enableCors({
        origin: [
            'http://localhost:5173',
            'http://localhost:5174',
        ],
        credentials: true,
    });

    // Validación global
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    // Configuración Swagger
    const config = new DocumentBuilder()
        .setTitle('BootService API')
        .setDescription('API REST del sistema empresarial')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup('docs', app, document);

    // Iniciar servidor
    await app.listen(port);

    console.log(`🚀 API: http://localhost:${port}/api/v1`);
    console.log(`📚 Swagger: http://localhost:${port}/docs`);
}

await bootstrap();