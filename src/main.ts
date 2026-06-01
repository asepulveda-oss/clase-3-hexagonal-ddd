/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Wiring (bootstrap)
 * 📄 ARCHIVO: main.ts
 * 🎯 RESPONSABILIDAD: arrancar la app. Instala el ValidationPipe global y el
 *    DomainExceptionFilter global (NUEVO en la Clase 3).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: contener lógica de negocio.
 *
 * 💡 POR QUÉ:
 *   - El ValidationPipe aplica los DTOs de borde (validación temprana).
 *   - El DomainExceptionFilter, registrado globalmente, traduce los errores de
 *     dominio a HTTP (404/400/409). En la Clase 2 esos errores explotaban como
 *     500; aquí ya viajan con el status correcto.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DomainExceptionFilter } from './tasks/infrastructure/http/domain-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new DomainExceptionFilter());

  await app.listen(3000);
  // eslint-disable-next-line no-console
  console.log('🚀 clase-3-hexagonal-ddd escuchando en http://localhost:3000');
}

bootstrap();
